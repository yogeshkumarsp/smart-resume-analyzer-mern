
const Resume = require('../models/Resume');
const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');
const { validateFileSignature } = require('../middleware/uploadMiddleware');
const {
    analyzeResumeWithAI,
    matchJobWithAI,
    chatWithResumeAI
} = require('../services/groqService');

const removeFileIfExists = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch {
            // Best-effort cleanup
        }
    }
};

const sanitizeResume = (resumeDoc) => {
    const obj = resumeDoc.toObject ? resumeDoc.toObject() : { ...resumeDoc };
    delete obj.filePath;
    return obj;
};

const findOwnedResume = async (resumeId, userId, res) => {
    const resume = await Resume.findById(resumeId);
    if (!resume) {
        res.status(404).json({ message: 'Resume not found' });
        return null;
    }
    if (resume.user.toString() !== userId) {
        res.status(403).json({ message: 'Not authorized to access this resume' });
        return null;
    }
    return resume;
};

const MAX_JOB_MATCHES = 20;
const MAX_CHAT_MESSAGES = 50;

// Upload Resume
const uploadResume = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload a resume'
            });
        }

        if (!validateFileSignature(req.file.buffer, req.file.mimetype)) {
            return res.status(400).json({
                message: 'Invalid file signature. File content does not match PDF or DOCX format.'
            });
        }

        let extractedText = '';

        // Extract text from PDF buffer
        if (req.file.mimetype === 'application/pdf') {
            const parser = new PDFParse({
                data: req.file.buffer
            });

            try {
                const pdfData = await parser.getText();
                extractedText = pdfData.text || '';
            } finally {
                await parser.destroy();
            }
        }

        // Extract text from DOCX buffer
        else if (
            req.file.mimetype ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ) {
            const result = await mammoth.extractRawText({
                buffer: req.file.buffer
            });

            extractedText = result.value || '';
        }

        if (!extractedText.trim()) {
            return res.status(400).json({
                message: 'Could not extract readable text from the uploaded file'
            });
        }

        // Save resume in MongoDB
        const resume = await Resume.create({
            user: req.user.id,
            fileName: req.file.originalname,
            extractedText: extractedText.trim(),
            fileType: req.file.mimetype
        });

        res.status(201).json({
            message: 'Resume uploaded successfully',
            resume: sanitizeResume(resume)
        });

    } catch (error) {
        next(error);
    }
};

// Get Resume History (lightweight projection for dashboard & history views)
const getMyResumes = async (req, res, next) => {
    try {
        const resumes = await Resume.find({
            user: req.user.id
        })
            .select(
                '-extractedText -filePath -chatHistory -jobMatches.jobDescription -jobMatches.recommendations -jobMatches.matchedSkills -jobMatches.missingSkills'
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: 'Resume history retrieved successfully',
            count: resumes.length,
            resumes
        });

    } catch (error) {
        next(error);
    }
};

// Get Individual Resume Details
const getResumeById = async (req, res, next) => {
    try {
        const resume = await findOwnedResume(req.params.id, req.user.id, res);
        if (!resume) return;

        res.status(200).json({
            message: 'Resume retrieved successfully',
            resume: sanitizeResume(resume)
        });
    } catch (error) {
        next(error);
    }
};

// Delete Resume
const deleteResume = async (req, res, next) => {
    try {
        const resume = await findOwnedResume(req.params.id, req.user.id, res);
        if (!resume) return;

        removeFileIfExists(resume.filePath);
        await resume.deleteOne();

        res.status(200).json({
            message: 'Resume deleted successfully',
            id: req.params.id
        });
    } catch (error) {
        next(error);
    }
};

// Analyze Resume with Groq AI
const analyzeResume = async (req, res, next) => {
    try {
        const resume = await findOwnedResume(req.params.id, req.user.id, res);
        if (!resume) return;

        if (!resume.extractedText || !resume.extractedText.trim()) {
            return res.status(400).json({
                message: 'Resume has no extracted text to analyze'
            });
        }

        const analysis = await analyzeResumeWithAI(resume.extractedText);
        resume.analysis = analysis;
        await resume.save();

        res.status(200).json({
            message: 'Resume analyzed successfully',
            analysis: resume.analysis,
            resume: sanitizeResume(resume)
        });
    } catch (error) {
        next(error);
    }
};

// Match Resume Against Job Description
const matchJobDescription = async (req, res, next) => {
    try {
        const { jobTitle, jobDescription } = req.body;

        if (!jobDescription || jobDescription.trim().length < 20) {
            return res.status(400).json({
                message: 'Please provide a job description of at least 20 characters'
            });
        }

        const resume = await findOwnedResume(req.params.id, req.user.id, res);
        if (!resume) return;

        const matchResult = await matchJobWithAI(
            resume.extractedText,
            jobDescription.trim(),
            jobTitle || 'Target Role'
        );

        const updatedResume = await Resume.findByIdAndUpdate(
            resume._id,
            {
                $push: {
                    jobMatches: {
                        $each: [matchResult],
                        $position: 0,
                        $slice: MAX_JOB_MATCHES
                    }
                }
            },
            { returnDocument: 'after' }
        );

        res.status(200).json({
            message: 'Job description matched successfully',
            match: updatedResume.jobMatches[0],
            jobMatches: updatedResume.jobMatches
        });
    } catch (error) {
        next(error);
    }
};

// AI Resume Assistant Chat
const chatWithAssistant = async (req, res, next) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: 'Please enter a message'
            });
        }

        const trimmedMessage = message.trim();
        if (trimmedMessage.length > 2000) {
            return res.status(400).json({
                message: 'Message must be 2000 characters or fewer'
            });
        }

        const resume = await findOwnedResume(req.params.id, req.user.id, res);
        if (!resume) return;

        const reply = await chatWithResumeAI(
            resume.extractedText,
            resume.chatHistory,
            trimmedMessage
        );

        const updatedResume = await Resume.findByIdAndUpdate(
            resume._id,
            {
                $push: {
                    chatHistory: {
                        $each: [
                            { role: 'user', content: trimmedMessage },
                            { role: 'assistant', content: reply }
                        ],
                        $slice: -MAX_CHAT_MESSAGES
                    }
                }
            },
            { returnDocument: 'after' }
        );

        res.status(200).json({
            message: 'Response generated successfully',
            reply,
            chatHistory: updatedResume.chatHistory
        });
    } catch (error) {
        next(error);
    }
};

// Export Controllers
module.exports = {
    uploadResume,
    getMyResumes,
    getResumeById,
    deleteResume,
    analyzeResume,
    matchJobDescription,
    chatWithAssistant
};
