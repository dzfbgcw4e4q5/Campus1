import React, { useEffect, useState } from 'react';
import './Jobs.css';
import Footer from './Footer';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
      const res = await fetch(`http://localhost:5000/api/jobs?${params.toString()}`);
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
                    <h3 className="job-title">{job.title}</h3>
                    <div className="job-meta">
                      <span>{job.location}</span>
                      <span className="dot" />
                      <span>{job.experience || ''}</span>
                    </div>
                    <div className="job-actions">
                      {job.details_url ? (
                        <a className="btn btn-details" href={job.details_url} target="_blank" rel="noopener noreferrer">Details</a>
                      ) : (
                        <button className="btn btn-details" type="button">Details</button>
                      )}
                      {job.apply_url ? (
                        <a className="btn btn-apply" href={job.apply_url} target="_blank" rel="noopener noreferrer">Apply Now</a>
                      ) : (
                        <button className="btn btn-apply" type="button">Apply Now</button>
                      )}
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
