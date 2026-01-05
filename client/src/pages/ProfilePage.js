// ...existing code...
import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import API, { taggedPostsAPI } from '../api';
import EditProfileModal from '../components/EditProfileModal';
import FollowButton from '../components/FollowButton';
import UserListModal from '../components/UserListModal';
import NoteModal from '../components/NoteModal';
import { notesAPI, notesAdminAPI } from '../api/notes';
import PostCard from '../components/PostCard';
import '../styles/ProfilePage.css';

function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useContext(AuthContext);
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [counts, setCounts] = useState({ posts: 0, followers: 0, following: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [modalType, setModalType] = useState(null); // 'followers', 'following', or null
  const [userList, setUserList] = useState([]);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [profileNote, setProfileNote] = useState(null);
  const [activeTab, setActiveTab] = useState('posts'); // 'posts', 'reposts', 'saved', or 'tagged'
  const [savedPosts, setSavedPosts] = useState([]);
  const [reposts, setReposts] = useState([]);
  const [taggedPosts, setTaggedPosts] = useState([]);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const optionsMenuRef = useRef(null);

  const fetchUserProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get(`/users/${username}`);
      setProfileUser(response.data.user);
      
      // Separate regular posts from reposts
      const allPosts = response.data.posts || [];
      const regularPosts = allPosts.filter(p => !p.isRepost);
      const userReposts = allPosts.filter(p => p.isRepost);
      
      setPosts(regularPosts);
      setReposts(userReposts);
      setCounts(response.data.counts);

      // Check if current user is following this profile user
      if (currentUser && response.data.user?.followers) {
        const isCurrentUserFollowing = response.data.user.followers.some(
          followerId => followerId === currentUser.id || followerId._id === currentUser.id
        );
        setIsFollowing(isCurrentUserFollowing);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [username, currentUser]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  // Fetch the profile user's note (public)
  useEffect(() => {
    const fetchNote = async () => {
      if (!profileUser) return;
      try {
        const res = await notesAPI.getByUser(profileUser.id);
        setProfileNote(res.data.note || null);
      } catch (err) {
        console.error('Failed to load profile note', err);
        setProfileNote(null);
      }
    };

    fetchNote();
  }, [profileUser]);

  const isOwnProfile = currentUser && profileUser && currentUser.id === profileUser.id;

  // Fetch saved posts when viewing own profile and saved tab is active
  const fetchSavedPosts = useCallback(async () => {
    if (!isOwnProfile) return;
    try {
      const response = await API.get('/users/saved');
      setSavedPosts(response.data.savedPosts || []);
    } catch (err) {
      console.error('Failed to load saved posts:', err);
      setSavedPosts([]);
    }
  }, [isOwnProfile]);

  // Fetch posts where this user is tagged
  const fetchTaggedPosts = useCallback(async () => {
    if (!profileUser) return;
    try {
      const response = await taggedPostsAPI.getTaggedPosts(profileUser.id);
      setTaggedPosts(response.data.posts || []);
    } catch (err) {
      console.error('Failed to load tagged posts:', err);
      setTaggedPosts([]);
    }
  }, [profileUser]);

  useEffect(() => {
    if (activeTab === 'saved' && isOwnProfile) {
      fetchSavedPosts();
    }
  }, [activeTab, isOwnProfile, fetchSavedPosts]);

  useEffect(() => {
    if (activeTab === 'tagged' && profileUser) {
      fetchTaggedPosts();
    }
  }, [activeTab, profileUser, fetchTaggedPosts]);

  // Check if this user is blocked
  useEffect(() => {
    const checkBlockedStatus = async () => {
      if (!currentUser || !profileUser || isOwnProfile) return;
      try {
        const response = await API.get(`/users/blocked/${profileUser.id}/check`);
        setIsBlocked(response.data.isBlocked);
      } catch (err) {
        console.error('Failed to check blocked status:', err);
      }
    };
    checkBlockedStatus();
  }, [currentUser, profileUser, isOwnProfile]);

  // Close options menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(event.target)) {
        setShowOptionsMenu(false);
      }
    };

    if (showOptionsMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showOptionsMenu]);

  // Handle block/unblock user
  const handleBlockToggle = async () => {
    if (!currentUser || !profileUser || isBlocking) return;
    
    const action = isBlocked ? 'unblock' : 'block';
    const confirmMessage = isBlocked 
      ? `Are you sure you want to unblock ${profileUser.username}?`
      : `Are you sure you want to block ${profileUser.username}? This will also unfollow them.`;
    
    if (!window.confirm(confirmMessage)) return;
    
    setIsBlocking(true);
    try {
      await API.put(`/users/${action}/${profileUser.id}`);
      setIsBlocked(!isBlocked);
      setShowOptionsMenu(false);
      
      // If blocked, also update following state
      if (!isBlocked) {
        setIsFollowing(false);
      }
    } catch (err) {
      console.error(`Failed to ${action} user:`, err);
      alert(err.response?.data?.message || `Failed to ${action} user`);
    } finally {
      setIsBlocking(false);
    }
  };

  // Handle opening followers/following list
  const handleOpenList = async (type) => {
    setModalType(type);

    try {
      const endpoint = type === 'followers' 
        ? `/users/followers/${profileUser.id}`
        : `/users/following/${profileUser.id}`;

      const response = await API.get(endpoint);
      const data = type === 'followers' 
        ? response.data.followers 
        : response.data.following;

      setUserList(data);
    } catch (err) {
      console.error(`Failed to load ${type}:`, err);
      setUserList([]);
    }
  };

  const getModalTitle = () => {
    if (modalType === 'followers') return 'Followers';
    if (modalType === 'following') return 'Following';
    return '';
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-error">
        <p>{error}</p>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="profile-error">
        <p>User not found</p>
      </div>
    );
  }

  return (
    <>
      <div className="profile-container">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-picture">
          {profileUser.profilePicture ? (
            <img src={profileUser.profilePicture} alt={profileUser.username} />
          ) : (
            <div className="profile-picture-placeholder">
              {profileUser.username.charAt(0).toUpperCase()}
            </div>
          )}
          {/* Note display near profile picture */}
          {profileNote && (
            <div className="profile-note">
              <div className="note-bubble">{profileNote.text}</div>
            </div>
          )}
          {/* If viewing own profile, show + to add/edit note */}
          {isOwnProfile && (
            <>
              <button
                type="button"
                aria-label="Add note"
                onClick={() => setNoteModalOpen(true)}
                className="note-add-btn"
              >
                +
              </button>

              {/* Inline editor anchored inside profile picture */}
              {noteModalOpen && (
                <NoteModal
                  isOpen={noteModalOpen}
                  inline={true}
                  onClose={() => setNoteModalOpen(false)}
                  initialText={profileNote?.text || ''}
                  onSave={async (text) => {
                    try {
                      await notesAPI.upsert({ text });
                      setNoteModalOpen(false);
                      const res = await notesAPI.getByUser(profileUser.id);
                      setProfileNote(res.data.note || null);
                    } catch (err) {
                      console.error('Failed to save note', err);
                    }
                  }}
                  onDelete={async () => {
                    try {
                      await notesAdminAPI.deleteMy();
                      setNoteModalOpen(false);
                      setProfileNote(null);
                    } catch (err) {
                      console.error('Failed to delete note', err);
                    }
                  }}
                />
              )}
            </>
          )}
        </div>

        <div className="profile-info">
          <div className="profile-top">
            <h1 className="profile-username">{profileUser.username}</h1>
            {isOwnProfile ? (
              <button 
                className="btn-edit-profile"
                onClick={() => setShowEditModal(true)}
              >
                Edit Profile
              </button>
            ) : currentUser ? (
              <div className="profile-actions">
                <FollowButton
                  targetUserId={profileUser.id}
                  initialIsFollowing={isFollowing}
                  disabled={isBlocked}
                  onFollowChange={(newFollowingState) => {
                    setIsFollowing(newFollowingState);
                    setCounts(prev => ({
                      ...prev,
                      followers: newFollowingState ? prev.followers + 1 : prev.followers - 1
                    }));
                  }}
                />
                
                {/* Options Menu (Three Dots) */}
                <div className="options-menu-container" ref={optionsMenuRef}>
                  <button 
                    className="options-menu-btn"
                    onClick={() => setShowOptionsMenu(!showOptionsMenu)}
                    aria-label="More options"
                  >
                    •••
                  </button>
                  
                  {showOptionsMenu && (
                    <div className="options-dropdown">
                      <button 
                        className={`option-item ${isBlocked ? 'unblock' : 'block'}`}
                        onClick={handleBlockToggle}
                        disabled={isBlocking}
                      >
                        {isBlocking ? 'Loading...' : (isBlocked ? '🔓 Unblock User' : '🚫 Block User')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          <div className="profile-stats">
            <div className="stat">
              <span className="stat-number">{counts.posts}</span>
              <span className="stat-label">posts</span>
            </div>
            <div 
              className="stat clickable" 
              onClick={() => handleOpenList('followers')}
            >
              <span className="stat-number">{counts.followers}</span>
              <span className="stat-label">followers</span>
            </div>
            <div 
              className="stat clickable" 
              onClick={() => handleOpenList('following')}
            >
              <span className="stat-number">{counts.following}</span>
              <span className="stat-label">following</span>
            </div>
          </div>

          <div className="profile-bio">
            <p className="profile-fullname">
              {profileUser.firstName} {profileUser.lastName}
            </p>
            {profileUser.bio && <p className="bio-text">{profileUser.bio}</p>}
          </div>
        </div>
      </div>

      {/* Posts Grid */}
      <div className="profile-posts-section">
        <div className="section-header">
          <div 
            className={`section-tab ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <span className="tab-icon">📷</span>
            <span>POSTS</span>
          </div>
          <div 
            className={`section-tab ${activeTab === 'reposts' ? 'active' : ''}`}
            onClick={() => setActiveTab('reposts')}
          >
            <span className="tab-icon">🔁</span>
            <span>REPOSTS</span>
          </div>
          <div 
            className={`section-tab ${activeTab === 'tagged' ? 'active' : ''}`}
            onClick={() => setActiveTab('tagged')}
          >
            <span className="tab-icon">🏷️</span>
            <span>TAGGED</span>
          </div>
          {isOwnProfile && (
            <div 
              className={`section-tab ${activeTab === 'saved' ? 'active' : ''}`}
              onClick={() => setActiveTab('saved')}
            >
              <span className="tab-icon">🔖</span>
              <span>SAVED</span>
            </div>
          )}
        </div>

        {activeTab === 'posts' ? (
          // User's Posts (Regular posts only)
          posts.length === 0 ? (
            <div className="no-posts">
              <div className="no-posts-icon">📸</div>
              <h3>No Posts Yet</h3>
              {isOwnProfile && <p>Share your first photo!</p>}
            </div>
          ) : (
            <div className="posts-grid">
              {posts.map((post) => (
                <PostCard 
                  key={post._id} 
                  post={post}
                />
              ))}
            </div>
          )
        ) : activeTab === 'reposts' ? (
          // User's Reposts
          reposts.length === 0 ? (
            <div className="no-posts">
              <div className="no-posts-icon">🔁</div>
              <h3>No Reposts Yet</h3>
              {isOwnProfile && <p>Repost content to see it here</p>}
            </div>
          ) : (
            <div className="posts-grid">
              {reposts.map((post) => (
                <PostCard 
                  key={post._id} 
                  post={post}
                />
              ))}
            </div>
          )
        ) : activeTab === 'tagged' ? (
          // Posts where user is tagged
          taggedPosts.length === 0 ? (
            <div className="no-posts">
              <div className="no-posts-icon">🏷️</div>
              <h3>No Tagged Posts</h3>
              <p>{isOwnProfile ? "You haven't been tagged in any posts yet" : "This user hasn't been tagged in any posts"}</p>
            </div>
          ) : (
            <div className="posts-grid">
              {taggedPosts.map((post) => (
                <PostCard 
                  key={post._id} 
                  post={post}
                />
              ))}
            </div>
          )
        ) : (
          // Saved Posts
          savedPosts.length === 0 ? (
            <div className="no-posts">
              <div className="no-posts-icon">🔖</div>
              <h3>No Saved Posts Yet</h3>
              <p>Save posts to see them here</p>
            </div>
          ) : (
            <div className="posts-grid">
              {savedPosts.map((post) => (
                <PostCard 
                  key={post._id} 
                  post={post}
                />
              ))}
            </div>
          )
        )}
      </div>
    </div>

    {/* Edit Profile Modal */}
    {showEditModal && (
      <EditProfileModal
        user={profileUser}
        onClose={() => setShowEditModal(false)}
        onUpdate={fetchUserProfile}
      />
    )}

    {/* User List Modal (Followers/Following) */}
    {modalType && (
      <UserListModal
        title={getModalTitle()}
        show={true}
        onClose={() => {
          setModalType(null);
          setUserList([]);
        }}
        users={userList}
      />
    )}

    {noteModalOpen && (
      <NoteModal
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        initialText={profileNote?.text || ''}
        onSave={async (text) => {
          try {
            await notesAPI.upsert({ text });
            setNoteModalOpen(false);
            const res = await notesAPI.getByUser(profileUser.id);
            setProfileNote(res.data.note || null);
          } catch (err) {
            console.error('Failed to save note', err);
          }
        }}
        onDelete={async () => {
          try {
            await notesAdminAPI.deleteMy();
            setNoteModalOpen(false);
            setProfileNote(null);
          } catch (err) {
            console.error('Failed to delete note', err);
          }
        }}
      />
    )}
    </>
  );
}

export default ProfilePage;