import React, { useEffect, useMemo, useState } from "react";
import "../styles/Dashboard.css";
import { BASE_URL } from '../../config';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({ partnerId: "", commission: 0 });
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('partnerToken');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const [dashboardRes, studentsRes, paymentsRes] = await Promise.all([
          fetch(`${BASE_URL}/api/partners/dashboard`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${BASE_URL}/api/partners/students`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${BASE_URL}/api/partners/payments`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);

        const dashboardJson = await dashboardRes.json();
        const studentsJson = await studentsRes.json();
        const paymentsJson = await paymentsRes.json();

        if (!dashboardRes.ok || !dashboardJson.success) {
          throw new Error(dashboardJson.message || 'Failed to fetch dashboard data');
        }

        if (!studentsRes.ok || !studentsJson.success) {
          throw new Error(studentsJson.message || 'Failed to fetch students');
        }

        if (!paymentsRes.ok || !paymentsJson.success) {
          throw new Error(paymentsJson.message || 'Failed to fetch payments');
        }

        setDashboardData(dashboardJson.dashboard);
        setStudents(studentsJson.students || []);
        setPayments(paymentsJson.payments || []);
      } catch (err) {
        console.error(err);
        setError(err.message || 'An error occurred while fetching data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const partnerId = dashboardData.partnerId || "";
  const commission = dashboardData.commission || 0;
  const now = new Date();
  const monthDates = [];
  let curYear = now.getFullYear();
  let curMonth = now.getMonth();
  curMonth -= 11;
  if (curMonth < 0) {
    curYear -= 1;
    curMonth += 12;
  }
  for (let i = 0; i < 12; i++) {
    const monthStart = new Date(curYear, curMonth, 1);
    const monthEnd = new Date(curYear, curMonth + 1, 0);
    const label = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(monthStart);
    monthDates.push({ start: monthStart, end: monthEnd, label });
    curMonth++;
    if (curMonth > 11) {
      curMonth = 0;
      curYear++;
    }
  }
  const months = monthDates.map(m => m.label);

  // Compute trends from student data
  const studentData = students
    .map(s => ({
      date: new Date(s.date_joined),
      amount: Number(s.amount) || 0
    }))
    .filter(s => !isNaN(s.date.getTime()));
  studentData.sort((a, b) => a.date - b.date);

  const usersTrend = [];
  const revenuePerMonth = [];
  const commissionPerMonth = [];
  let idx = 0;
  let initialCum = 0;

  // Skip and count students before the first month
  while (idx < studentData.length && studentData[idx].date < monthDates[0].start) {
    initialCum++;
    idx++;
  }

  let monthCum = initialCum;
  for (let m of monthDates) {
    let monthRev = 0;
    while (idx < studentData.length && studentData[idx].date <= m.end) {
      if (studentData[idx].date >= m.start) {
        monthRev += studentData[idx].amount;
      }
      monthCum++;
      idx++;
    }
    usersTrend.push(monthCum);
    revenuePerMonth.push(monthRev);
    commissionPerMonth.push(Number((monthRev * (commission / 100)).toFixed(2)));
  }

  const userSeries = useMemo(() => [
    { label: "Total", values: usersTrend, color: "#6366f1" }
  ], [usersTrend]);

  // Helper: get month number from month name (1-based)
  const getMonthNumber = (monthName) => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    let idx = months.findIndex(
      (m) =>
        m.toLowerCase().startsWith(monthName.toLowerCase().slice(0, 3))
    );
    return idx + 1;
  };

  // For each month, calculate:
  const paidPerMonth = [];
  const balancePerMonth = [];
  const totalCommissionPerMonth = [];

  for (let i = 0; i < 12; i++) {
    const m = monthDates[i];
    let monthCommission = 0;
    students.forEach(s => {
      const d = new Date(s.date_joined);
      if (d >= m.start && d <= m.end) {
        monthCommission += (Number(s.amount) || 0) * (commission / 100);
      }
    });
    monthCommission = Number(monthCommission.toFixed(2));
    totalCommissionPerMonth.push(monthCommission);

    let paidAmount = 0;
    let paidCommission = 0;
    payments.forEach(p => {
      if (
        p.month &&
        p.status === "Completed" &&
        (
          getMonthNumber(p.month) === (m.start.getMonth() + 1) ||
          p.month.toLowerCase().startsWith(m.label.toLowerCase())
        )
      ) {
        const amt = Number(p.paid_amount) || 0;
        const commPaid = (p.commission_paid !== undefined && p.commission_paid !== null)
          ? (Number(p.commission_paid) || 0)
          : amt * (Number(commission || 0) / 100);
        paidAmount += amt;
        paidCommission += commPaid;
      }
    });
    paidAmount = Number(paidAmount.toFixed(2));
    paidCommission = Number(paidCommission.toFixed(2));
    // store revenue paid in the chart; compute balance as total commission minus total paid (optionally use paidCommission if you prefer commission-paid)
    paidPerMonth.push(paidAmount);
    balancePerMonth.push(Number((monthCommission - paidAmount).toFixed(2)));
  }

  const revenueSeries = [
    { label: "Revenue", values: revenuePerMonth, color: "#86efac" },
    { label: "Total Commission", values: totalCommissionPerMonth, color: "#6366f1" },
    { label: "Paid Amount", values: paidPerMonth, color: "#22c55e" },
    { label: "Balance Amount", values: balancePerMonth, color: "#f59e42" }
  ];

  const totals = { total: students.length };
  const displayTotals = totals;
  const niceStepForTicks = (maxValue, tickCount = 5, forceStep = null) => {
    if (!isFinite(maxValue) || maxValue <= 0) {
      const s = (forceStep && forceStep > 0) ? forceStep : 1;
      const top = s;
      const ticks = [];
      for (let v = 0; v <= top; v += s) ticks.push(v);
      return { step: s, top, ticks };
    }
    if (forceStep && forceStep > 0) {
      const step = forceStep;
      const top = step * Math.ceil(maxValue / step);
      const ticks = [];
      for (let v = 0; v <= top; v += step) ticks.push(v);
      return { step, top, ticks };
    }
    const raw = maxValue / Math.max(1, tickCount - 1);
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / pow;
    let niceNorm;
    if (norm <= 1.5) niceNorm = 1;
    else if (norm <= 3) niceNorm = 2;
    else if (norm <= 7) niceNorm = 5;
    else niceNorm = 10;
    const step = niceNorm * pow;
    const top = step * Math.ceil(maxValue / step);
    const ticks = [];
    for (let v = 0; v <= top; v += step) ticks.push(v);
    return { step, top, ticks };
  };

  const MultiLineChart = ({ labels, series }) => {
    const width = 720;
    const height = 240;
    // give more left space so Y-axis labels are never clipped
    const m = { top: 20, right: 20, bottom: 30, left: 64 };
    const w = width - m.left - m.right;
    const h = height - m.top - m.bottom;

    const allVals = series.flatMap((s) => (Array.isArray(s.values) ? s.values.map(v => Number(v) || 0) : []));
    const maxData = allVals.length ? Math.max(...allVals) : 0;
    // force integer step 2 so ticks become 0,2,4,...
    const { step: tickStep, top: topY, ticks: tickValues } = niceStepForTicks(maxData, 5, 2);

    const x = (i) => (labels.length > 1 ? (i / (labels.length - 1)) * w : w / 2);
    const y = (v) => h - (v / Math.max(1, topY)) * h;

    return (
      <div className="chart-content">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="svg">
          <g transform={`translate(${m.left},${m.top})`}>
 {tickValues.map((val, i) => {
   const yy = y(val);
   return (
     <g key={i}>
      
      <line x1={0} y1={yy} x2={w} y2={yy} stroke="#e5e7eb" strokeDasharray="4 4" />
      <text x={-12} y={yy + 4} textAnchor="end" fontSize={10} fill="#6b7280">{val.toLocaleString('en-IN')}</text>
    </g>
   );
 })}
            {/* Gradient for area fill */}
            <defs>
              <linearGradient id="userAreaGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#fefce8" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            {series.map((s) => {
              const vals = Array.isArray(s.values) ? s.values.map((v) => Number(v) || 0) : [];
              const points = vals.map((v, i) => ({ x: x(i), y: y(v) }));

              // smooth quadratic line (midpoint control)
              const linePath = points.reduce((acc, p, i, arr) => {
                if (i === 0) return `M ${p.x},${p.y}`;
                const prev = arr[i - 1];
                const cx = (prev.x + p.x) / 2;
                return `${acc} Q ${cx},${prev.y} ${p.x},${p.y}`;
              }, "");

              const firstX = points[0]?.x ?? 0;
              const lastX = points[points.length - 1]?.x ?? 0;
              const areaPath = `${linePath} L ${lastX},${h} L ${firstX},${h} Z`;

              const maxVal = vals.length ? Math.max(...vals) : 0;
              const maxIdx = vals.length ? vals.indexOf(maxVal) : -1;

              return (
                <g key={s.label}>
                  {/* Curved area (uses gradient) */}
                  <path d={areaPath} fill="url(#userAreaGrad)" />

                  {/* Smooth curved line */}
                  <path d={linePath} fill="none" stroke="#ef4444" strokeWidth={2.5} />

                  {/* Points */}
                  {points.map((p, i) => (
                    <g key={`${s.label}-${i}`} transform={`translate(${p.x},${p.y})`}>
                      <circle
                        r={i === maxIdx ? 6 : 4}
                        fill="#ef4444"
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                      <title>{`${s.label} - ${labels[i]}\nusers : ${vals[i].toLocaleString('en-IN')}${i === maxIdx ? " (peak)" : ""}`}</title>
                    </g>
                  ))}
                </g>
              );
            })}

            {labels.map((l, i) => (
              <text key={l} x={x(i)} y={h + 18} textAnchor="middle" fontSize={14} fill="#6b7280">{l}</text>
            ))}
            <text className="users-label" x={w / 2} y={h + 40} textAnchor="middle" fontSize={20} fontWeight="bold">users</text>
          </g>
        </svg>

        <div className="legend">
          {(() => {
            const s = series[0] || { values: [], color: "#6366f1" };
            const vals = Array.isArray(s.values) ? s.values.map(v => Number(v) || 0) : [];
            const lastVal = vals.length > 0 ? vals[vals.length - 1] : 0;
            const lastMonth = labels.length ? labels[labels.length - 1] : "-";
            return (
              <div className="user-growth-summary" key="total-users">
                <span className="dot" style={{ background: s.color }} />
                <span className="summary-text">
                  Total users – <strong>{lastVal.toLocaleString('en-IN')}</strong> <span className="month">({lastMonth})</span>
                </span>
              </div>
            );
          })()}
        </div>
      </div>
    );
  };

  const MultiBarChart = ({ labels, series }) => {
    const width = 720;
    const height = 260;
    // align left margin with line chart so Y labels don't get clipped
    const marg = { top: 10, right: 20, bottom: 30, left: 64 };
    const w = width - marg.left - marg.right;
    const h = height - marg.top - marg.bottom;

    const allVals = series.flatMap(s => (Array.isArray(s.values) ? s.values.map(v => Number(v) || 0) : []));
    const maxData = allVals.length ? Math.max(...allVals) : 0;
    const { step: tickStepBar, top: topY, ticks: tickValues } = niceStepForTicks(maxData, 5);

    const groupWidth = w / labels.length;
    const barWidth = (groupWidth / Math.max(1, series.length)) * 0.65;
    const xGroup = (i) => i * groupWidth;
    const xBar = (j) => (groupWidth / Math.max(1, series.length)) * j + (groupWidth / Math.max(1, series.length) - barWidth) / 2;
    const y = (v) => h - (v / topY) * h;

    return (
      <div className="chart-content">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="svg">
          <g transform={`translate(${marg.left},${marg.top})`}>
            {tickValues.map((val, i) => {
              const yy = y(val);
              return (
                <g key={i}>
                  <line x1={0} y1={yy} x2={w} y2={yy} stroke="#e5e7eb" strokeDasharray="4 4" />
                  <text x={-12} y={yy + 4} textAnchor="end" fontSize={10} fill="#6b7280">{val.toLocaleString('en-IN')}</text>
                </g>
              );
            })}

            {labels.map((l, i) => (
              <g key={i} transform={`translate(${xGroup(i)},0)`}>
                {series.map((s, j) => {
                  const v = Number(s.values[i]) || 0;
                  return (
                    <g key={j}>
                      <rect
                        x={xBar(j)}
                        y={y(v)}
                        width={barWidth}
                        height={h - y(v)}
                        fill={s.color}
                        rx={4}
                        ry={4}
                      />
                       <title>{`${s.label} - ${l}\n₹${v.toLocaleString('en-IN')}`}</title>
                     </g>
                  );
                })}
              </g>
            ))}

            {labels.map((l, i) => (
              <text key={l} x={xGroup(i) + groupWidth / 2} y={h + 18} textAnchor="middle" fontSize={11} fill="#6b7280">{l}</text>
            ))}
          </g>
        </svg>

        <div className="legend">
          {series.map((s) => {
            const vals = s.values.map(v => Number(v) || 0);
            const total = vals.reduce((a, b) => a + b, 0);

            return (
              <div key={s.label} className="legend-item">
                {/* Label row: bullet + label */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="color-dot" style={{ background: s.color }} />
                  <span className="legend-label">{s.label}</span>
                </div>
<span className="legend-value">
  ₹{total.toLocaleString('en-IN')}
</span>

              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const totalUsers = usersTrend.length > 0 ? usersTrend[usersTrend.length - 1] : 0;
  
  const cardVariants = {
    total: { background: "#e8f5e9", label: "Total Partner Users", value: totalUsers, hoverKey: "total" },
  };

  if (loading) {
    return <div className="page"><div className="loading-spinner">Loading dashboard...</div></div>;
  }

  if (error) {
    return <div className="page"><div className="error-message">{error}</div></div>;
  }

  const handleGenerateReferralLink = () => {
    if (!partnerId) {
      alert('No partner ID available.');
      return;
    }
    const referralLink = `${window.location.origin}/student-register?referral=${partnerId}`;
    navigator.clipboard.writeText(referralLink)
      .then(() => {
        alert('Referral link copied to clipboard: ' + referralLink);
      })
      .catch((err) => {
        console.error('Failed to copy: ', err);
        alert('Failed to copy link. Please copy manually: ' + referralLink);
      });
  };

  return (
    <div className="page">
      <div className="header-row">
        <h2 className="title">Dashboard</h2>
        <div className="partner-badge">
          <div className="badge-item"><strong>Partner ID:</strong> {partnerId || "N/A"}</div>
          <div className="badge-item">
            <button
              className="badge-item-button"                                                                                                                                                                                                                                                                                                                      
              onClick={handleGenerateReferralLink}
            >
              <strong>Generate Referral Link</strong>
            </button>
          </div>
        </div>
      </div>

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

      <div className="charts-container" style={{ gap: "50px" }}>
        <div className="chart-panel">
          <div className="chart-title">User Growth</div>
          <MultiLineChart labels={months} series={userSeries} />
        </div>
        <div className="chart-panel">
          <div className="chart-title">Revenue & Commission</div>
          <MultiBarChart labels={months} series={revenueSeries} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;