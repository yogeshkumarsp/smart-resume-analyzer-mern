
const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        fileName: {
            type: String,
            required: true
        },

        filePath: {
            type: String,
            default: null
        },

        extractedText: {
            type: String,
            default: ''
        },

        fileType: {
            type: String,
            required: true
        },

        analysis: {
            atsScore: { type: Number, min: 0, max: 100 },
            summary: { type: String },
            categoryScores: {
                formatting: { type: Number, min: 0, max: 100 },
                impact: { type: Number, min: 0, max: 100 },
                keywords: { type: Number, min: 0, max: 100 },
                clarity: { type: Number, min: 0, max: 100 }
            },
            strengths: [{ type: String }],
            weaknesses: [{ type: String }],
            missingSkills: [{ type: String }],
            suggestions: [
                {
                    section: { type: String },
                    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
                    suggestion: { type: String }
                }
            ],
            analyzedAt: { type: Date }
        },

        jobMatches: [
            {
                jobTitle: { type: String, default: 'Target Role' },
                jobDescription: { type: String, required: true },
                matchScore: { type: Number, min: 0, max: 100 },
                matchedSkills: [{ type: String }],
                missingSkills: [{ type: String }],
                recommendations: [{ type: String }],
                matchedAt: { type: Date, default: Date.now }
            }
        ],

        chatHistory: [
            {
                role: { type: String, enum: ['user', 'assistant'], required: true },
                content: { type: String, required: true },
                createdAt: { type: Date, default: Date.now }
            }
        ]
    },
    {
        timestamps: true
    }
);

resumeSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Resume', resumeSchema);
