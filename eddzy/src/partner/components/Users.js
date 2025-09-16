import React, { useEffect, useMemo, useState } from "react";
import "../styles/Users.css";

const initialUsers = [
  { id: "P-1001", name: "Alice Johnson", email: "alice@example.com", contact: "+1 555-2010", status: "active" },
  { id: "P-1002", name: "Bob Smith", email: "bob@example.com", contact: "+1 555-3050", status: "inactive" },
  { id: "P-1003", name: "Carol Lee", email: "carol@example.com", contact: "+1 555-7788", status: "hold" },
  { id: "P-1004", name: "David Kim", email: "david@example.com", contact: "+1 555-6622", status: "active" },
];

const Users = () => {
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(new Date());

  // Update time every second for the header
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  // Filtered users
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.id, u.name, u.email, u.contact].some((v) => String(v).toLowerCase().includes(q))
    );
  }, [query, users]);

  // Toggle hold/active status
  const toggleStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "hold" ? "active" : "hold" }
          : u
      )
    );
  };

  // Delete user
  const deleteUser = (id) => {
    const user = users.find((u) => u.id === id);
    if (!user) return;
    if (window.confirm(`Delete user ${user.name} (${user.id})?`)) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  };

  return (
    <div className="users-container">
      {/* Header Banner */}
      <div className="header-banner">
        <div className="header-banner__left">
          <div className="header-banner__icon" aria-hidden>👤</div>
          <div>
            <div className="header-banner__title">USERS</div>
          </div>
        </div>
        {/* Search bar */}
        <input
          type="text"
          placeholder="Search by ID, name, email, contact..."
          className="search-bar"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="header-banner__right">
          <div className="time-chip">
            <span className="time-chip__dot" />
            {formattedTime}
          </div>
        </div>
      </div>

      <div className="users-section">
        {/* Users table */}
        <div className="table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Partner ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="no-data" colSpan={6}>No users found</td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.contact}</td>
                    <td>
                      <span className={`status-badge ${u.status}`}>
                        {u.status.charAt(0).toUpperCase() + u.status.slice(1)}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`action-btn ${u.status === "hold" ? "activate" : "hold"}`}
                        onClick={() => toggleStatus(u.id)}
                      >
                        {u.status === "hold" ? "Activate" : "Hold"}
                      </button>
                      <button className="action-btn delete" onClick={() => deleteUser(u.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;