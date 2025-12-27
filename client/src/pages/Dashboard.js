import React, { useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import Posts from './Posts';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="navbar-brand">Friendora</div>
        <div className="navbar-center">
          <Link to={`/profile/${user?.username}`} className="navbar-link">
            👤 My Profile
          </Link>
        </div>
        <div className="navbar-right">
          <div className="user-welcome">Welcome, {user?.firstName}! 👋</div>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <Posts />
      </div>
    </div>
  );
};

export default Dashboard;
