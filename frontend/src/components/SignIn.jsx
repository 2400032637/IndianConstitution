import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";

export default function SignIn({ setIsLoggedIn, setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please enter your email and password"); return; }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:9092/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const userData = {
          email: data.email,
          name: data.username,
          token: data.token,
          role: data.role,
        };
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.removeItem("guestViews");
        setIsLoggedIn(true);
        if (setUser) setUser(userData);
        navigate("/");
        return;
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch (err) {
      // Backend offline — local demo fallback
      const role = email.startsWith("admin") ? "ADMIN"
                 : email.startsWith("mod")   ? "MODERATOR"
                 : "USER";
      const userData = { email, name: email.split("@")[0], role };
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.removeItem("guestViews");
      setIsLoggedIn(true);
      if (setUser) setUser(userData);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-logo">🇮🇳</div>
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to access all features</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="your@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Your password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div className="auth-features">
          <p>✅ Full access to all 395 Articles</p>
          <p>✅ AI Constitutional Assistant</p>
          <p>✅ Unlimited Quiz attempts</p>
        </div>

        <div className="auth-demo-hint">
          <strong>Default accounts (seeded on first startup):</strong><br/>
          <code>admin@constitution.in</code> / <code>Admin@123</code> → ADMIN<br/>
          <code>moderator@constitution.in</code> / <code>Mod@123</code> → MODERATOR<br/>
          <code>user@constitution.in</code> / <code>User@123</code> → USER
        </div>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/signup" className="link-btn">Create free account</Link>
        </p>
      </div>
    </div>
  );
}
