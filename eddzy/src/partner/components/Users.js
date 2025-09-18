import React, { useEffect, useMemo, useState } from "react";
import "../styles/Users.css";
import { BASE_URL } from '../../config';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // Fetch users (students) from backend
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('partnerToken');
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const response = await fetch(`${BASE_URL}/api/partners/students`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.students || []);
        setRetryCount(0); // Reset retry count on successful fetch
      } else {
        setError(data.message || 'Failed to fetch users');
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message || 'An error occurred while fetching users');
    } finally {
      setLoading(false);
    }
  };

  // Retry fetch if it fails
  const retryFetch = () => {
    if (retryCount < 3) {
      setRetryCount(prev => prev + 1);
      fetchUsers();
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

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
      [u.name, u.email, u.university, u.course, u.amount, u.date_joined].some((v) =>
        String(v).toLowerCase().includes(q)
      )
    );
  }, [query, users]);

  // Calculate totals
  const totals = useMemo(() => {
    let totalAmount = 0;
    let totalPartnerAmount = 0;
    filtered.forEach(u => {
      const amount = Number(u.amount) || 0;
      totalAmount += amount;
      totalPartnerAmount += Number(u.partnerAmount) || 0;
    });
    return {
      totalAmount: Number(totalAmount.toFixed(2)),
      totalPartnerAmount: Number(totalPartnerAmount.toFixed(2))
    };
  }, [filtered]);

  // Function to format commission display - showing only percentage
  const renderCommissionRate = (user) => {
    return (
      <div className="commission-cell">
        <span className="commission-rate">{user.commissionRate || 0}%</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="users-container loading-container">
        <div className="spinner"></div>
        <p>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="users-container error-container">
        <div className="error-message">Error: {error}</div>
        {retryCount < 3 && (
          <button className="retry-button" onClick={retryFetch}>
            Retry ({retryCount}/3)
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="users-container">
      {/* Header Banner */}
      <div className="header-banner">
        <div className="header-banner__left">
          <div className="header-banner__icon" aria-hidden>👤</div>
          <div>
            <div className="header-banner__title">USERS</div>
            <div className="header-banner__subtitle">
              {filtered.length} student{filtered.length !== 1 ? 's' : ''} found
              {query && ` matching "${query}"`}
            </div>
          </div>
        </div>
        {/* Search bar */}
        <input
          type="text"
          placeholder="Search by name, email, university, course, amount, date..."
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
                <th>Commission Rate</th>
                <th>Partner Amount</th>
                <th>Date Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="no-data" colSpan={9}>
                    {query ? `No users found matching "${query}"` : 'No users found'}
                  </td>
                </tr>
              ) : (
                filtered.map((u, index) => (
                  <tr key={u.id}>
                    <td>{index + 1}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.university || 'N/A'}</td>
                    <td>{u.course || 'N/A'}</td>
                    <td>${Number(u.amount)?.toLocaleString() || '0'}</td>
                    <td>{renderCommissionRate(u)}</td>
                    <td>${Number(u.partnerAmount)?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0'}</td>
                    <td>{u.date_joined ? new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(u.date_joined)) : 'N/A'}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}><strong>Total</strong></td>
                <td><strong>${totals.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
                <td></td>
                <td><strong>${totals.totalPartnerAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;