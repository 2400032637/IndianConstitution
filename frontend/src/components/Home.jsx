import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home({ isLoggedIn, onNavigate }) {
  const navigate = useNavigate();

  const handleNav = (path) => {
    if (!isLoggedIn && onNavigate) onNavigate();
    navigate(path);
  };

  return (
    <div className="home-container">
      <div className="home-hero">
        <div className="hero-emblem">🇮🇳</div>
        <h1>Indian Constitution<br />Awareness Portal</h1>
        <p className="hero-sub">
          Explore the world's longest constitution — understand your rights,
          duties, and the principles that govern India.
        </p>
        {!isLoggedIn && (
          <div className="hero-cta">
            <button onClick={() => navigate("/signup")} className="cta-primary">
              Get Free Access
            </button>
            <button onClick={() => navigate("/signin")} className="cta-secondary">
              Sign In
            </button>
          </div>
        )}
      </div>

      <div className="home-features">
        <div className="feature-card" onClick={() => handleNav("/articles")}>
          <span className="feature-icon">📜</span>
          <h3>All 395 Articles</h3>
          <p>Browse and search through every article of the Constitution</p>
          <span className="feature-badge free">Free Preview</span>
        </div>

        <div className="feature-card" onClick={() => handleNav("/rights")}>
          <span className="feature-icon">⚖️</span>
          <h3>Fundamental Rights</h3>
          <p>Understand your rights guaranteed under Part III</p>
          <span className="feature-badge free">Free Preview</span>
        </div>

        <div className="feature-card" onClick={() => handleNav("/quiz")} style={{ opacity: isLoggedIn ? 1 : 0.85 }}>
          <span className="feature-icon">🎯</span>
          <h3>Constitution Quiz</h3>
          <p>Test your knowledge with curated quiz questions</p>
          <span className="feature-badge members">{isLoggedIn ? "Access Now" : "Members Only"}</span>
        </div>

        <div className="feature-card ai-card" onClick={() => isLoggedIn ? navigate("/ai-assistant") : navigate("/signup")}>
          <span className="feature-icon">🤖</span>
          <h3>AI Assistant</h3>
          <p>Ask any question about the Constitution and get instant AI-powered answers</p>
          <span className="feature-badge members">{isLoggedIn ? "Try Now" : "Members Only"}</span>
        </div>
      </div>

      {!isLoggedIn && (
        <div className="home-banner">
          <h3>🔐 Create a free account for full access</h3>
          <p>Sign up in seconds — no credit card required. Get unlimited access to all constitutional content, quizzes, and AI assistance.</p>
          <button onClick={() => navigate("/signup")} className="cta-primary">
            Create Free Account →
          </button>
        </div>
      )}
    </div>
  );
}
