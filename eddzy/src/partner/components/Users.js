
import React, { useEffect, useMemo, useState } from "react";
import "../styles/Users.css";

const USERS_KEY = "users"; // LocalStorage key for users

const initialUsers = [
  { id: "P-1001", name: "Alice Johnson", email: "alice@example.com", university: "State University", course: "Computer Science", amount: 1500 },
  { id: "P-1002", name: "Bob Smith", email: "bob@example.com", university: "Tech Institute", course: "Data Science", amount: 1200 },
  { id: "P-1003", name: "Carol Lee", email: "carol@example.com", university: "City College", course: "Engineering", amount: 1800 },
  { id: "P-1004", name: "David Kim", email: "david@example.com", university: "Global University", course: "Business Analytics", amount: 2000 },
];

const Users = () => {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem(USERS_KEY);
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [query, setQuery] = useState("");
  const [now, setNow] = useState(new Date());

  // get partner commission % from localStorage
  const partnerUser = JSON.parse(localStorage.getItem("partnerUser")) || {};
  const commissionPercent = partnerUser.commission || 0;

  // Save users to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users]);

  // Update time every second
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

  // Filter users
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.id, u.name, u.email, u.university, u.course, u.amount].some((v) =>
        String(v).toLowerCase().includes(q)
      )
    );
  }, [query, users]);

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
          placeholder="Search by ID, name, email, university, course, amount..."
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
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>University</th>
                <th>Course Name</th>
                <th>Amount</th>
                <th>Partner Amount ({commissionPercent}%)</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="no-data" colSpan={7}>No users found</td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const partnerAmount = (u.amount * commissionPercent) / 100;
                  return (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.university}</td>
                      <td>{u.course}</td>
                      <td>${u.amount.toLocaleString()}</td>
                      <td>${partnerAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;
