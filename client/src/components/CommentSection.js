import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../AuthContext';
import API from '../api';
import '../styles/CommentSection.css';

export default function CommentSection({ postId, onCommentCountChange }) {
  const { user: currentUser } = useContext(AuthContext);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    setIsLoading(true);
    try {
      const response = await API.get(`/posts/${postId}/comments`);
      const fetchedComments = response.data.comments || [];
      setComments(fetchedComments);
      if (onCommentCountChange) {
        onCommentCountChange(fetchedComments.length);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!currentUser) {
      alert('Please login to comment');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await API.post(`/posts/${postId}/comments`, {
        text: newComment.trim()
      });

      // Add new comment to the list with populated sender info
      const addedComment = {
        ...response.data.comment,
        sender: {
          _id: currentUser.id,
          username: currentUser.username,
          profilePicture: currentUser.profilePicture,
          firstName: currentUser.firstName,
          lastName: currentUser.lastName
        }
      };

      const updatedComments = [...comments, addedComment];
      setComments(updatedComments);
      setNewComment('');
      if (onCommentCountChange) {
        onCommentCountChange(updatedComments.length);
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      alert(error.response?.data?.message || 'Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;

    try {
      await API.delete(`/posts/${postId}/comments/${commentId}`);
      const updatedComments = comments.filter(c => c._id !== commentId);
      setComments(updatedComments);
      if (onCommentCountChange) {
        onCommentCountChange(updatedComments.length);
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert(error.response?.data?.message || 'Failed to delete comment');
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editText.trim()) return;

    try {
      const response = await API.put(`/posts/${postId}/comments/${commentId}`, {
        text: editText.trim()
      });

      setComments(comments.map(c => 
        c._id === commentId ? response.data.comment : c
      ));
      setEditingCommentId(null);
      setEditText('');
    } catch (error) {
      console.error('Error updating comment:', error);
      alert(error.response?.data?.message || 'Failed to update comment');
    }
  };

  const startEditing = (comment) => {
    setEditingCommentId(comment._id);
    setEditText(comment.text);
  };

  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditText('');
  };

  const displayedComments = showAll ? comments : comments.slice(-2);
  const hasMoreComments = comments.length > 2;

  return (
    <div className="comment-section">
      {/* Comments List */}
      <div className="comments-list">
        {isLoading ? (
          <p className="comments-loading">Loading comments...</p>
        ) : (
          <>
            {hasMoreComments && !showAll && (
              <button
                className="view-all-comments"
                onClick={() => setShowAll(true)}
              >
                View all {comments.length} comments
              </button>
            )}

            {displayedComments.map((comment) => (
              <div key={comment._id} className="comment-item">
                <div className="comment-header">
                  <div className="comment-user-info">
                    {comment.sender?.profilePicture ? (
                      <img
                        src={comment.sender.profilePicture}
                        alt={comment.sender.username}
                        className="comment-avatar"
                      />
                    ) : (
                      <div className="comment-avatar-placeholder">
                        {comment.sender?.username?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                    <span className="comment-username">
                      {comment.sender?.username || 'Unknown'}
                    </span>
                  </div>

                  {currentUser && comment.sender?._id === currentUser.id && (
                    <div className="comment-actions">
                      {editingCommentId !== comment._id && (
                        <>
                          <button
                            className="comment-action-btn"
                            onClick={() => startEditing(comment)}
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            className="comment-action-btn delete"
                            onClick={() => handleDeleteComment(comment._id)}
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {editingCommentId === comment._id ? (
                  <div className="comment-edit-form">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="comment-edit-input"
                      autoFocus
                    />
                    <div className="comment-edit-actions">
                      <button
                        onClick={() => handleUpdateComment(comment._id)}
                        className="btn-save"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEditing}
                        className="btn-cancel"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="comment-text">{comment.text}</p>
                    <span className="comment-date">
                      {formatDate(comment.createdAt)}
                    </span>
                  </>
                )}
              </div>
            ))}

            {showAll && comments.length > 2 && (
              <button
                className="view-all-comments"
                onClick={() => setShowAll(false)}
              >
                Show less
              </button>
            )}
          </>
        )}
      </div>

      {/* Add Comment Form */}
      {currentUser && (
        <form onSubmit={handleAddComment} className="comment-form">
          <input
            type="text"
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="comment-input"
            disabled={isSubmitting}
          />
          <button
            type="submit"
            className="comment-submit"
            disabled={isSubmitting || !newComment.trim()}
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </form>
      )}
    </div>
  );
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
