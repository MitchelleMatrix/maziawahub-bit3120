
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const uniqueName = `${crypto.randomUUID()}${extension}`;
        cb(null, uniqueName);
    }
});

const allowedTypes = {
    'application/pdf': ['.pdf'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png']
};

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const validExtensions = allowedTypes[file.mimetype];

    if (validExtensions && validExtensions.includes(extension)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF, JPG and PNG files are allowed.'));
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: fileFilter
});

router.post('/certificate', (req, res, next) => {
    upload.single('certificate')(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                message: err.code === 'LIMIT_FILE_SIZE'
                    ? 'File must not exceed 2 MB.'
                    : err.message
            });
        }

        next();
    });
}, (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: 'Please upload a certificate.'
        });
    }

    res.status(201).json({
        message: 'Certificate uploaded successfully.',
        filename: req.file.filename
    });
});

module.exports = router;
