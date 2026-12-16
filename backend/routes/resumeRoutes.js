
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { aiLimiter } = require('../middleware/rateLimitMiddleware');

const {
    uploadResume,
    getMyResumes,
    getResumeById,
    deleteResume,
    analyzeResume,
    matchJobDescription,
    chatWithAssistant
} = require('../controllers/resumeController');

// Upload Resume
router.post(
    '/upload',
    protect,
    upload.single('resume'),
    uploadResume
);

// Get Resume History
router.get(
    '/history',
    protect,
    getMyResumes
);

// Get Single Resume Details
router.get('/:id', protect, getResumeById);

// Delete Resume
router.delete('/:id', protect, deleteResume);

// AI Resume Analysis & ATS Score
router.post('/:id/analyze', protect, aiLimiter, analyzeResume);

// Job Description Matching
router.post('/:id/match', protect, aiLimiter, matchJobDescription);

// AI Resume Assistant Chat
router.post('/:id/chat', protect, aiLimiter, chatWithAssistant);

module.exports = router;
