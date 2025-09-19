import React, { useMemo, useState, useEffect } from "react";
import "../styles/PaymentHistory.css";
import { BASE_URL } from "../../config";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const dateFmt = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

// Month formatter for table + search
const monthFmt = new Intl.DateTimeFormat(undefined, { month: "long" });

const statusOptions = ["All", "Completed", "Pending", "Failed"];

const PaymentHistory = () => {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to get auth token
  const getAuthToken = () => {
    return localStorage.getItem('partnerToken');
  };

  // Fetch payments from backend
  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = getAuthToken();
        const response = await fetch(`${BASE_URL}/api/partners/payments`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success) {
          // Transform backend data to match the component's expected structure
          const transformedPayments = data.payments.map(payment => ({
            id: payment.transaction_id,
            userId: payment.partner_referral_id || "N/A",
            paid_amount: payment.paid_amount, // <-- use paid_amount here
            method: payment.method,
            status: payment.status,
            date: payment.date,
            accountName: payment.account_name || "CYE TECHNOLOGY",
            partnerName: payment.partner_name || "N/A",
            partnerEmail: payment.partner_email || "N/A",
            month: payment.month || monthFmt.format(new Date(payment.date))
          }));
          setPayments(transformedPayments);
        } else {
          setError(data.message || 'Failed to fetch payments');
        }
      } catch (err) {
        setError('An error occurred while fetching payments');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const methods = useMemo(() => {
    const m = new Set(payments.map((p) => p.method));
    return ["All", ...Array.from(m)];
  }, [payments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesQuery = !q
        ? true
        : [
            p.id,
            p.accountName,
            p.partnerName,
            p.partnerEmail,
            p.method,
            p.status,
            p.paid_amount, // <-- use paid_amount for search
            p.month,
          ]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q));

      const matchesStatus = statusFilter === "All" || p.status === statusFilter;
      const matchesMethod = methodFilter === "All" || p.method === methodFilter;
      return matchesQuery && matchesStatus && matchesMethod;
    });
  }, [payments, query, statusFilter, methodFilter]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, p) => {
        const amt = Number(p.paid_amount) || 0; // <-- use paid_amount for all calculations
        acc.totalCount += 1;
        acc.totalAmount += amt;
        if (p.status === "Completed") {
          acc.completedCount += 1;
          acc.completedAmount += amt;
        }
        if (p.status === "Pending") acc.pendingCount += 1;
        if (p.status === "Failed") acc.failedCount += 1;
        return acc;
      },
      { totalCount: 0, totalAmount: 0, completedCount: 0, completedAmount: 0, pendingCount: 0, failedCount: 0 }
    );
  }, [filtered]);

  return (
    <div className="payments-container">
      {/* Header */}
      <div className="payments-header">
        <div className="payments-title">
          <span className="payments-icon" aria-hidden>💳</span>
          <div>
            <div className="payments-title__main">PAYMENT HISTORY</div>
            <div className="payments-title__sub">Recent transactions from your users</div>
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search by Payment ID, Account Name, Partner, Method, Status, Amount, Month..."
          className="payments-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {/* Filters */}
        <div className="payments-filters">
          <div className="filter-group">
            <label>Status</label>
            <div className="chips">
              {statusOptions.map((s) => (
                <button
                  key={s}
                  className={`chip ${statusFilter === s ? "active" : ""}`}
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label>Method</label>
            <select
              className="select"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            >
              {methods.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats">
        <div className="card">
          <div className="card__label">Total Transactions</div>
          <div className="card__value">{summary.totalCount}</div>
        </div>
        <div className="card">
          <div className="card__label">Total Amount</div>
          <div className="card__value">{money.format(summary.totalAmount)}</div>
        </div>
        <div className="card">
          <div className="card__label">Pending</div>
          <div className="card__value">{summary.pendingCount}</div>
        </div>
      </div>

      {/* Table */}
      <div className="payments-table__wrap">
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading payment history...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p>{error}</p>
            <button 
              className="retry-btn"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : (
          <table className="payments-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Account Name</th>
                <th>Partner</th>
                <th>Month</th>
                <th>Method</th>
                <th className="amount-head">Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="no-data" colSpan={8}>No payments found</td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.accountName}</td>
                    <td>
                      <div className="partner-info">
                        <div className="partner-name">{p.partnerName}</div>
                        <div className="partner-email">{p.partnerEmail}</div>
                      </div>
                    </td>
                    <td>{p.month}</td>
                    <td>{p.method}</td>
                    <td className="amount-cell">{money.format(p.paid_amount)}</td>
                    <td>
                      <span className={`status-badge ${p.status.toLowerCase()}`}>{p.status}</span>
                    </td>
                    <td>{dateFmt.format(new Date(p.date))}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer action (optional) */}
      <div className="payments-footer">
        <button
          className="export-btn"
          onClick={() => {
            // Simple CSV export of filtered rows matching visible columns
            const headers = [
              "Payment ID",
              "Account Name",
              "Partner Name",
              "Partner Email",
              "Month",
              "Method",
              "Amount",
              "Status",
              "Date",
            ];
            const rows = filtered.map((p) => [
              p.id,
              p.accountName,
              p.partnerName,
              p.partnerEmail,
              p.month,
              p.method,
              p.amount,
              p.status,
              new Date(p.date).toISOString(),
            ]);
            const csv = [headers, ...rows]
              .map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
              .join("\n");
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "payment-history.csv";
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          ⬇️ Export CSV
        </button>
      </div>
    </div>
  );
};

export default PaymentHistory;