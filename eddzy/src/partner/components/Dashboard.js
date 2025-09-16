import React, { useEffect, useMemo, useState, useRef } from "react";
import "../styles/Dashboard.css";
import { BASE_URL } from '../../config';

// LocalStorage keys
const USERS_KEY = "users"; // array of { id, name, email, phone, partnerId, status }
const PARTNER_USER_KEY = "partnerUser"; // registration details

const Dashboard = () => {
  // Read partner details saved during registration
  const [partner, setPartner] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PARTNER_USER_KEY)) || {};
    } catch {
      return {};
    }
  });

  // Dashboard data from backend
  const [dashboardData, setDashboardData] = useState({
    partnerId: "",
    commission: 20 // default value
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch dashboard data from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('partnerToken');
        const response = await fetch(`${BASE_URL}/api/partners/dashboard`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setDashboardData(data.dashboard);
        } else {
          setError(data.message || 'Failed to fetch dashboard data');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while fetching dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  // Users state (scoped to partner)
  const [users, setUsers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  });

  // Track last seen JSON snapshots to avoid redundant updates
  const lastUsersJSONRef = useRef(
    JSON.stringify(
      (() => {
        try {
          return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        } catch {
          return [];
        }
      })()
    )
  );
  const lastPartnerJSONRef = useRef(
    JSON.stringify(
      (() => {
        try {
          return JSON.parse(localStorage.getItem(PARTNER_USER_KEY)) || {};
        } catch {
          return {};
        }
      })()
    )
  );

  // Persist users on every change (and update snapshot ref)
  useEffect(() => {
    const json = JSON.stringify(users);
    localStorage.setItem(USERS_KEY, json);
    lastUsersJSONRef.current = json;
  }, [users]);

  // Unified localStorage sync: listen to storage events (other tabs) and poll (same tab external writes)
  useEffect(() => {
    const syncFromStorage = () => {
      // Users
      let usersParsed = [];
      let usersJSON = "[]";
      try {
        usersParsed = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        usersJSON = JSON.stringify(usersParsed);
      } catch {}
      if (usersJSON !== lastUsersJSONRef.current) {
        lastUsersJSONRef.current = usersJSON;
        setUsers(usersParsed);
      }

      // Partner
      let partnerParsed = {};
      let partnerJSON = "{}";
      try {
        partnerParsed = JSON.parse(localStorage.getItem(PARTNER_USER_KEY)) || {};
        partnerJSON = JSON.stringify(partnerParsed);
      } catch {}
      if (partnerJSON !== lastPartnerJSONRef.current) {
        lastPartnerJSONRef.current = partnerJSON;
        setPartner(partnerParsed);
      }
    };

    // Storage event for cross-tab updates
    const onStorage = (e) => {
      if (!e) return;
      if (e.key === USERS_KEY || e.key === PARTNER_USER_KEY || e.key === null) {
        syncFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);

    // Poll as a fallback for same-tab programmatic writes outside React state
    const interval = setInterval(syncFromStorage, 1000);

    // Initial sync
    syncFromStorage();

    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(interval);
    };
  }, []);

  const partnerId = dashboardData.partnerId || partner?.partnerId || "";
  const commission = dashboardData.commission ?? partner?.commission ?? 20; // percentage number expected (default 20%)

  // Filter by current partnerId
  const partnerUsersAll = useMemo(() => {
    if (!partnerId) return [];
    return users.filter((u) => u.partnerId === partnerId);
  }, [users, partnerId]);

  // Metrics
  const totals = useMemo(() => {
    const t = partnerUsersAll.length;
    const active = partnerUsersAll.filter((u) => u.status === "Active").length;
    const hold = partnerUsersAll.filter((u) => u.status === "Hold").length;
    const deleted = partnerUsersAll.filter((u) => u.status === "Deleted").length;
    return { total: t, active, hold, deleted };
  }, [partnerUsersAll]);

  // Hover state for cards
  const [hoveredCard, setHoveredCard] = useState(null);

  // ----- Chart helpers (no external libs) -----
  // 12 months
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  // Optional overrides: provide 12 values each for total/active/hold/deleted in localStorage.chartOverrides
  const defaultChartOverrides = {
    total: [120, 150, 170, 200, 230, 260, 300, 340, 380, 420, 460, 500],
    active: [90, 110, 130, 150, 170, 190, 220, 240, 270, 300, 330, 360],
    hold: [15, 18, 20, 22, 25, 27, 30, 32, 35, 38, 40, 45],
    deleted: [5, 7, 10, 12, 15, 16, 18, 20, 22, 24, 25, 28],
  };
  const chartOverrides = (() => {
    try {
      const stored = JSON.parse(localStorage.getItem("chartOverrides"));
      if (
        stored &&
        ["total", "active", "hold", "deleted"].every(
          (k) => Array.isArray(stored[k]) && stored[k].length === 12
        )
      ) {
        return stored;
      }
      return defaultChartOverrides;
    } catch {
      return defaultChartOverrides;
    }
  })();

  // Generalized trend builder for N months (smooth growth ending at 'total')
  const makeTrend = (total, n) => {
    const t = Math.max(0, Number(total) || 0);
    const base = Math.max(0, Math.floor(t * 0.3));
    const vals = Array.from({ length: n }, (_, i) => Math.round(base + (i / (n - 1)) * (t - base)));
    vals[n - 1] = t;
    return vals;
  };

  // Users series (use overrides if present, else fallback to smooth trend)
  const usersTrend = useMemo(
    () => (
      Array.isArray(chartOverrides?.total) && chartOverrides.total.length === 12
        ? chartOverrides.total.map(Number)
        : makeTrend(totals.total, 12)
    ),
    [totals.total, chartOverrides]
  );
  const activeTrend = useMemo(
    () => (
      Array.isArray(chartOverrides?.active) && chartOverrides.active.length === 12
        ? chartOverrides.active.map(Number)
        : makeTrend(totals.active, 12)
    ),
    [totals.active, chartOverrides]
  );
  const holdTrend = useMemo(
    () => (
      Array.isArray(chartOverrides?.hold) && chartOverrides.hold.length === 12
        ? chartOverrides.hold.map(Number)
        : makeTrend(totals.hold, 12)
    ),
    [totals.hold, chartOverrides]
  );
  const deletedTrend = useMemo(
    () => (
      Array.isArray(chartOverrides?.deleted) && chartOverrides.deleted.length === 12
        ? chartOverrides.deleted.map(Number)
        : makeTrend(totals.deleted, 12)
    ),
    [totals.deleted, chartOverrides]
  );

  const userSeries = useMemo(
    () => [
      { label: "Total", values: usersTrend, color: "#6366f1" },
      { label: "Active", values: activeTrend, color: "#1976d2" },
      { label: "On Hold", values: holdTrend, color: "#fb8c00" },
      { label: "Deleted", values: deletedTrend, color: "#e53935" },
    ],
    [usersTrend, activeTrend, holdTrend, deletedTrend]
  );

  // Display totals: use live partner totals when present; otherwise fall back to peak chart values
  const displayTotals = useMemo(() => {
    const hasLive = (totals.total || totals.active || totals.hold || totals.deleted) > 0;
    if (hasLive) return totals;
    const safeMax = (arr) => (Array.isArray(arr) && arr.length ? Math.max(...arr.map((n) => Number(n) || 0)) : 0);
    return {
      total: safeMax(usersTrend),
      active: safeMax(activeTrend),
      hold: safeMax(holdTrend),
      deleted: safeMax(deletedTrend),
    };
  }, [totals, usersTrend, activeTrend, holdTrend, deletedTrend]);

  // Extend revenue to 12 months
  const makeRevenue = (seed, monthsCount = 12) => {
    const base = Math.max(500, Math.round(seed * 5));
    return Array.from({ length: monthsCount }, (_, i) =>
      Math.round(base * (1 + i / (monthsCount - 1)) * (1 + i * 0.1))
    );
  };
  const revenueData = useMemo(() => makeRevenue(totals.total || 100, 12), [totals.total]);

  const niceMax = (n) => {
    if (n <= 0) return 1;
    const pow = Math.pow(10, Math.floor(Math.log10(n)));
    const m = Math.ceil(n / pow) * pow;
    return m;
  };

  const MultiLineChart = ({ labels, series }) => {
    const width = 720;
    const height = 240;
    const m = { top: 20, right: 20, bottom: 30, left: 40 };
    const w = width - m.left - m.right;
    const h = height - m.top - m.bottom;
    const maxY = Math.max(
      1,
      niceMax(
        Math.max(
          ...series.flatMap((s) => (Array.isArray(s.values) ? s.values : [])).map((v) => Number(v) || 0)
        )
      )
    );
    const x = (i) => (i / (labels.length - 1)) * w;
    const y = (v) => h - (v / maxY) * h;
    const yTicks = 4;

    return (
      <div className="chart-content">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="svg">
          <g transform={`translate(${m.left},${m.top})`}>
            {[...Array(yTicks + 1)].map((_, i) => {
              const yy = (i / yTicks) * h;
              const val = Math.round(maxY - (i / yTicks) * maxY);
              return (
                <g key={i}>
                  <line x1={0} y1={yy} x2={w} y2={yy} stroke="#e5e7eb" strokeDasharray="4 4" />
                  <text x={-8} y={yy + 4} textAnchor="end" fontSize={10} fill="#6b7280">{val}</text>
                </g>
              );
            })}

            {series.map((s) => {
              const vals = Array.isArray(s.values) ? s.values.map((v) => Number(v) || 0) : [];
              const points = vals.map((v, i) => `${x(i)},${y(v)}`).join(" ");
              const maxVal = vals.length ? Math.max(...vals) : 0;
              const maxIdx = vals.length ? vals.indexOf(maxVal) : -1;
              return (
                <g key={s.label}>
                  <polyline fill="none" stroke={s.color} strokeWidth={2} points={points} />
                  {vals.map((v, i) => (
                    <g key={`${s.label}-${i}`} transform={`translate(${x(i)},${y(v)})`}>
                      <circle r={i === maxIdx ? 6 : 3.5} fill={s.color} stroke={i === maxIdx ? "#111827" : "none"} strokeWidth={i === maxIdx ? 1.5 : 0} />
                      <title>{`${s.label} - ${labels[i]}\nusers : ${v}${i === maxIdx ? " (peak)" : ""}`}</title>
                    </g>
                  ))}
                </g>
              );
            })}

            {labels.map((l, i) => (
              <text key={l} x={x(i)} y={h + 18} textAnchor="middle" fontSize={11} fill="#6b7280">{l}</text>
            ))}
            <text x={w / 2} y={h + 28} textAnchor="middle" fontSize={11} fill="#6b7280">users</text>
          </g>
        </svg>

        <div className="legend">
          {series.map((s) => {
            const vals = Array.isArray(s.values) ? s.values.map((v) => Number(v) || 0) : [];
            const maxVal = vals.length ? Math.max(...vals) : 0;
            const maxIdx = vals.length ? vals.indexOf(maxVal) : -1;
            const maxMonth = maxIdx >= 0 ? labels[maxIdx] : "-";
            return (
              <div key={s.label} className="legend-item">
                <span className="color-dot" style={{ background: s.color }} />
                <span className="legend-label">{s.label}</span>
                <span className="legend-value">{maxVal}</span>
                <span className="legend-count">({maxMonth})</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const BarChart = ({ labels, values, color = "#86efac" }) => {
    const width = 720;
    const height = 260;
    const m = { top: 10, right: 20, bottom: 30, left: 40 };
    const w = width - m.left - m.right;
    const h = height - m.top - m.bottom;
    const maxY = Math.max(1, niceMax(Math.max(...values)));
    const barW = (w / values.length) * 0.6; // 60% band
    const x = (i) => (i + 0.5) * (w / values.length) - barW / 2;
    const y = (v) => h - (v / maxY) * h;
    const yTicks = 4;
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="svg">
        <g transform={`translate(${m.left},${m.top})`}>
          {[...Array(yTicks + 1)].map((_, i) => {
            const yy = (i / yTicks) * h;
            const val = Math.round(maxY - (i / yTicks) * maxY);
            return (
              <g key={i}>
                <line x1={0} y1={yy} x2={w} y2={yy} stroke="#e5e7eb" strokeDasharray="4 4" />
                <text x={-8} y={yy + 4} textAnchor="end" fontSize={10} fill="#6b7280">{val}</text>
              </g>
            );
          })}
          {values.map((v, i) => (
            <g key={i}>
              <rect x={x(i)} y={y(v)} width={barW} height={h - y(v)} fill={color} opacity={0.8} />
              <title>{`${labels[i]}\nvalue : ${v}`}</title>
            </g>
          ))}
          {labels.map((l, i) => (
            <text key={l} x={(i + 0.5) * (w / values.length)} y={h + 18} textAnchor="middle" fontSize={11} fill="#6b7280">{l}</text>
          ))}
        </g>
      </svg>
    );
  };

  const cardVariants = {
    total: { background: "#e8f5e9", label: "Total Users", value: displayTotals.total, hoverKey: "total" },
    active: { background: "#e3f2fd", label: "Active", value: displayTotals.active, hoverKey: "active" },
    hold: { background: "#fff3e0", label: "On Hold", value: displayTotals.hold, hoverKey: "hold" },
    deleted: { background: "#ffebee", label: "Deleted", value: displayTotals.deleted, hoverKey: "deleted" },
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading-spinner">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="header-row">
        <h2 className="title">Dashboard</h2>
        <div className="partner-badge">
          <div className="badge-item"><strong>Partner ID:</strong> {partnerId || "N/A"}</div>
          <div className="badge-item"><strong>Commission (%):</strong> {commission !== "" ? commission : "N/A"}</div>
        </div>
      </div>

      {/* Metrics */}
      <div className="cards-row">
        {Object.entries(cardVariants).map(([key, variant]) => (
          <div
            key={key}
            className={`card ${hoveredCard === variant.hoverKey ? "card-hover" : ""}`}
            style={{ backgroundColor: variant.background }}
            onMouseEnter={() => setHoveredCard(variant.hoverKey)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div className="card-label">{variant.label}</div>
            <div className="card-value">{variant.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-spacing">
        <div className="chart-panel">
          <div className="chart-title">User Growth</div>
          <MultiLineChart labels={months} series={userSeries} />
        </div>
        <div className="chart-gap" />
        <div className="chart-panel">
          <div className="chart-title">Revenue & Commission</div>
          <BarChart labels={months} values={revenueData} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;