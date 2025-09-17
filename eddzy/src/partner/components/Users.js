
import React, { useEffect, useMemo, useState } from "react";
import "../styles/Users.css";
import { BASE_URL } from '../../config';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [commissionPercent, setCommissionPercent] = useState(0);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch dashboard data to get commission
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('partnerToken');
        if (!token) {
          throw new Error('No authentication token found');
        }
        
        const response = await fetch(`${BASE_URL}/api/partners/dashboard`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setCommissionPercent(data.dashboard.commission || 0);
        } else {
          setError(data.message || 'Failed to fetch dashboard data');
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('An error occurred while fetching dashboard data');
      }
    };
    
    fetchDashboardData();
  }, []);

  // Fetch users (students) from backend
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('partnerToken');
        if (!token) {
          throw new Error('No authentication token found');
        }
        
        const response = await fetch(`${BASE_URL}/api/partners/students`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setUsers(data.students || []);
        } else {
          setError(data.message || 'Failed to fetch users');
        }
      } catch (err) {
        console.error('Error fetching users:', err);
        setError('An error occurred while fetching users');
      } finally {
        setLoading(false);
      }
    };
    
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
      const amount = Number(u.amount) || 0; // Ensure amount is a number
      totalAmount += amount;
      totalPartnerAmount += (amount * commissionPercent) / 100;
    });
    return {
      totalAmount: Number(totalAmount.toFixed(2)), // Limit to 2 decimal places
      totalPartnerAmount: Number(totalPartnerAmount.toFixed(2)) // Limit to 2 decimal places
    };
  }, [filtered, commissionPercent]);

  if (loading) {
    return <div className="users-container">Loading users...</div>;
  }

  if (error) {
    return <div className="users-container">Error: {error}</div>;
  }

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
                <th>Partner Amount ({commissionPercent}%)</th>
                <th>Date Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="no-data" colSpan={8}>No users found</td>
                </tr>
              ) : (
                filtered.map((u, index) => {
                  const partnerAmount = (Number(u.amount) * commissionPercent) / 100;
                  return (
                    <tr key={u.id}>
                      <td>{index + 1}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.university || 'N/A'}</td>
                      <td>{u.course || 'N/A'}</td>
                      <td>${Number(u.amount)?.toLocaleString() || '0'}</td>
                      <td>${partnerAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td>{u.date_joined ? new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(u.date_joined)) : 'N/A'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}><strong>Total</strong></td>
                <td><strong>${totals.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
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
