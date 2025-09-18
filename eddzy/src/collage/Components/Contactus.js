import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Contactus.css";
import Sidebar from "./Sidebar";

function Contactus() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        message: ""
    });
    const [submitted, setSubmitted] = useState(false);
    const navigate = useNavigate();
    // Font Awesome CDN
    useEffect(() => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
        document.head.appendChild(link);
        return () => document.head.removeChild(link);
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
    };

    return (
        <div className="dashboard-root">
            <Sidebar />
            <main className="main-content">
                <header className="main-header">
                    <h1>Contact Us</h1>
                    <div className="main-search">
                        {/* No search for contact page, but keep structure */}
                        <input type="text" placeholder="Search..." disabled />
                        <button><i className="fa-solid fa-magnifying-glass"></i></button>
                    </div>
                    <div className="main-actions">
                        <button>
                            <i className="fa-solid fa-bell"></i>
                        </button>
                         <button onClick={() => navigate("/profile")}>
                            <i className="fa-solid fa-user"></i>
                        </button>
                    </div>
                </header>
                <section className="main-block">
                    <div className="task-summary">
                        <h2>Contact Information</h2>
                        <p>Mail: contact@campus1.com</p>
                        <p>Phone: +(91) 8055556600</p>
                        <p>Shubhashish sqare, 4th floor, B block, Abhyankar Nagar Rd, Abhyankar Nagar, Nagpur, Maharashtra 440010</p>
                    <h3>Hour of operation </h3>
                    <p>Monday – Sunday : 24 Hours</p>
                    </div>
                    <div className="calendar-section">
                        <h2>Send Us a Message</h2>
                        {submitted ? (
                            <div className="contact-success">
                                Thank you for contacting us! We'll get back to you soon.
                            </div>
                        ) : (
                            <form className="contact-form" onSubmit={handleSubmit}>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Your Name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Your Email"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />
                                <textarea
                                    name="message"
                                    placeholder="Your Message"
                                    value={form.message}
                                    onChange={handleChange}
                                    required
                                    rows={4}
                                />
                                <button type="submit" className="contact-submit">
                                    Send Message
                                </button>
                            </form>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Contactus;
