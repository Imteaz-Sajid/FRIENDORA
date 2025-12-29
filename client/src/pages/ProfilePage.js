import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import API from '../api';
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

  const fetchUserProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get(`/users/${username}`);
      setProfileUser(response.data.user);
      setPosts(response.data.posts);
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
                onClick={() => { console.log('note + clicked'); setNoteModalOpen(true); }}
                className="note-add-btn"
              >+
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
                      await (await import('../api/notes')).notesAdminAPI.deleteMy();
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
              <FollowButton
                targetUserId={profileUser.id}
                initialIsFollowing={isFollowing}
                onFollowChange={(newFollowingState) => {
                  setIsFollowing(newFollowingState);
                  setCounts(prev => ({
                    ...prev,
                    followers: newFollowingState ? prev.followers + 1 : prev.followers - 1
                  }));
                }}
              />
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
          <div className="section-tab active">
            <span className="tab-icon">📷</span>
            <span>POSTS</span>
          </div>
        </div>

        {posts.length === 0 ? (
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
