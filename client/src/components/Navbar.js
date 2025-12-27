import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import '../styles/Navbar.css';

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="main-navbar">
      <div className="navbar-container">
        {/* Brand */}
        <div className="navbar-brand" onClick={() => navigate('/feed')}>
          <span className="brand-icon">📷</span>
          <span className="brand-text">Friendora</span>
        </div>

        {/* Navigation Links */}
        <div className="navbar-links">
          <button
            className={`nav-link ${isActive('/feed')}`}
            onClick={() => navigate('/feed')}
          >
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Home</span>
          </button>

          <button
            className={`nav-link ${isActive(`/profile/${user?.username}`)}`}
            onClick={() => navigate(`/profile/${user?.username}`)}
          >
            <span className="nav-icon">👤</span>
            <span className="nav-text">Profile</span>
          </button>

          <button
            className={`nav-link ${isActive('/posts')}`}
            onClick={() => navigate('/posts')}
          >
            <span className="nav-icon">➕</span>
            <span className="nav-text">Create</span>
          </button>
        </div>

        {/* User Section */}
        <div className="navbar-user">
          <div className="user-info">
            <span className="user-welcome">Hi, {user?.firstName}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
