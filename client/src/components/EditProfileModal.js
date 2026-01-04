import React, { useState, useRef } from 'react';
import API from '../api';
import '../styles/EditProfileModal.css';

function EditProfileModal({ user, onClose, onUpdate }) {
  const [bio, setBio] = useState(user.bio || '');
  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(user.profilePicture || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);

  const BIO_MAX = 150;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed');
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }

      setProfilePicFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfilePicPreview(event.target.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate bio
      if (bio.length > BIO_MAX) {
        setError(`Bio must be ${BIO_MAX} characters or less`);
        setLoading(false);
        return;
      }

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('bio', bio);
      formData.append('firstName', firstName);
      formData.append('lastName', lastName);
      if (profilePicFile) {
        formData.append('profilePic', profilePicFile);
      }

      // Send request
      const response = await API.put('/users/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccess('Profile updated successfully! ✨');
      setTimeout(() => {
        onUpdate();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Profile</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
          {/* Profile Picture Section */}
          <div className="form-section">
            <label>Profile Picture</label>
            <div className="profile-pic-upload">
              <div className="profile-pic-preview">
                {profilePicPreview ? (
                  <img src={profilePicPreview} alt="Profile preview" />
                ) : (
                  <div className="profile-pic-placeholder">
                    {firstName.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn-change-pic"
                onClick={() => fileInputRef.current?.click()}
              >
                Change Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <p className="pic-hint">JPG or PNG, max 5MB</p>
            </div>
          </div>

          {/* First Name */}
          <div className="form-section">
            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Your first name"
              maxLength="50"
            />
          </div>

          {/* Last Name */}
          <div className="form-section">
            <label htmlFor="lastName">Last Name</label>
            <input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Your last name"
              maxLength="50"
            />
          </div>

          {/* Bio */}
          <div className="form-section">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, BIO_MAX))}
              placeholder="Tell something about yourself..."
              rows="4"
              maxLength={BIO_MAX}
            />
            <div className="bio-counter">
              {bio.length}/{BIO_MAX}
              {bio.length > BIO_MAX - 20 && bio.length <= BIO_MAX && (
                <span className="warning"> (getting close!)</span>
              )}
              {bio.length > BIO_MAX && (
                <span className="error"> (limit exceeded)</span>
              )}
            </div>
          </div>

          {/* Messages */}
          {error && <div className="message error">{error}</div>}
          {success && <div className="message success">{success}</div>}

          {/* Buttons */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-save"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfileModal;
