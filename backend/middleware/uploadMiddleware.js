const multer = require('multer');
const path = require('path');

// Use memoryStorage since extractedText is persisted in MongoDB and files are capped at 5MB.
// This avoids ephemeral disk storage issues on cloud PaaS hosts and leaves no orphaned files.
const storage = multer.memoryStorage();

// Allow only PDF and DOCX files (both extension and MIME type)
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const allowedExtensions = ['.pdf', '.docx'];
    const extension = path.extname(file.originalname || '').toLowerCase();

    if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(extension)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and DOCX files are allowed'));
    }
};

/**
 * Verifies the actual file magic bytes in memory against PDF or DOCX signatures.
 * PDF starts with "%PDF" (0x25 0x50 0x44 0x46).
 * DOCX (ZIP archive) starts with "PK\x03\x04" (0x50 0x4B 0x03 0x04).
 */
const validateFileSignature = (buffer, mimetype) => {
    if (!Buffer.isBuffer(buffer) || buffer.length < 4) {
        return false;
    }

    if (mimetype === 'application/pdf') {
        return buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
    }

    if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
    }

    return false;
};

// Configure Multer with 5MB size limit
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
module.exports.validateFileSignature = validateFileSignature;
