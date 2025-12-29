import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api';
import PostCard from '../components/PostCard';
import '../styles/Posts.css';

export default function HashtagPage() {
  const { hashtag } = useParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await API.get(`/posts/hashtag/${encodeURIComponent(hashtag)}`);
        setPosts(res.data.posts || []);
      } catch (err) {
        console.error('Failed to load hashtag posts', err);
        setError(err.response?.data?.message || 'Failed to load posts');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [hashtag]);

  return (
    <div className="posts-container">
      <div className="posts-header">
        <h1>#{hashtag}</h1>
        <p>Posts tagged with #{hashtag}</p>
      </div>

      {error && <div className="message error">{error}</div>}

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="posts-grid">
          {posts.length === 0 ? (
            <div className="empty-state">No posts for this hashtag yet.</div>
          ) : (
            posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
