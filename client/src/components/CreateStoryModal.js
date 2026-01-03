import React, { useState } from 'react';
import { createStory } from '../api/stories';
import api from '../api';
import '../styles/CreateStoryModal.css';

const CreateStoryModal = ({ onClose, onStoryCreated }) => {
  const [uploadMethod, setUploadMethod] = useState('file'); // 'file' or 'url'
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      return;
    }

    setImageFile(file);
    setError('');

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setImagePreview(url);
  };

  const uploadImageToCloudinary = async () => {
    const formData = new FormData();
    formData.append('image', imageFile);

    setUploading(true);
    try {
      const response = await api.post('/upload/story-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        return response.data.imageUrl;
      } else {
        throw new Error(response.data.message || 'Upload failed');
      }
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    let finalImageUrl = '';

    if (uploadMethod === 'file') {
      if (!imageFile) {
        setError('Please select an image file');
        return;
      }

      try {
        finalImageUrl = await uploadImageToCloudinary();
      } catch (err) {
        setError(err.message);
        return;
      }
    } else {
      if (!imageUrl.trim()) {
        setError('Please enter an image URL');
        return;
      }
      finalImageUrl = imageUrl.trim();
    }

    setLoading(true);

    try {
      const response = await createStory({
        imageUrl: finalImageUrl,
        caption: caption.trim()
      });

      if (response.success) {
        onStoryCreated(response.story);
        onClose();
      } else {
        setError(response.message || 'Failed to create story');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create story');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content create-story-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Story</h2>
          <button className="modal-close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="create-story-form">
          {error && <div className="error-message">{error}</div>}

          {/* Upload Method Toggle */}
          <div className="upload-method-toggle">
            <button
              type="button"
              className={`toggle-btn ${uploadMethod === 'file' ? 'active' : ''}`}
              onClick={() => setUploadMethod('file')}
            >
              📁 Upload from Device
            </button>
            <button
              type="button"
              className={`toggle-btn ${uploadMethod === 'url' ? 'active' : ''}`}
              onClick={() => setUploadMethod('url')}
            >
              🔗 Use Image URL
            </button>
          </div>

          {/* File Upload */}
          {uploadMethod === 'file' && (
            <div className="form-group">
              <label htmlFor="imageFile">Select Image *</label>
              <input
                type="file"
                id="imageFile"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              <small className="form-hint">
                Max size: 10MB. Auto-compressed for optimal performance.
              </small>
            </div>
          )}

          {/* URL Input */}
          {uploadMethod === 'url' && (
            <div className="form-group">
              <label htmlFor="imageUrl">Image URL *</label>
              <input
                type="url"
                id="imageUrl"
                value={imageUrl}
                onChange={handleUrlChange}
                placeholder="https://example.com/image.jpg"
              />
              <small className="form-hint">
                Use image hosting services like Imgur or Cloudinary
              </small>
            </div>
          )}

          {/* Image Preview */}
          {imagePreview && (
            <div className="image-preview">
              <img 
                src={imagePreview} 
                alt="Preview" 
                onError={() => setError('Invalid image URL or file')} 
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="caption">Caption (optional)</label>
            <textarea
              id="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a caption..."
              maxLength={200}
              rows={3}
            />
            <small className="form-hint">
              {caption.length}/200 characters
            </small>
          </div>

          <div className="story-info">
            <p>📌 Your story will be visible for 24 hours</p>
            <p>👀 You can see who viewed your story</p>
            <p>🗜️ Images are automatically compressed</p>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={loading || uploading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading || uploading}>
              {uploading ? 'Uploading...' : loading ? 'Creating...' : 'Share Story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateStoryModal;
