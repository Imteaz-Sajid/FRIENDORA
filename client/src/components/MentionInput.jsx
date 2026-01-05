import React, { useState, useEffect, useRef, useCallback } from 'react';
import API from '../api';
import '../styles/MentionInput.css';

/**
 * MentionInput Component
 * A textarea that supports @mentions with a dropdown autocomplete
 * When user types @, it searches for any user to tag
 */
const MentionInput = ({ 
  value, 
  onChange, 
  onTaggedUsersChange,
  placeholder = "What's on your mind?",
  rows = 3,
  className = ''
}) => {
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
  const [searchResults, setSearchResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const textareaRef = useRef(null);
  const dropdownRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Search for users when mention search changes
  useEffect(() => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!showMentions || mentionSearch.length === 0) {
      setSearchResults([]);
      return;
    }

    // Debounce search to avoid too many API calls
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsSearching(true);
        const response = await API.get(`/users/search?query=${encodeURIComponent(mentionSearch)}`);
        setSearchResults(response.data.users || []);
        setSelectedIndex(0);
      } catch (err) {
        console.error('Failed to search users:', err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [mentionSearch, showMentions]);

  // Calculate the position of @ symbol for dropdown positioning
  const calculateMentionPosition = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Create a hidden div to measure text position
    const div = document.createElement('div');
    const style = getComputedStyle(textarea);
    
    // Copy styles
    ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'padding', 'border', 'width'].forEach(prop => {
      div.style[prop] = style[prop];
    });
    
    div.style.position = 'absolute';
    div.style.visibility = 'hidden';
    div.style.whiteSpace = 'pre-wrap';
    div.style.wordWrap = 'break-word';
    
    // Get text up to cursor
    const textBeforeCursor = value.substring(0, cursorPosition);
    div.textContent = textBeforeCursor;
    
    document.body.appendChild(div);
    
    // Get approximate position
    const lineHeight = parseInt(style.lineHeight) || 20;
    const lines = textBeforeCursor.split('\n').length;
    
    setMentionPosition({
      top: Math.min(lines * lineHeight + 5, textarea.offsetHeight),
      left: 10
    });
    
    document.body.removeChild(div);
  }, [value, cursorPosition]);

  // Handle text change
  const handleChange = (e) => {
    const newValue = e.target.value;
    const newCursorPosition = e.target.selectionStart;
    
    setCursorPosition(newCursorPosition);
    onChange(newValue);
    
    // Check if we should show mention dropdown
    const textBeforeCursor = newValue.substring(0, newCursorPosition);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
      // Check if @ is at start or preceded by whitespace
      const charBeforeAt = lastAtIndex > 0 ? textBeforeCursor[lastAtIndex - 1] : ' ';
      
      if (charBeforeAt === ' ' || charBeforeAt === '\n' || lastAtIndex === 0) {
        const searchText = textBeforeCursor.substring(lastAtIndex + 1);
        
        // Only show dropdown if there's no space after @
        if (!searchText.includes(' ') && !searchText.includes('\n')) {
          setMentionSearch(searchText);
          setShowMentions(true);
          calculateMentionPosition();
          return;
        }
      }
    }
    
    setShowMentions(false);
    setMentionSearch('');
  };

  // Handle selecting a user from dropdown
  const handleSelectUser = (user) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const textBeforeCursor = value.substring(0, cursorPosition);
    const textAfterCursor = value.substring(cursorPosition);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    // Replace @search with @username
    const newText = textBeforeCursor.substring(0, lastAtIndex) + 
                    `@${user.username} ` + 
                    textAfterCursor;
    
    onChange(newText);
    setShowMentions(false);
    setMentionSearch('');
    
    // Add user to tagged list if not already there
    if (!taggedUsers.find(u => u._id === user._id)) {
      const newTaggedUsers = [...taggedUsers, user];
      setTaggedUsers(newTaggedUsers);
      onTaggedUsersChange(newTaggedUsers.map(u => u._id));
    }
    
    // Focus back on textarea
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = lastAtIndex + user.username.length + 2;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  // Handle removing a tagged user
  const handleRemoveTag = (userId) => {
    const newTaggedUsers = taggedUsers.filter(u => u._id !== userId);
    setTaggedUsers(newTaggedUsers);
    onTaggedUsersChange(newTaggedUsers.map(u => u._id));
  };

  // Handle keyboard navigation in dropdown
  const handleKeyDown = (e) => {
    if (!showMentions || searchResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        );
        break;
      case 'Enter':
        if (showMentions && searchResults.length > 0) {
          e.preventDefault();
          handleSelectUser(searchResults[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowMentions(false);
        break;
      default:
        break;
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
          textareaRef.current && !textareaRef.current.contains(e.target)) {
        setShowMentions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Get profile picture URL
  const getProfilePictureUrl = (profilePicture) => {
    if (!profilePicture) {
      return 'https://via.placeholder.com/32?text=User';
    }
    if (profilePicture.startsWith('http')) {
      return profilePicture;
    }
    return `http://localhost:5001/${profilePicture}`;
  };

  return (
    <div className={`mention-input-container ${className}`}>
      <div className="mention-input-wrapper">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={rows}
          className="mention-textarea"
        />
        
        {/* Mention Dropdown */}
        {showMentions && (
          <div 
            ref={dropdownRef}
            className="mention-dropdown"
            style={{ top: mentionPosition.top, left: mentionPosition.left }}
          >
            <div className="mention-dropdown-header">
              {isSearching ? 'Searching...' : 'Tag someone'}
            </div>
            {searchResults.length > 0 ? (
              searchResults.slice(0, 6).map((user, index) => (
                <div
                  key={user._id}
                  className={`mention-item ${index === selectedIndex ? 'selected' : ''}`}
                  onClick={() => handleSelectUser(user)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <img
                    src={getProfilePictureUrl(user.profilePicture)}
                    alt={user.username}
                    className="mention-avatar"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/32?text=User';
                    }}
                  />
                  <div className="mention-user-info">
                    <span className="mention-username">@{user.username}</span>
                    {(user.firstName || user.lastName) && (
                      <span className="mention-fullname">
                        {user.firstName} {user.lastName}
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="mention-empty">
                {mentionSearch.length === 0 
                  ? "Type a name to search..."
                  : isSearching 
                    ? "Searching..."
                    : "No users found"
                }
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tagged Users Preview */}
      {taggedUsers.length > 0 && (
        <div className="tagged-users-preview">
          <span className="tagged-label">Tagged:</span>
          {taggedUsers.map(user => (
            <span key={user._id} className="tagged-user-chip">
              @{user.username}
              <button 
                type="button"
                className="remove-tag-btn"
                onClick={() => handleRemoveTag(user._id)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default MentionInput;
