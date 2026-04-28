import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";

export default function SignUp({ setIsLoggedIn, setUser }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) { setError("Please fill all fields"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:9092/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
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
        // data might be a validation map or { error: "..." }
        const msg = data.error || Object.values(data)[0] || "Registration failed";
        setError(msg);
      }
    } catch (err) {
      // Backend offline — local fallback, always USER role
      const userData = { email, name, role: "USER" };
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
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join to explore the Indian Constitution</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" placeholder="Your name"
              value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="your@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Min. 6 characters"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/signin" className="link-btn">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
