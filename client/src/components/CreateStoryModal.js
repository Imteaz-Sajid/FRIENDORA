import React, { useState } from 'react';
import { createStory } from '../api/stories';

const CreateStoryModal = ({ onClose, onStoryCreated }) => {
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [uploadMethod, setUploadMethod] = useState('file');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
    setError('');
  };

  const handleUrlChange = (e) => {
    setImageUrl(e.target.value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    let finalImageUrl = '';
    if (uploadMethod === 'file') {
      if (!imageFile) {
        setError('Please select an image file');
        setLoading(false);
        return;
      }
      // Upload to backend (use FormData)
      const formData = new FormData();
      formData.append('image', imageFile);
      try {
        const response = await fetch('/api/upload/story-image', {
          method: 'POST',
          body: formData
        });
        const data = await response.json();
        if (data.success) {
          finalImageUrl = data.imageUrl;
        } else {
          setError(data.message || 'Failed to upload image');
          setLoading(false);
          return;
        }
      } catch (err) {
        setError('Failed to upload image');
        setLoading(false);
        return;
      }
    } else {
      if (!imageUrl.trim()) {
        setError('Please enter an image URL');
        setLoading(false);
        return;
      }
      finalImageUrl = imageUrl.trim();
    }
    try {
      const response = await createStory({ imageUrl: finalImageUrl, caption });
      if (response.data.success) {
        onStoryCreated(response.data.story);
        onClose();
      } else {
        setError(response.data.message || 'Failed to create story');
      }
    } catch (err) {
      setError('Failed to create story');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content create-story-modal" onClick={e => e.stopPropagation()}>
        <h2>Create Story</h2>
        <form onSubmit={handleSubmit}>
          <div className="upload-method-toggle">
            <button type="button" className={uploadMethod === 'file' ? 'active' : ''} onClick={() => setUploadMethod('file')}>Upload from Device</button>
            <button type="button" className={uploadMethod === 'url' ? 'active' : ''} onClick={() => setUploadMethod('url')}>Use Image URL</button>
          </div>
          {uploadMethod === 'file' && (
            <input type="file" accept="image/*" onChange={handleFileChange} />
          )}
          {uploadMethod === 'url' && (
            <input type="url" value={imageUrl} onChange={handleUrlChange} placeholder="Image URL" />
          )}
          <input type="text" value={caption} onChange={e => setCaption(e.target.value)} placeholder="Caption" />
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={loading}>{loading ? 'Uploading...' : 'Create Story'}</button>
        </form>
        <button className="modal-close-btn" onClick={onClose}>×</button>
      </div>
    </div>
  );
};

export default CreateStoryModal;
