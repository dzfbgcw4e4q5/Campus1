//Updated one new 

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Notifications.css";
import Sidebar from "./Sidebar";
import usersData from "./Users"; // If Users.js exports users array, else copy the array here

// Update initialNotifications with sender and education-related content
const initialNotifications = [
    {
        id: 1,
        sender: "Dr. Priya Sharma",
        message: "New specialization in Data Science has been added to the curriculum. Explore the details and enroll now.",
        date: "Just Now",
        starred: false,
        archived: false,
        favorite: false
    },
    {
        id: 2,
        sender: "Prof. Arjun Mehta",
        message: "Reminder: The deadline for submitting assignments for the Machine Learning course is tomorrow.",
        date: "30 min ago",
        starred: false,
        archived: false,
        favorite: false
    },
    {
        id: 3,
        sender: "Ms. Kavya Rao",
        message: "Congratulations! You have been shortlisted for the Advanced Web Development specialization.",
        date: "2 days ago",
        starred: false,
        archived: false,
        favorite: false
    },
    {
        id: 4,
        sender: "Mr. Rakesh Singh",
        message: "Your request to join the Cybersecurity workshop has been approved.",
        date: "5 days ago",
        starred: true,
        archived: false,
        favorite: false
    },
    {
        id: 5,
        sender: "Dr. Sneha Patel",
        message: "A new webinar on Career Opportunities in Artificial Intelligence is scheduled for next week.",
        date: "07 Feb, 2024",
        starred: false,
        archived: false,
        favorite: true
    },
    {
        id: 6,
        sender: "Prof. Amit Verma",
        message: "The results for the Cloud Computing certification exam are now available.",
        date: "01 Feb, 2024",
        starred: false,
        archived: false,
        favorite: false
    },
    {
        id: 7,
        sender: "Ms. Anjali Nair",
        message: "Feedback for your recent project submission in the Data Analytics specialization is now live.",
        date: "28 Jan, 2024",
        starred: false,
        archived: true,
        favorite: false
    },
    {
        id: 8,
        sender: "Dr. Vikram Joshi",
        message: "Don't miss the guest lecture on Blockchain Technology this Friday.",
        date: "27 Jan, 2024",
        starred: false,
        archived: false,
        favorite: false
    },
    {
        id: 9,
        sender: "Prof. Neha Gupta",
        message: "Your profile has been updated with the new specialization: Digital Marketing.",
        date: "26 Jan, 2024",
        starred: false,
        archived: false,
        favorite: false
    },
    {
        id: 10,
        sender: "Mr. Suresh Kumar",
        message: "Important: Please verify your email to access all educational resources.",
        date: "28 Jan, 2024",
        starred: false,
        archived: false,
        favorite: false
    }
].map(n => ({ ...n, read: false }));

function Notifications() {
    const [notifications, setNotifications] = useState(initialNotifications);
    const [tab, setTab] = useState("all");
    const [showSendForm, setShowSendForm] = useState(false);
    const [sendFrom, setSendFrom] = useState("");
    const [sendTo, setSendTo] = useState(""); // No default value
    const [sendSubject, setSendSubject] = useState("");
    const [sendMessage, setSendMessage] = useState("");
    const [isPrivate, setIsPrivate] = useState(false);

    // File input ref for attach
    const fileInputRef = React.useRef();

    const navigate = useNavigate();

    // Font Awesome
    useEffect(() => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
        document.head.appendChild(link);
        return () => document.head.removeChild(link);
    }, []);

    // Separate state for main search and notification container search
    const [mainSearch, setMainSearch] = useState("");
    const [notifSearch, setNotifSearch] = useState("");

    // Tab filtering (use notifSearch for filtering notifications)
    const filtered = notifications.filter(n => {
        if (tab === "all") return true;
        if (tab === "archive") return n.archived;
        if (tab === "favorite") return n.favorite;
        return true;
    }).filter(n =>
        n.message.toLowerCase().includes(notifSearch.toLowerCase())
    );

    // Notification counts for each tab (use notifSearch instead of search)
    const allCount = notifications.filter(n =>
        n.message.toLowerCase().includes(notifSearch.toLowerCase())
    ).length;
    const archiveCount = notifications.filter(n =>
        n.archived && n.message.toLowerCase().includes(notifSearch.toLowerCase())
    ).length;
    const favoriteCount = notifications.filter(n =>
        n.favorite && n.message.toLowerCase().includes(notifSearch.toLowerCase())
    ).length;

    // Actions
    const toggleStar = id => setNotifications(notifications.map(n => n.id === id ? { ...n, starred: !n.starred } : n));
    const toggleFavorite = id => setNotifications(notifications.map(n => n.id === id ? { ...n, favorite: !n.favorite } : n));
    const archive = id => setNotifications(notifications.map(n => n.id === id ? { ...n, archived: !n.archived } : n));
    const remove = id => setNotifications(notifications.filter(n => n.id !== id));
    // Mark notification as read/unread
    const toggleRead = id => setNotifications(
        notifications.map(n => n.id === id ? { ...n, read: !n.read } : n)
    );

    // Icon actions
    const handleIcon = async (type) => {
        if (type === "emoji") {
            // Use native emoji picker if available, else prompt
            let emoji = "😀";
            if (window.showPicker) {
                window.showPicker();
            } else {
                emoji = window.prompt("Enter emoji to insert:", "😀") || "";
            }
            setSendMessage(msg => msg + " " + emoji);
        }
        if (type === "attach") {
            fileInputRef.current && fileInputRef.current.click();
        }
        if (type === "link") {
            const url = window.prompt("Enter link URL:");
            if (url) setSendMessage(msg => msg + ` [Link: ${url}]`);
        }
        if (type === "image") {
            const url = window.prompt("Enter image URL:");
            if (url) setSendMessage(msg => msg + ` [Image: ${url}]`);
        }
        if (type === "lock") {
            setIsPrivate(flag => {
                if (!flag) setSendMessage(msg => msg + " [Private]");
                else setSendMessage(msg => msg.replace(/\s*\[Private\]/g, ""));
                return !flag;
            });
        }
        if (type === "clear") {
            setSendFrom("");
            setSendTo("Super Admin");
            setSendSubject("");
            setSendMessage("");
            setIsPrivate(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setSendMessage(msg => msg + ` [Attachment: ${e.target.files[0].name}]`);
        }
    };

    const handleSend = () => {
        if (!sendFrom || !sendTo || !sendMessage) return;
        setNotifications([
            {
                id: Date.now(),
                sender: sendFrom,
                message: sendSubject
                    ? `${sendSubject}: ${sendMessage}`
                    : sendMessage,
                date: "Just Now",
                starred: false,
                archived: false,
                favorite: false,
                read: false
            },
            ...notifications
        ]);
        setShowSendForm(false);
        setSendFrom("");
        setSendTo("Super Admin");
        setSendSubject("");
        setSendMessage("");
        setIsPrivate(false);
    };

    // Add user list for "To" dropdown
    const userNames = usersData && Array.isArray(usersData)
        ? usersData.map(u => `${u.Fname} ${u.Lname}`.trim())
        : [
            "John Smith",
            "Emily Davis",
            "Michael Johnson",
            "Sarah Brown",
            "David Wilson"
        ];

    return (
        <div className="dashboard-root">
            <Sidebar />
            <main className="main-content">
                <header className="main-header">
                    <h1 className="notif-heading">Notifications</h1>
                    <div className="main-search ">
                        <input
                            type="text"
                            placeholder="Search ....."
                            value={mainSearch}
                            onChange={e => setMainSearch(e.target.value)}
                        />
                        <button><i className="fa-solid fa-magnifying-glass"></i></button>
                    </div>
                    <div className="main-actions">
                        <button>
                            <i className="fa-solid fa-bell"></i>
                        </button>
                        <button onClick={() => navigate("/collage/profile")}>
                            <i className="fa-solid fa-user"></i>
                        </button>
                    </div>
                </header>
                <section className="main-section">
                    <div className="notif-card">
                        <div className="notif-header-row notif-heading-gap">
                            <div className="notif-title">
                                <i className="fa-solid fa-bell"></i>
                                <span>List Notification</span>
                            </div>
                            <span className="notif-count">
                                {filtered.length} Notification{filtered.length !== 1 ? "s" : ""}
                            </span>
                        </div>
                        <div className="notif-tabs notif-heading-gap">
                            <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>
                                <span className="notif-tab-badge notif-tab-all">{allCount}</span> All
                            </button>
                            <button className={tab === "archive" ? "active" : ""} onClick={() => setTab("archive")}>
                                <span className="notif-tab-badge notif-tab-archive">{archiveCount}</span> Archive
                            </button>
                            <button className={tab === "favorite" ? "active" : ""} onClick={() => setTab("favorite")}>
                                <span className="notif-tab-badge notif-tab-fav">{favoriteCount}</span> Favorite
                            </button>
                        </div>
                        <div className="notif-list-header notif-heading-gap">
                            <div className="notif-list-search-plus">
                                <input
                                    className="notif-search"
                                    type="text"
                                    placeholder="Search by Name Product"
                                    value={notifSearch}
                                    onChange={e => setNotifSearch(e.target.value)}
                                />
                                <button
                                    className="notif-send-btn"
                                    title="Send Notification"
                                    onClick={() => setShowSendForm(!showSendForm)}
                                >
                                    <i className="fa-solid fa-plus"></i>
                                </button>
                            </div>
                        </div>
                        {showSendForm && (
                            <div className="notif-send-inline-container notif-send-form-better">
                                <div className="notif-send-inline-header">
                                    <span>New Message</span>
                                    <div className="notif-send-inline-header-icons">
                                        
                                        <button className="notif-send-inline-close" onClick={() => setShowSendForm(false)}>
                                            <i className="fa-solid fa-xmark"></i>
                                        </button>
                                    </div>
                                </div>
                                <form
                                    className="notif-send-form-fields"
                                    onSubmit={e => { e.preventDefault(); handleSend(); }}
                                    autoComplete="off"
                                >
                                    <div className="notif-send-form-row notif-form-gap-col">
                                        <label className="notif-send-inline-label notif-form-label-gap">From</label>
                                        <input
                                            className="notif-send-inline-from"
                                            type="text"
                                            value={sendFrom}
                                            onChange={e => setSendFrom(e.target.value)}
                                            placeholder="Your Name"
                                            required
                                        />
                                    </div>
                                    <div className="notif-send-form-row notif-form-gap-col">
                                        <label className="notif-send-inline-label notif-form-label-gap">To</label>
                                        <div className="notif-send-to-row">
                                            <div className="notif-send-to-buttons">
                                                <button
                                                    type="button"
                                                    className={sendTo === "User" ? "active" : ""}
                                                    onClick={() => setSendTo("User")}
                                                >
                                                    User
                                                </button>
                                                <button
                                                    type="button"
                                                    className={sendTo === "Eddze" ? "active" : ""}
                                                    onClick={() => setSendTo("Eddze")}
                                                >
                                                    Eddze
                                                </button>
                                            </div>
                                            {sendTo === "User" && (
                                                <select
                                                    className="notif-send-inline-to-options"
                                                    value={userNames.includes(sendTo) ? sendTo : ""}
                                                    onChange={e => setSendTo(e.target.value)}
                                                >
                                                    <option value="">Select User</option>
                                                    {userNames.map(name => (
                                                        <option key={name} value={name}>{name}</option>
                                                    ))}
                                                </select>
                                            )}
                                            <span className="notif-send-inline-to-selected">{sendTo}</span>
                                        </div>
                                    </div>
                                    <div className="notif-send-form-row notif-form-gap-col">
                                        <label className="notif-send-inline-label notif-form-label-gap">Subject</label>
                                        <input
                                            className="notif-send-inline-subject"
                                            type="text"
                                            value={sendSubject}
                                            onChange={e => setSendSubject(e.target.value)}
                                            placeholder="Subject"
                                        />
                                    </div>
                                    <div className="notif-send-form-row notif-form-gap-col">
                                        <label className="notif-send-inline-label notif-form-label-gap">Message</label>
                                        <textarea
                                            className="notif-send-inline-message"
                                            value={sendMessage}
                                            onChange={e => setSendMessage(e.target.value)}
                                            placeholder="Type your message..."
                                            rows={6}
                                            required
                                        />
                                    </div>
                                    <div className="notif-send-inline-footer notif-form-footer-gap">
                                        <button className="notif-send-inline-send" type="submit">
                                            Send
                                        </button>
                                        <div className="notif-send-inline-footer-icons">
                                            <i className="fa-regular fa-face-smile" title="Add Emoji" onClick={() => handleIcon("emoji")}></i>
                                            <i className="fa-solid fa-paperclip" title="Attach File" onClick={() => handleIcon("attach")}></i>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                style={{ display: "none" }}
                                                onChange={handleFileChange}
                                            />
                                            <i className="fa-solid fa-link" title="Insert Link" onClick={() => handleIcon("link")}></i>
                                            <i className="fa-regular fa-image" title="Insert Image" onClick={() => handleIcon("image")}></i>
                                            <i
                                                className={`fa-solid fa-lock${isPrivate ? " active" : ""}`}
                                                title="Mark as Private"
                                                onClick={() => handleIcon("lock")}
                                                style={{ color: isPrivate ? "#1976d2" : undefined }}
                                            ></i>
                                            <i className="fa-solid fa-trash" title="Clear" onClick={() => handleIcon("clear")}></i>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        )}
                        <ul className="notif-list gmail-style-list">
                            {filtered.length === 0 ? (
                                <li className="notif-empty">No notifications found.</li>
                            ) : (
                                filtered.map(n => (
                                    <li
                                        className={`notif-item gmail-style-item${n.read ? " read" : " unread"}`}
                                        key={n.id}
                                    >
                                        <div className="notif-gmail-avatar">
                                            <i className="fa-solid fa-user-circle"></i>
                                        </div>
                                        <div className="notif-gmail-content">
                                            <div className="notif-gmail-header">
                                                <span className="notif-gmail-title">
                                                    <strong>
                                                        {n.starred ? <i className="fa-solid fa-star notif-gmail-star"></i> : null}
                                                        {n.sender}
                                                    </strong>
                                                </span>
                                                <span
                                                    className="notif-date notif-date-hover-area"
                                                    onClick={() => toggleRead(n.id)}
                                                >
                                                    {n.date}
                                                    <span className="notif-gmail-actions">
                                                        <button className="notif-star" onClick={e => { e.stopPropagation(); toggleStar(n.id); }}>
                                                            <i className={n.starred ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                                                        </button>
                                                        <button className="notif-fav" onClick={e => { e.stopPropagation(); toggleFavorite(n.id); }}>
                                                            <i className={n.favorite ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
                                                        </button>
                                                        <button className="notif-archive" onClick={e => { e.stopPropagation(); archive(n.id); }}>
                                                            <i className="fa-solid fa-box-archive"></i>
                                                        </button>
                                                        <button className="notif-remove" onClick={e => { e.stopPropagation(); remove(n.id); }}>
                                                            <i className="fa-solid fa-trash"></i>
                                                        </button>
                                                    </span>
                                                </span>
                                            </div>
                                            <div className={`notif-message${!n.read ? " notif-gmail-unread" : ""}`}>
                                                {n.message}
                                            </div>
                                        </div>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Notifications;