import React, { useState, useEffect } from "react";
import "./AdminDashboard.css";

const ROLES = ["GUEST", "USER", "MODERATOR", "ADMIN"];

export default function AdminDashboard({ user }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  // Seed demo users if backend unavailable
  const DEMO_USERS = [
    { id: 1, username: "Arjun Sharma",    email: "arjun@example.com",   role: "USER" },
    { id: 2, username: "Priya Patel",     email: "priya@example.com",   role: "MODERATOR" },
    { id: 3, username: "Rahul Verma",     email: "rahul@example.com",   role: "USER" },
    { id: 4, username: "Sneha Iyer",      email: "sneha@example.com",   role: "GUEST" },
    { id: 5, username: "Admin User",      email: "admin@constitution.in", role: "ADMIN" },
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = user?.token;
      const res = await fetch("http://localhost:9092/api/users", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        setUsers(await res.json());
      } else {
        setUsers(DEMO_USERS);
      }
    } catch {
      setUsers(DEMO_USERS);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdating(userId);
    setMessage("");
    try {
      const token = user?.token;
      const res = await fetch(`http://localhost:9092/api/users/${userId}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: updated.role } : u));
        setMessage(`✅ ${updated.username}'s role updated to ${updated.role}`);
      } else {
        // Demo mode: update locally
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
        setMessage(`✅ Role updated to ${newRole} (demo mode)`);
      }
    } catch {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      setMessage(`✅ Role updated to ${newRole} (demo mode)`);
    } finally {
      setUpdating(null);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const ROLE_META = {
    ADMIN:     { icon: "⚙️", color: "#dc2626", bg: "#fef2f2" },
    MODERATOR: { icon: "🛡️", color: "#d97706", bg: "#fffbeb" },
    USER:      { icon: "👤", color: "#16a34a", bg: "#f0fdf4" },
    GUEST:     { icon: "👁️", color: "#6b7280", bg: "#f3f4f6" },
  };

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const roleCounts = ROLES.reduce((acc, r) => {
    acc[r] = users.filter(u => u.role === r).length;
    return acc;
  }, {});

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>⚙️ Admin Dashboard</h1>
        <p>Manage users and their roles across the portal</p>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        {ROLES.map(role => {
          const meta = ROLE_META[role];
          return (
            <div key={role} className="stat-card" style={{ borderTop: `3px solid ${meta.color}` }}>
              <div className="stat-icon">{meta.icon}</div>
              <div className="stat-count">{roleCounts[role] || 0}</div>
              <div className="stat-label">{role}S</div>
            </div>
          );
        })}
        <div className="stat-card" style={{ borderTop: "3px solid #7c3aed" }}>
          <div className="stat-icon">👥</div>
          <div className="stat-count">{users.length}</div>
          <div className="stat-label">TOTAL</div>
        </div>
      </div>

      {message && <div className="admin-message">{message}</div>}

      {/* Role Permissions Info */}
      <div className="role-info-grid">
        {[
          { role: "GUEST",     icon: "👁️", perms: ["View Home", "Browse Articles (limited)", "View Rights (limited)"] },
          { role: "USER",      icon: "👤", perms: ["Everything above", "Full Articles & Rights", "Take Quizzes", "Use AI Assistant"] },
          { role: "MODERATOR", icon: "🛡️", perms: ["Everything above", "Access Moderation Panel", "Review flagged content"] },
          { role: "ADMIN",     icon: "⚙️", perms: ["Everything above", "Admin Dashboard", "Change user roles", "Full system access"] },
        ].map(({ role, icon, perms }) => {
          const meta = ROLE_META[role];
          return (
            <div key={role} className="role-card" style={{ borderLeft: `4px solid ${meta.color}` }}>
              <h3 style={{ color: meta.color }}>{icon} {role}</h3>
              <ul>
                {perms.map(p => <li key={p}>{p}</li>)}
              </ul>
            </div>
          );
        })}
      </div>

      {/* User Table */}
      <div className="admin-table-section">
        <div className="table-header">
          <h2>All Users</h2>
          <input
            className="admin-search"
            type="text"
            placeholder="🔍 Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="admin-loading">Loading users…</div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Current Role</th>
                  <th>Change Role</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => {
                  const meta = ROLE_META[u.role] || ROLE_META.USER;
                  return (
                    <tr key={u.id}>
                      <td className="td-id">#{u.id}</td>
                      <td className="td-name">{u.username}</td>
                      <td className="td-email">{u.email}</td>
                      <td>
                        <span className="role-pill" style={{ color: meta.color, background: meta.bg, border: `1px solid ${meta.color}` }}>
                          {meta.icon} {u.role}
                        </span>
                      </td>
                      <td>
                        <select
                          className="role-select"
                          value={u.role}
                          disabled={updating === u.id}
                          onChange={e => handleRoleChange(u.id, e.target.value)}
                        >
                          {ROLES.map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                        {updating === u.id && <span className="updating-spinner">⏳</span>}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: "center", color: "#aaa", padding: "2rem" }}>No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
