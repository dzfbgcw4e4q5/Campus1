
import React, { useMemo, useState } from "react";
import "../styles/PaymentHistory.css";

// Sample users (aligned with Users.js for consistency)
const baseUsers = [
  { id: "P-1001", name: "Alice Johnson", email: "alice@example.com", college: "Stanford University", course: "Computer Science" },
  { id: "P-1002", name: "Bob Smith", email: "bob@example.com", college: "Massachusetts Institute of Technology", course: "Data Science" },
  { id: "P-1003", name: "Carol Lee", email: "carol@example.com", college: "Harvard University", course: "Business Administration" },
  { id: "P-1004", name: "David Kim", email: "david@example.com", college: "University of California, Berkeley", course: "Electrical Engineering" },
];

// Create some payment history based on the users
const initialPayments = [
  { id: "PAY-2001", userId: "P-1001", amount: 1299.0, method: "Card", status: "Completed", date: "2024-07-04T10:32:00Z" },
  { id: "PAY-2002", userId: "P-1002", amount: 999.5, method: "UPI", status: "Completed", date: "2024-07-15T14:05:00Z" },
  { id: "PAY-2003", userId: "P-1003", amount: 1499.99, method: "Bank Transfer", status: "Pending", date: "2024-08-02T08:12:00Z" },
  { id: "PAY-2004", userId: "P-1004", amount: 899.0, method: "Card", status: "Failed", date: "2024-08-10T18:44:00Z" },
  { id: "PAY-2005", userId: "P-1002", amount: 499.0, method: "Card", status: "Completed", date: "2024-09-01T12:22:00Z" },
  { id: "PAY-2006", userId: "P-1001", amount: 299.0, method: "UPI", status: "Completed", date: "2024-09-12T09:15:00Z" },
  { id: "PAY-2007", userId: "P-1003", amount: 750.0, method: "Card", status: "Completed", date: "2024-10-03T16:02:00Z" },
  { id: "PAY-2008", userId: "P-1004", amount: 1100.0, method: "UPI", status: "Pending", date: "2024-10-22T11:37:00Z" },
  { id: "PAY-2009", userId: "P-1002", amount: 129.99, method: "Card", status: "Failed", date: "2024-11-05T07:50:00Z" },
  { id: "PAY-2010", userId: "P-1001", amount: 649.0, method: "Bank Transfer", status: "Completed", date: "2024-11-21T20:10:00Z" },
];

const enrichPayments = (payments) => {
  const byId = Object.fromEntries(baseUsers.map((u) => [u.id, u]));
  return payments.map((p) => ({
    ...p,
    user: byId[p.userId] || {},
  }));
};

const money = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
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

  const payments = useMemo(() => enrichPayments(initialPayments), []);

  const methods = useMemo(() => {
    const m = new Set(payments.map((p) => p.method));
    return ["All", ...Array.from(m)];
  }, [payments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      const monthName = monthFmt.format(new Date(p.date));
      const matchesQuery = !q
        ? true
        : [
            p.id,
            p.userId,
            p.user?.name,
            p.user?.college,
            p.method,
            p.status,
            p.amount,
            monthName,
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
        acc.totalCount += 1;
        acc.totalAmount += p.amount;
        if (p.status === "Completed") {
          acc.completedCount += 1;
          acc.completedAmount += p.amount;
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
          placeholder="Search by Payment ID, User, Method, Status, Amount, Month..."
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
        <table className="payments-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Account Name</th>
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
                <td className="no-data" colSpan={7}>No payments found</td>
              </tr>
            ) : (
              filtered.map((p) => {
                const monthName = monthFmt.format(new Date(p.date));
                return (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{"CYE TECHNOLOGY"}</td>
                    <td>{monthName}</td>
                    <td>{p.method}</td>
                    <td className="amount-cell">{money.format(p.amount)}</td>
                    <td>
                      <span className={`status-badge ${p.status.toLowerCase()}`}>{p.status}</span>
                    </td>
                    <td>{dateFmt.format(new Date(p.date))}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer action (optional) */}
      <div className="payments-footer">
        <button
          className="export-btn"
          onClick={() => {
            // Simple CSV export of filtered rows matching visible columns
            const headers = [
              "Payment ID",
              "User",
              "Month",
              "Method",
              "Amount",
              "Status",
              "Date",
            ];
            const rows = filtered.map((p) => [
              p.id,
              "CYE",
              monthFmt.format(new Date(p.date)),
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
