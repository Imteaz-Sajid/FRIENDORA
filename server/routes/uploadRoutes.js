const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// Upload image to Cloudinary
router.post('/story-image', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      console.error('No file received:', req.file);
      return res.status(400).json({
        const express = require('express');
        const router = express.Router();
        const auth = require('../middleware/auth');
        const { upload } = require('../config/cloudinary');

        // Upload image to Cloudinary
        router.post('/story-image', auth, upload.single('image'), async (req, res) => {
          try {
            if (!req.file) {
              console.error('No file received:', req.file);
              return res.status(400).json({
                success: false,
                message: 'No image file provided'
              });
            }

            console.log('Cloudinary file object:', req.file);
            // Use path or url for Cloudinary image URL
            res.status(200).json({
              success: true,
              message: 'Image uploaded successfully',
              imageUrl: req.file.path || req.file.url || '',
              publicId: req.file.filename || req.file.public_id || ''
            });
          } catch (error) {
            console.error('Upload error:', error);
            res.status(500).json({
              success: false,
              message: error.message || 'Failed to upload image'
            });
          }
        });

        // Test route to verify uploadRoutes registration
        router.get('/test', (req, res) => {
          res.json({ success: true, message: 'Upload routes are working.' });
        });

        module.exports = router;
