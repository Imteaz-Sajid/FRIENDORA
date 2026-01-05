// ...existing code...
import React, { useContext, useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import { SocketContext } from "../contexts/SocketContext";
import API from "../api";
import "../styles/Navbar.css";

// Simple debounce helper
function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { unreadCount } = useContext(SocketContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef();

  useEffect(() => {
    // close dropdown on outside click
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery || debouncedQuery.length < 1) {
        setResults([]);
        return;
      }
      try {
        const res = await API.get(
          `/users/search?query=${encodeURIComponent(debouncedQuery)}`
        );
        setResults(res.data.users || []);
        setShowDropdown(true);
      } catch (err) {
        console.error("User search failed", err);
      }
    };
    fetchResults();
  }, [debouncedQuery]);

  const handleSelect = (id) => {
    setQuery("");
    setShowDropdown(false);
    navigate(`/profile/${id}`);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => {
    return location.pathname === path ? "active" : "";
  };

  return (
    <nav className="main-navbar">
      <div className="navbar-container">
        {/* Brand */}
        <div className="navbar-brand" onClick={() => navigate("/feed")}>
          <span className="brand-icon">📷</span>
          <span className="brand-text">Friendora</span>
        </div>

        {/* Navigation Links */}
        <div className="navbar-links">
          {/* Search */}
          <div className="nav-search" ref={wrapperRef}>
            <input
              className="search-input"
              placeholder="Search users..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (results.length) setShowDropdown(true);
              }}
            />
            {showDropdown && results.length > 0 && (
              <ul className="search-dropdown">
                {results.map((u) => (
                  <li
                    key={u._id}
                    className="search-item"
                    onClick={() => handleSelect(u._id)}
                  >
                    <img
                      src={u.profilePicture || "/default-avatar.png"}
                      alt={u.username}
                      className="search-avatar"
                    />
                    <div className="search-meta">
                      <div className="search-username">{u.username}</div>
                      <div className="search-name">
                        {u.firstName} {u.lastName}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            className={`nav-link ${isActive("/feed")}`}
            onClick={() => navigate("/feed")}
          >
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Home</span>
          </button>

          <button
            className={`nav-link notification ${
              unreadCount > 0 ? "has-unread" : ""
            }`}
            onClick={() => navigate("/notifications")}
            title="Notifications"
            aria-label="Notifications"
          >
            <span className="nav-icon bell-icon" aria-hidden="true">
              {unreadCount > 0 ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 2C10.343 2 9 3.343 9 5V6.062C6.163 6.563 4 8.992 4 12V17L2 19V20H22V19L20 17V12C20 8.992 17.837 6.563 15 6.062V5C15 3.343 13.657 2 12 2Z" />
                  <path d="M9 22C9 23.1046 9.89543 24 11 24H13C14.1046 24 15 23.1046 15 22H9Z" />
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M15 17H9" />
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              )}
            </span>
            {unreadCount > 0 && (
              <span className="notif-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          <button
            className={`nav-link ${isActive(`/profile/${user?.username}`)}`}
            onClick={() => navigate(`/profile/${user?.username}`)}
          >
            <span className="nav-icon">👤</span>
            <span className="nav-text">Profile</span>
          </button>

          <button
            className={`nav-link ${isActive("/posts")}`}
            onClick={() => navigate("/posts")}
          >
            <span className="nav-icon">➕</span>
            <span className="nav-text">Create</span>
          </button>

          {/* Groups navigation removed */}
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
