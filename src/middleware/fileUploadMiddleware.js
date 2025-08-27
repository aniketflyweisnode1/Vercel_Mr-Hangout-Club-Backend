const busboy = require('connect-busboy');
const { s3Config } = require('../config/s3Config');

// Configure busboy middleware
const configureBusboy = () => {
  return busboy({
    limits: {
      fileSize: s3Config.maxFileSize, // 10MB
      files: 1 // Only allow 1 file at a time
    },
    fileHwm: 2 * 1024 * 1024, // 2MB high water mark
    preservePath: false
  });
};

// File upload middleware
const handleFileUpload = (req, res, next) => {
  if (!req.busboy) {
    return res.status(400).json({
      success: false,
      message: 'No file upload detected'
    });
  }

  let fileData = null;
  let formData = {};

  req.busboy.on('file', (fieldname, file, filename, encoding, mimetype) => {
    // Validate file type
    if (!s3Config.allowedFileTypes.includes(mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'File type not allowed. Allowed types: ' + s3Config.allowedFileTypes.join(', ')
      });
    }

    // Collect file data
    const chunks = [];
    file.on('data', (chunk) => {
      chunks.push(chunk);
    });

    file.on('end', () => {
      fileData = {
        name: filename,
        data: Buffer.concat(chunks),
        mimetype: mimetype,
        size: Buffer.concat(chunks).length
      };
    });
  });

  req.busboy.on('field', (fieldname, value) => {
    formData[fieldname] = value;
  });

  req.busboy.on('finish', () => {
    if (fileData) {
      req.file = fileData;
      req.formData = formData;
    }
    next();
  });

  req.busboy.on('error', (error) => {
    console.error('Busboy error:', error);
    return res.status(500).json({
      success: false,
      message: 'File upload error',
      error: error.message
    });
  });
};

// Validate file size
const validateFileSize = (req, res, next) => {
  if (req.file && req.file.size > s3Config.maxFileSize) {
    return res.status(400).json({
      success: false,
      message: `File size exceeds maximum limit of ${s3Config.maxFileSize / (1024 * 1024)}MB`
    });
  }
  next();
};

// Validate file type
const validateFileType = (req, res, next) => {
  if (req.file && !s3Config.allowedFileTypes.includes(req.file.mimetype)) {
    return res.status(400).json({
      success: false,
      message: 'File type not allowed. Allowed types: ' + s3Config.allowedFileTypes.join(', ')
    });
  }
  next();
};

module.exports = {
  configureBusboy,
  handleFileUpload,
  validateFileSize,
  validateFileType
};
