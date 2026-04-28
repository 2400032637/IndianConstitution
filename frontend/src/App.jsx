import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Articles from "./components/Articles";
import FundamentalRights from "./components/FundamentalRights";
import Quiz from "./components/Quiz";
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import AIAssistant from "./components/AIAssistant";
import AdminDashboard from "./components/AdminDashboard";
import "./App.css";

// Role hierarchy: GUEST < USER < MODERATOR < ADMIN
const ROLE_RANK = { GUEST: 0, USER: 1, MODERATOR: 2, ADMIN: 3 };

export function hasRole(userRole, requiredRole) {
  return (ROLE_RANK[userRole] ?? 0) >= (ROLE_RANK[requiredRole] ?? 0);
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [guestPageViews, setGuestPageViews] = useState(0);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const navigate = useNavigate();

  const GUEST_PAGE_LIMIT = 3;

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setIsLoggedIn(true);
      setUser(parsed);
    }
    const views = parseInt(localStorage.getItem("guestViews") || "0");
    setGuestPageViews(views);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setUser(null);
    navigate("/");
  };

  const handleGuestNavigation = () => {
    if (!isLoggedIn) {
      const newViews = guestPageViews + 1;
      setGuestPageViews(newViews);
      localStorage.setItem("guestViews", newViews.toString());
      if (newViews >= GUEST_PAGE_LIMIT) setShowLoginPrompt(true);
    }
  };

  const userRole = user?.role || "GUEST";

  return (
    <div className="app-root">
      <Navbar
        onLogout={handleLogout}
        isLoggedIn={isLoggedIn}
        user={user}
        onNavigate={handleGuestNavigation}
      />

      {showLoginPrompt && !isLoggedIn && (
        <div className="login-prompt-banner">
          <span>🔒 You've used your free preview. Sign in for unlimited access.</span>
          <div className="prompt-actions">
            <button onClick={() => navigate("/signin")} className="btn-signin-prompt">Sign In</button>
            <button onClick={() => navigate("/signup")} className="btn-signup-prompt">Create Account</button>
            <button onClick={() => setShowLoginPrompt(false)} className="btn-dismiss">✕</button>
          </div>
        </div>
      )}

      <div className="page-wrapper">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home isLoggedIn={isLoggedIn} onNavigate={handleGuestNavigation} />} />
          <Route path="/signin" element={<SignIn setIsLoggedIn={setIsLoggedIn} setUser={setUser} />} />
          <Route path="/signup" element={<SignUp setIsLoggedIn={setIsLoggedIn} setUser={setUser} />} />

          {/* Semi-restricted */}
          <Route path="/articles" element={
            <Articles isLoggedIn={isLoggedIn} onNavigate={handleGuestNavigation}
              guestViews={guestPageViews} guestLimit={GUEST_PAGE_LIMIT} />
          } />
          <Route path="/rights" element={
            <FundamentalRights isLoggedIn={isLoggedIn} onNavigate={handleGuestNavigation}
              guestViews={guestPageViews} guestLimit={GUEST_PAGE_LIMIT} />
          } />

          {/* USER+ required */}
          <Route path="/quiz" element={
            hasRole(userRole, "USER")
              ? <Quiz />
              : <RoleGate navigate={navigate} feature="Constitution Quiz" requiredRole="USER" />
          } />
          <Route path="/ai-assistant" element={
            hasRole(userRole, "USER")
              ? <AIAssistant user={user} />
              : <RoleGate navigate={navigate} feature="AI Constitutional Assistant" requiredRole="USER" />
          } />

          {/* MODERATOR+ required */}
          <Route path="/moderate" element={
            hasRole(userRole, "MODERATOR")
              ? <ModeratePage />
              : <RoleGate navigate={navigate} feature="Moderation Panel" requiredRole="MODERATOR" />
          } />

          {/* ADMIN only */}
          <Route path="/admin" element={
            hasRole(userRole, "ADMIN")
              ? <AdminDashboard user={user} />
              : <RoleGate navigate={navigate} feature="Admin Dashboard" requiredRole="ADMIN" />
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {isLoggedIn && <AIAssistantFab navigate={navigate} />}
      <Footer />
    </div>
  );
}

function RoleGate({ navigate, feature, requiredRole }) {
  const roleLabels = {
    USER: "a registered member",
    MODERATOR: "a Moderator",
    ADMIN: "an Administrator",
  };
  return (
    <div className="guest-gate">
      <div className="guest-gate-box">
        <div className="gate-icon">🔐</div>
        <h2>Access Restricted</h2>
        <p>The <strong>{feature}</strong> requires you to be {roleLabels[requiredRole] || requiredRole}.</p>
        <div className="gate-actions">
          <button onClick={() => navigate("/signin")} className="btn-primary">Sign In</button>
          <button onClick={() => navigate("/signup")} className="btn-secondary">Create Free Account</button>
        </div>
      </div>
    </div>
  );
}

function ModeratePage() {
  return (
    <div style={{ padding: "2rem", maxWidth: 800, margin: "0 auto" }}>
      <h2>⚖️ Moderation Panel</h2>
      <p>Review flagged content, manage quiz submissions, and oversee community contributions.</p>
      <div style={{ background: "var(--surface, #f9f9f9)", padding: "1.5rem", borderRadius: 8, marginTop: "1rem" }}>
        <p style={{ color: "#888" }}>No flagged items at this time.</p>
      </div>
    </div>
  );
}

function AIAssistantFab({ navigate }) {
  return (
    <button className="ai-fab" onClick={() => navigate("/ai-assistant")} title="Ask AI about the Constitution">
      <span className="ai-fab-icon">🤖</span>
      <span className="ai-fab-label">AI Assistant</span>
    </button>
  );
}
