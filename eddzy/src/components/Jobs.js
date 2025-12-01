import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Jobs.css';
import Footer from './Footer';
import { BASE_URL } from '../config';

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const navigate = useNavigate();

  // Optional simple filters to match/extend UI later
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (title) params.append('title', title);
      if (location) params.append('location', location);
      const res = await fetch(`${BASE_URL}/api/jobs?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load jobs');
      const data = await res.json();
      setJobs(data);
    } catch (e) {
      setError(e.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Fetch applied jobs for the current user (by email)
  useEffect(() => {
    const fetchAppliedJobs = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        // Fetch profile to get email
        const profileRes = await fetch(`${API_BASE}/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!profileRes.ok) return;
        const profile = await profileRes.json();
        const email = profile.email;
        if (!email) return;

        // Fetch job applicants list and find those with same email
        const appsRes = await fetch(`${API_BASE}/job-users`);
        if (!appsRes.ok) return;
        const apps = await appsRes.json();
        const jobIds = (apps || [])
          .filter((a) => a.email && a.email.toLowerCase() === email.toLowerCase())
          .map((a) => Number(a.job_id))
          .filter(Boolean);
        setAppliedJobIds([...new Set(jobIds)]);
      } catch (e) {
        // ignore errors silently
      }
    };
    fetchAppliedJobs();
  }, []);

  // Function to handle details button click
const handleDetails = (job) => {
  navigate('/jobs/details', { state: { job } });
};

  // Function to handle apply button click with authentication check
  const handleApply = (job) => {
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login", { state: { from: "/jobs", job } });
      return;
    }
    // Prevent navigating to apply if already applied
    if (appliedJobIds.includes(job.id)) return;
    navigate('/jobs/apply', { state: { job } });
  };

  return (
    <div className="jobs-page">
      {/* Hero */}
      <header className="jobs-hero">
        <div className="jobs-hero-inner">
          <h1 className="jobs-hero-title">Jobs</h1>
        </div>
      </header>

      {/* Jobs Grid */}
      <section className="jobs-section">
        <div className="jobs-container">
          {/* Optional filters row (kept minimal to preserve UI). Hide if not needed */}
          {/* <div className="jobs-filters">
            <input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Search title" />
            <input value={location} onChange={(e)=>setLocation(e.target.value)} placeholder="Location" />
            <button className="btn btn-apply" onClick={fetchJobs}>Search</button>
          </div> */}

          {loading ? (
            <div style={{ padding: 16 }}>Loading jobs...</div>
          ) : error ? (
            <div style={{ padding: 16, color: 'red' }}>{error}</div>
          ) : (
            <div className="jobs-grid">
              {jobs.length === 0 ? (
                <div style={{ padding: 16 }}>No jobs found.</div>
              ) : (
                jobs.map((job) => {
                  const alreadyApplied = appliedJobIds.includes(job.id);
                  return (
                    <div key={job.id} className="job-card">
                      <div className="job-header">
                        <div className="job-title-container">
                          <h3 className="job-title">{job.title}</h3>
                          <div className="job-company">{job.company || 'Company Name'}</div>
                        </div>
                      </div>
                      
                      <div className="job-info-container">
                        <div className="job-info-row">
                          <div className="job-info-item role-item">
                            <div className="info-content">
                              <div className="info-label">Role</div>
                              <div className="info-value">{job.role || job.title}</div>
                            </div>
                          </div>
                          <div className="job-info-item experience-item">
                            <div className="info-content">
                              <div className="info-label">Experience</div>
                              <div className="info-value">{job.experience || 'Not specified'}</div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="job-info-row">
                          <div className="job-info-item location-item">
                            <div className="info-content">
                              <div className="info-label">Location</div>
                              <div className="info-value">{job.location}</div>
                            </div>
                          </div>
                          
                        </div>
                      </div>
                      
                      <div className="job-description">
                        <p>{job.description ? job.description.substring(0, 150) + (job.description.length > 150 ? '...' : '') : 'No description available'}</p>
                      </div>
                      
                      <div className="job-actions">
                        <button
                          className="btn btn-details"
                          type="button"
                          disabled={alreadyApplied}
                          style={alreadyApplied ? { 
                            background: "#9ca3af", 
                            cursor: "not-allowed",
                            opacity: 0.7 
                          } : {}}
                          onClick={() => handleDetails(job)}
                        >
                          {alreadyApplied ? "Viewed" : "Details"}
                        </button>  
                        <button
                          className="btn btn-apply"
                          type="button"
                          disabled={alreadyApplied}
                          style={alreadyApplied ? { background: "#9ca3af", cursor: "not-allowed" } : {}}
                          onClick={() => !alreadyApplied && handleApply(job)}
                        >
                          {alreadyApplied ? "Applied" : "Apply Now"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Jobs;