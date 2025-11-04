import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Jobs.css';
import Footer from './Footer';
import { BASE_URL } from '../config';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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

  // Function to handle apply button click with authentication check
  const handleApply = (job) => {
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login", { state: { from: "/jobs", job } });
      return;
    }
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
                jobs.map((job) => (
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
                      <button className="btn btn-details" type="button" onClick={() => navigate('/jobs/details', { state: { job } })}>Details</button>
                      <button className="btn btn-apply" type="button" onClick={() => handleApply(job)}>Apply Now</button>
                    </div>
                  </div>
                ))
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