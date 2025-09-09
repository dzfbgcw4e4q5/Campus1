import React, { useMemo, useState } from "react";
import {
  MdPerson,
  MdEmail,
  MdMessage,
  MdSend,
  MdPhone,
  MdLocationOn,
} from "react-icons/md";

export default function ContactUs() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const canSend = useMemo(() => {
    const okName = name.trim().length >= 2;
    const okEmail = /.+@.+\..+/.test(email.trim());
    const okMsg = message.trim().length >= 5;
    return okName && okEmail && okMsg;
  }, [name, email, message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSend) return;
    // TODO: wire up to backend endpoint
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div style={styles.wrap}>
      {/* Themed header */}
      <div style={styles.hero}>
        <div style={styles.heroIcon}><MdEmail /></div>
        <div>
          <h2 style={styles.heroTitle}>Get in touch</h2>
          <div style={styles.heroSub}>We'd love to hear from you. Send us a message and we'll respond soon.</div>
        </div>
      </div>

      {/* Content grid */}
      <div style={styles.grid}> 
        {/* Form card */}
        <section style={styles.card}>
          <h3 style={styles.cardTitle}>Send a Message</h3>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            {/* Name */}
            <div style={styles.inputRow}>
              <div style={styles.inputIcon}><MdPerson /></div>
              <input
                style={styles.input}
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* Email */}
            <div style={styles.inputRow}>
              <div style={styles.inputIcon}><MdEmail /></div>
              <input
                style={styles.input}
                placeholder="Your email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Message */}
            <div style={styles.inputRow}>
              <div style={{ ...styles.inputIcon, alignSelf: "start", paddingTop: 12 }}><MdMessage /></div>
              <textarea
                style={{ ...styles.input, minHeight: 140, resize: "vertical" }}
                placeholder="Write your message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button type="submit" disabled={!canSend} style={{ ...styles.sendBtn, opacity: canSend ? 1 : 0.6 }}>
                <MdSend style={{ marginRight: 8 }} /> Send Message
              </button>
              {sent && <span style={styles.sentToast}>Thanks! Your message has been sent.</span>}
            </div>
          </form>
        </section>

        {/* Info card */}
        <aside style={{ ...styles.card, ...styles.infoCard }}>
          <h3 style={styles.cardTitle}>Contact Details</h3>
          <div style={{ display: "grid", gap: 12, marginTop: 6 }}>
            <div style={styles.infoItem}>
              <div style={styles.infoIcon}><MdLocationOn /></div>
              <div>
                <div style={styles.infoLabel}>Address</div>
                <div>123 Campus Way, Knowledge City</div>
              </div>
            </div>
            <div style={styles.infoItem}>
              <div style={styles.infoIcon}><MdPhone /></div>
              <div>
                <div style={styles.infoLabel}>Phone</div>
                <div>+1 (555) 123-4567</div>
              </div>
            </div>
            <div style={styles.infoItem}>
              <div style={styles.infoIcon}><MdEmail /></div>
              <div>
                <div style={styles.infoLabel}>Email</div>
                <div>contact@college.edu</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

const styles = {
  wrap: { display: "grid", gap: 16 },
  // Different theme: purple-indigo gradient with glass cards
  hero: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "14px 16px",
    borderRadius: 14,
    background: "linear-gradient(90deg, #5b21b6, #3b82f6)",
    color: "#fff",
    boxShadow: "0 10px 30px rgba(59,130,246,0.25)",
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    background: "rgba(255,255,255,0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 22,
  },
  heroTitle: { margin: 0, fontSize: 22, fontWeight: 900, letterSpacing: 0.3 },
  heroSub: { marginTop: 2, fontSize: 12, opacity: 0.95 },

  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(360px, 1fr) minmax(320px, 420px)",
    gap: 16,
    alignItems: "start",
  },

  card: {
    background: "linear-gradient(180deg, rgba(255,255,255,0.9), rgba(250,250,255,0.9))",
    backdropFilter: "blur(6px)",
    border: "1px solid rgba(226,232,240,0.9)",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 8px 24px rgba(17,24,39,0.06)",
  },
  infoCard: { height: "100%" },
  cardTitle: { margin: 0, marginBottom: 10, fontWeight: 800, color: "#1f2937" },

  inputRow: {
    display: "grid",
    gridTemplateColumns: "44px 1fr",
    alignItems: "center",
    gap: 8,
    background: "#fff",
    border: "1px solid #d1d5db",
    borderRadius: 12,
    boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
  },
  inputIcon: {
    width: 44,
    height: 44,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#4f46e5",
  },
  input: {
    width: "100%",
    border: "none",
    outline: "none",
    padding: "12px 12px",
    fontSize: 14,
    color: "#111827",
    background: "transparent",
  },
  sendBtn: {
    display: "inline-flex",
    alignItems: "center",
    border: "none",
    borderRadius: 12,
    background: "linear-gradient(90deg, #3b82f6, #22c55e)",
    color: "#fff",
    padding: "10px 16px",
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 8px 22px rgba(34,197,94,0.25)",
  },
  sentToast: { color: "#065f46", background: "#d1fae5", borderRadius: 999, padding: "6px 10px", fontSize: 12, fontWeight: 700 },

  infoItem: { display: "grid", gridTemplateColumns: "36px 1fr", gap: 10, alignItems: "start" },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eef2ff",
    color: "#4f46e5",
  },
  infoLabel: { fontWeight: 700, color: "#374151" },
};