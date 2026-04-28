import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

const ROLE_BADGE = {
  ADMIN:     { label: "Admin",     color: "#dc2626", bg: "#fef2f2" },
  MODERATOR: { label: "Mod",       color: "#d97706", bg: "#fffbeb" },
  USER:      { label: "Member",    color: "#16a34a", bg: "#f0fdf4" },
  GUEST:     { label: "Guest",     color: "#6b7280", bg: "#f3f4f6" },
};

export default function Navbar({ onLogout, isLoggedIn, user, onNavigate }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const role = user?.role || "GUEST";
  const badge = ROLE_BADGE[role] || ROLE_BADGE.GUEST;

  const handleNavClick = () => {
    if (!isLoggedIn && onNavigate) onNavigate();
    setMenuOpen(false);
  };

  return (
    <header className="nav-wrap">
      <div className="nav-left">
        <Link to="/" className="site-title-link" onClick={() => setMenuOpen(false)}>
          <span className="site-emblem">🇮🇳</span>
          <div>
            <h1 className="site-title">Indian Constitution Portal</h1>
            <span className="site-sub">Satyameva Jayate</span>
          </div>
        </Link>
      </div>

      <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav className={`nav-center ${menuOpen ? "open" : ""}`}>
        <Link to="/" onClick={handleNavClick}>Home</Link>
        <Link to="/articles" onClick={handleNavClick}>Articles</Link>
        <Link to="/rights" onClick={handleNavClick}>Rights</Link>
        <Link to="/quiz" onClick={handleNavClick}>
          Quiz {!isLoggedIn && <span className="nav-lock">🔒</span>}
        </Link>
        {isLoggedIn && (
          <Link to="/ai-assistant" onClick={() => setMenuOpen(false)} className="nav-ai-link">
            ⚖️ AI Assistant
          </Link>
        )}
        {/* Moderator nav */}
        {(role === "MODERATOR" || role === "ADMIN") && (
          <Link to="/moderate" onClick={() => setMenuOpen(false)} className="nav-mod-link">
            🛡️ Moderate
          </Link>
        )}
        {/* Admin nav */}
        {role === "ADMIN" && (
          <Link to="/admin" onClick={() => setMenuOpen(false)} className="nav-admin-link">
            ⚙️ Admin
          </Link>
        )}
      </nav>

      <div className="nav-right">
        {isLoggedIn ? (
          <>
            <div className="nav-user-info">
              <span className="nav-user">👤 {user?.name || user?.email?.split("@")[0] || "User"}</span>
              <span
                className="role-badge"
                style={{ color: badge.color, background: badge.bg, border: `1px solid ${badge.color}` }}
              >
                {badge.label}
              </span>
            </div>
            <button className="btn-logout" onClick={() => { onLogout(); setMenuOpen(false); }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <button className="btn-nav-signin" onClick={() => { navigate("/signin"); setMenuOpen(false); }}>
              Sign In
            </button>
            <button className="btn-nav-signup" onClick={() => { navigate("/signup"); setMenuOpen(false); }}>
              Sign Up
            </button>
          </>
        )}
      </div>
    </header>
  );
}
