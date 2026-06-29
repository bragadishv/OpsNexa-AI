import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import "./App.css";

const API_BASE_URL = "https://opsnexa-ai-backend.onrender.com";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: "⌂" },
  { path: "/upload", label: "Upload Center", icon: "⇧" },
  { path: "/cases", label: "Case Intelligence", icon: "◈" },
  { path: "/summary", label: "AI Summary", icon: "✦" },
  { path: "/escalation", label: "Escalation Center", icon: "⚑" },
  { path: "/synergy", label: "Synergy Hub", icon: "◎" },
  { path: "/war-room", label: "War Room", icon: "⚠" },
  { path: "/roi", label: "ROI Dashboard", icon: "₹" },
  { path: "/report", label: "Client Report", icon: "▤" },
  { path: "/audit", label: "Audit Log", icon: "▣" },
];

const MESSAGE_TYPES = [
  { key: "manager", label: "Manager Escalation", icon: "👨‍💼" },
  { key: "engineer", label: "Engineer Follow-up", icon: "🛠️" },
  { key: "vendor", label: "Vendor / Parts Team", icon: "📦" },
  { key: "customer", label: "Customer Update", icon: "🤝" },
  { key: "internal", label: "Internal Team Update", icon: "💬" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">
          <img
            src="/opsnexa-logo.svg"
            alt="OpsNexa AI Logo"
            className="opsnexa-logo-img"
          />
        </div>

        <div>
          <h2>OpsNexa AI</h2>
          <p>Operations Command Center</p>
        </div>
      </div>

      <nav className="nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-card">
        <div className="rocket-icon">🚀</div>
        <h3>Pilot Mode</h3>
        <p>AI recommendations now support human approval and audit tracking.</p>
      </div>

      <div className="user-card">
        <div className="user-avatar">AD</div>
        <div>
          <h4>Admin User</h4>
          <p>Operations Admin</p>
        </div>
      </div>

      <div className="developer-credit">
        <p>Developed by</p>
        <h4>Bragadish Venkatramanan</h4>
        <span>AI Generalist • OpsNexa AI</span>
      </div>
    </aside>
  );
}

function DemoControlBar({ uploadedData, resetDemoData }) {
  return (
    <div className="demo-control-bar">
      <div>
        <p className="small-label">Demo Control</p>
        <h3>
          {uploadedData ? "Live demo data active" : "Ready for new client demo"}
        </h3>
      </div>

      <button className="reset-demo-btn" onClick={resetDemoData}>
        Reset Demo Data
      </button>
    </div>
  );
}

function PageTopbar({ uploadedData }) {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="page-topbar">
      <div>
        <h1>Welcome back, Admin! 👋</h1>
        <p>Here’s what’s happening in your operations today.</p>
      </div>

      <div className="topbar-actions">
        <div className="date-pill">📅 {today}</div>
        <NavLink to="/upload">
          <button className="ghost-btn">
            {uploadedData ? "Upload New Report" : "Upload Report"}
          </button>
        </NavLink>
        <button className="notification-btn">🔔</button>
      </div>
    </header>
  );
}

function MetricCard({ icon, label, value, note, type }) {
  return (
    <div className={`metric-card ${type || ""}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <h2>{value}</h2>
        <p>{label}</p>
        <span>{note}</span>
      </div>
    </div>
  );
}

function Dashboard({ uploadedData, auditLogs }) {
  const summary = uploadedData?.dashboardSummary;
  const rows = uploadedData?.analyzedRows || [];
  const todayFocus = uploadedData?.todayFocus || [];
  const safeAuditLogs = auditLogs || [];

  const partPendingCount = rows.filter(
    (row) => row["Delay Reason"] === "Part Pending"
  ).length;

  const criticalRows = rows.filter(
    (row) => row["Risk Level"] === "Critical" || row["SLA Status"] === "Breached"
  );

  const recentAuditItems = safeAuditLogs.slice(0, 4);

  const totalCases = summary?.totalCases || 0;
  const criticalCases = summary?.criticalCases || 0;
  const slaRiskCases = summary?.slaRiskCases || 0;
  const staleCases = summary?.noUpdateCases || 0;

  const healthScore = summary
  ? Math.max(
      35,
      Math.min(
        98,
        Math.round(
          100 -
            ((criticalCases * 0.65 + slaRiskCases * 0.32 + staleCases * 0.18) /
              Math.max(totalCases, 1)) *
              100
        )
      )
    )
  : "--";

  const riskDistribution = useMemo(() => {
    const total = summary?.totalCases || 0;

    return [
      {
        label: "Critical",
        count: summary?.criticalCases || 0,
        className: "critical-dot",
        percentage: total
          ? Math.round(((summary?.criticalCases || 0) / total) * 100)
          : 0,
      },
      {
        label: "High",
        count: summary?.highRiskCases || 0,
        className: "high-dot",
        percentage: total
          ? Math.round(((summary?.highRiskCases || 0) / total) * 100)
          : 0,
      },
      {
        label: "Medium",
        count: summary?.mediumRiskCases || 0,
        className: "medium-dot",
        percentage: total
          ? Math.round(((summary?.mediumRiskCases || 0) / total) * 100)
          : 0,
      },
      {
        label: "Low",
        count: summary?.lowRiskCases || 0,
        className: "low-dot",
        percentage: total
          ? Math.round(((summary?.lowRiskCases || 0) / total) * 100)
          : 0,
      },
    ];
  }, [summary]);

  const topFocusItems =
    todayFocus.length > 0
      ? todayFocus
      : [
          "Upload report to activate SLA-risk intelligence",
          "Generate Gemini AI summary for manager review",
          "Approve escalation messages before client action",
        ];

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="page dashboard-page opsv3-dashboard">
      <section className="opsv3-hero">
        <div className="opsv3-hero-copy">
          <p className="opsv3-eyebrow">
            <span></span>
            {uploadedData ? "Live Command Mode Active" : "Client Demo Command Mode"}
          </p>

          <h1>
            AI Operations
            <br />
            Command Center
          </h1>

          <p className="opsv3-hero-text">
            Detect SLA risk, surface stale cases, generate Gemini AI summaries,
            and keep every escalation human-approved and audit-ready.
          </p>

          <div className="opsv3-hero-actions">
            <NavLink to="/upload">
              <button className="primary-btn">
                ⇧ {uploadedData ? "Upload New Report" : "Upload Report"}
              </button>
            </NavLink>

            <NavLink to={uploadedData ? "/summary" : "/upload"}>
              <button className="secondary-btn">✦ Generate AI Summary</button>
            </NavLink>

            <NavLink to="/report">
              <button className="secondary-btn">▤ Client Report</button>
            </NavLink>
          </div>
        </div>

        <div className="opsv3-command-console">
          <div className="opsv3-console-top">
            <div>
              <p className="small-label">Command Signal</p>
              <h3>{uploadedData ? "Operations Data Online" : "Waiting for Report"}</h3>
            </div>
            <span>{today}</span>
          </div>

          <div className="opsv3-health-ring">
  <div className="opsv3-health-core">
    <small>Ops Health</small>
    <strong>{healthScore}</strong>
    <span>{summary ? "Risk visibility live" : "Upload report"}</span>
  </div>
</div>

<p className="opsv3-console-slogan">
  Predict risk. Prioritize action. Protect SLA.
</p>

          <div className="opsv3-console-grid">
            <div>
              <span>Total Cases</span>
              <strong>{summary ? totalCases : "--"}</strong>
            </div>
            <div>
              <span>Critical</span>
              <strong>{summary ? criticalCases : "--"}</strong>
            </div>
            <div>
              <span>SLA Risk</span>
              <strong>{summary ? slaRiskCases : "--"}</strong>
            </div>
            <div>
              <span>Audit Logs</span>
              <strong>{safeAuditLogs.length}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="opsv3-kpi-grid">
        <div className="opsv3-kpi-card">
          <span className="opsv3-kpi-icon">▣</span>
          <p>Total Cases</p>
          <h2>{summary ? totalCases : "--"}</h2>
          <small>{summary ? "All uploaded cases" : "Upload report"}</small>
        </div>

        <div className="opsv3-kpi-card danger">
          <span className="opsv3-kpi-icon">⚠</span>
          <p>Critical Load</p>
          <h2>{summary ? criticalCases : "--"}</h2>
          <small>{summary ? "Need immediate action" : "Pending analysis"}</small>
        </div>

        <div className="opsv3-kpi-card warning">
          <span className="opsv3-kpi-icon">◷</span>
          <p>SLA Exposure</p>
          <h2>{summary ? slaRiskCases : "--"}</h2>
          <small>{summary ? "At risk today" : "Pending analysis"}</small>
        </div>

        <div className="opsv3-kpi-card success">
          <span className="opsv3-kpi-icon">✓</span>
          <p>Part Pending</p>
          <h2>{summary ? partPendingCount : "--"}</h2>
          <small>{summary ? "Requires escalation" : "Pending analysis"}</small>
        </div>
      </section>

      <section className="opsv3-command-grid">
        <div className="opsv3-panel opsv3-mission-panel">
          <div className="opsv3-panel-header">
            <div>
              <p className="small-label">Today’s Command Queue</p>
              <h3>Priority actions for the operations team</h3>
            </div>
            <span className="opsv3-spark">✦</span>
          </div>

          <div className="opsv3-timeline">
            {topFocusItems.map((item, index) => (
              <div className="opsv3-timeline-item" key={index}>
                <span>{index + 1}</span>
                <div>
                  <strong>{item}</strong>
                  <p>
                    {uploadedData
                      ? "Recommended from current uploaded report intelligence."
                      : "This action activates after report upload."}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="opsv3-panel opsv3-radar-panel">
          <div className="opsv3-panel-header">
            <div>
              <p className="small-label">Risk Radar</p>
              <h3>Live operational threat view</h3>
            </div>
          </div>

          <div className="opsv3-radar">
            <div className="opsv3-radar-core">
              <strong>{summary ? criticalRows.length : "--"}</strong>
              <span>Priority Cases</span>
            </div>
          </div>

          <div className="opsv3-radar-list">
            <div>
              <span>Critical Cases</span>
              <strong>{summary ? criticalCases : "--"}</strong>
            </div>
            <div>
              <span>Stale Updates</span>
              <strong>{summary ? staleCases : "--"}</strong>
            </div>
            <div>
              <span>Part Pending</span>
              <strong>{summary ? partPendingCount : "--"}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="opsv3-intel-grid">
        <div className="opsv3-panel">
          <div className="opsv3-panel-header">
            <div>
              <p className="small-label">Risk Distribution</p>
              <h3>Current report split</h3>
            </div>
          </div>

          <div className="opsv3-risk-stack">
            {riskDistribution.map((item) => (
              <div className="opsv3-risk-row" key={item.label}>
                <div>
                  <span className={`legend-dot ${item.className}`}></span>
                  <strong>{item.label}</strong>
                </div>
                <p>{item.count}</p>
                <small>{summary ? `${item.percentage}%` : "--"}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="opsv3-panel">
          <div className="opsv3-panel-header">
            <div>
              <p className="small-label">Recent Escalations</p>
              <h3>Human-reviewed AI activity</h3>
            </div>
            <NavLink to="/audit" className="view-link">
              View ›
            </NavLink>
          </div>

          <div className="opsv3-activity-list">
            {recentAuditItems.length > 0 ? (
              recentAuditItems.map((log) => (
                <div className="opsv3-activity-item" key={log.id}>
                  <span
                    className={
                      log.status === "Approved"
                        ? "recent-dot green"
                        : "recent-dot red"
                    }
                  ></span>
                  <div>
                    <strong>{log.caseId}</strong>
                    <p>{log.messageType}</p>
                  </div>
                  <small>{log.status}</small>
                </div>
              ))
            ) : (
              <div className="opsv3-empty-mini">
                <strong>No escalations yet</strong>
                <p>Generate and approve AI messages to create audit activity.</p>
              </div>
            )}
          </div>
        </div>

        <div className="opsv3-panel opsv3-ai-panel">
          <div className="opsv3-panel-header">
            <div>
              <p className="small-label">AI Recommendations</p>
              <h3>Next best actions</h3>
            </div>
            <span className="opsv3-spark">✦</span>
          </div>

          <div className="opsv3-ai-list">
            <div>
              <span>01</span>
              <p>
                {summary
                  ? `${criticalCases} critical cases need immediate human review.`
                  : "Upload report to detect critical case insights."}
              </p>
            </div>

            <div>
              <span>02</span>
              <p>
                {summary
                  ? `${slaRiskCases} SLA-risk cases should be reviewed today.`
                  : "SLA intelligence activates after upload."}
              </p>
            </div>

            <div>
              <span>03</span>
              <p>
                {summary
                  ? `${partPendingCount} part-pending cases may need escalation.`
                  : "Escalation generator will activate after upload."}
              </p>
            </div>
          </div>

          <NavLink to={uploadedData ? "/report" : "/upload"}>
            <button className="primary-btn full">
              {uploadedData ? "Create Client Report" : "Upload Report"}
            </button>
          </NavLink>
        </div>
      </section>

      <section className="opsv3-bottom-cta">
        <div>
          <p className="small-label">Pilot-ready Delivery</p>
          <h3>Turn operations data into a client-ready AI command report.</h3>
          <p>
            Use OpsNexa AI for SLA risk visibility, human-approved escalation,
            audit tracking, and ROI-backed client demos.
          </p>
        </div>

        <div className="opsv3-bottom-actions">
          <NavLink to="/roi">
            <button className="secondary-btn">₹ View ROI</button>
          </NavLink>

          <NavLink to="/report">
            <button className="primary-btn">▤ Client Report</button>
          </NavLink>
        </div>
      </section>
    </div>
  );
}

function UploadCenter({ onUploadComplete }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setUploadResult(null);
    setUploadError("");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError("Please select an Excel or CSV file first.");
      return;
    }

    try {
      setLoading(true);
      setUploadError("");
      setUploadResult(null);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API_BASE_URL}/api/upload/preview`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setUploadError(data.message || "Failed to upload file.");
        return;
      }

      setUploadResult(data);
      onUploadComplete(data);
    } catch (error) {
      setUploadError("Failed to connect to upload API.");
    } finally {
      setLoading(false);
    }
  };

  const summary = uploadResult?.dashboardSummary;

  return (
    <PageShell
      eyebrow="Data Intake"
      title="Upload Center"
      description="Upload Excel or CSV reports and convert raw case data into clean operational intelligence."
    >
      <div className="upload-box">
        <div className="upload-icon">⇧</div>
        <h3>Upload Excel / CSV Report</h3>
        <p>
          Supported formats: .xlsx, .xls and .csv. OpsNexa AI will validate
          columns, detect missing fields, and prepare data for SLA risk analysis.
        </p>

        <div className="file-control">
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
          />

          {selectedFile && (
            <div className="selected-file">
              <strong>Selected:</strong> {selectedFile.name}
            </div>
          )}

          <button className="primary-btn" onClick={handleUpload} disabled={loading}>
            {loading ? "Analyzing..." : "Preview & Analyze File"}
          </button>
        </div>
      </div>

      {uploadError && <div className="error-box">{uploadError}</div>}

      {uploadResult && (
        <div className="upload-result">
          <div className="result-header">
            <div>
              <p className="small-label">Upload Preview</p>
              <h3>{uploadResult.fileName}</h3>
            </div>
            <span className="pill">{uploadResult.totalRows} rows analyzed</span>
          </div>

          <div className="result-grid">
            <MiniCard label="Sheet Name" value={uploadResult.sheetName} />
            <MiniCard label="Total Rows" value={uploadResult.totalRows} />
            <MiniCard label="Total Columns" value={uploadResult.columns.length} />
            <MiniCard
              label="Missing Columns"
              value={uploadResult.missingColumns.length}
            />
          </div>

          {uploadResult.missingColumns.length > 0 ? (
            <div className="warning-box">
              <strong>Missing required columns:</strong>{" "}
              {uploadResult.missingColumns.join(", ")}
            </div>
          ) : (
            <div className="success-box">
              ✅ All required columns are available. This file is ready for SLA risk
              analysis.
            </div>
          )}

          {summary && (
            <>
              <div className="section-title">
                <p className="small-label">Live Dashboard Summary</p>
                <h3>Operations Health After Upload</h3>
              </div>

              <div className="result-grid">
                <MiniCard label="Total Cases" value={summary.totalCases} />
                <MiniCard label="Open Cases" value={summary.openCases} />
                <MiniCard
                  label="Critical Cases"
                  value={summary.criticalCases}
                  type="danger-mini"
                />
                <MiniCard
                  label="SLA Risk Cases"
                  value={summary.slaRiskCases}
                  type="warning-mini"
                />
              </div>
            </>
          )}

          {uploadResult.todayFocus && (
            <div className="today-focus-box">
              <p className="small-label">Today’s Focus</p>
              <h3>Recommended focus for operations team</h3>
              <ul>
                {uploadResult.todayFocus.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="section-title">
            <p className="small-label">Risk Analysis Preview</p>
            <h3>First 10 analyzed cases</h3>
          </div>

          <RiskTable rows={uploadResult.analyzedPreview || []} preview />

          <div className="next-action-box">
            <p className="small-label">Next Step</p>
            <h3>Create Client Report</h3>
            <p>
              Your report is analyzed. Move to Client Report Center to create a
              manager-ready summary for business review.
            </p>
            <NavLink to="/report">
              <button className="primary-btn">Create Client Report</button>
            </NavLink>
          </div>
        </div>
      )}
    </PageShell>
  );
}

function Cases({ uploadedData }) {
  const rows = uploadedData?.analyzedRows || [];

  return (
    <PageShell
      eyebrow="Risk Engine"
      title="Case Intelligence"
      description="View risk score, delay reason, SLA status and AI recommended action for every case."
    >
      {!uploadedData ? (
        <EmptyState
          title="No uploaded report yet"
          description="Upload an Excel or CSV operations report to activate live case intelligence."
          buttonText="Upload Report"
          path="/upload"
        />
      ) : (
        <RiskTable rows={rows} />
      )}
    </PageShell>
  );
}

function RiskTable({ rows, preview }) {
  return (
    <div className="table-card preview-table">
      <table>
        <thead>
          <tr>
            <th>Case ID</th>
            <th>Customer</th>
            <th>Region</th>
            {!preview && <th>Owner</th>}
            <th>Status</th>
            <th>Priority</th>
            <th>SLA Status</th>
            <th>Risk Score</th>
            <th>Risk Level</th>
            <th>Delay Reason</th>
            <th>Recommended Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${row["Case ID"]}-${index}`}>
              <td>{row["Case ID"]}</td>
              <td>{row["Customer Name"]}</td>
              <td>{row["Region"]}</td>
              {!preview && <td>{row["Owner"]}</td>}
              <td>{row["Status"]}</td>
              <td>{row["Priority"]}</td>
              <td>{row["SLA Status"]}</td>
              <td>{row["Risk Score"]}</td>
              <td>
                <span className={`risk ${getRiskClass(row["Risk Level"])}`}>
                  {row["Risk Level"]}
                </span>
              </td>
              <td>{row["Delay Reason"]}</td>
              <td>{row["Recommended Action"]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Summary({ uploadedData }) {
  const [aiSummary, setAiSummary] = useState("");
  const [aiError, setAiError] = useState("");
  const [loading, setLoading] = useState(false);
  const summary = uploadedData?.dashboardSummary;

  const generateDailySummary = async () => {
    if (!uploadedData) {
      setAiError("Please upload and analyze a report first.");
      return;
    }

    try {
      setLoading(true);
      setAiError("");
      setAiSummary("");

      const response = await fetch(`${API_BASE_URL}/api/ai/daily-summary`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dashboardSummary: uploadedData.dashboardSummary,
          todayFocus: uploadedData.todayFocus,
          delayReasonSummary: uploadedData.delayReasonSummary,
          analyzedRows: uploadedData.analyzedRows,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setAiError(data.message || "Failed to generate AI summary.");
        return;
      }

      setAiSummary(data.aiSummary);
    } catch (error) {
      setAiError("Failed to connect to AI summary API.");
    } finally {
      setLoading(false);
    }
  };

  const copySummary = async () => {
    if (!aiSummary) return;
    await navigator.clipboard.writeText(aiSummary);
  };

  return (
    <PageShell
      eyebrow="Gemini AI"
      title="AI Summary Center"
      description="Generate daily operations summaries, manager updates and root cause insights from uploaded case data."
    >
      {!uploadedData ? (
        <EmptyState
          title="Upload data before generating AI summary"
          description="AI Summary Center needs analyzed Excel or CSV data. Upload a report first, then return here."
          buttonText="Upload Report"
          path="/upload"
        />
      ) : (
        <>
          <div className="ai-summary-layout">
            <div className="summary-control-card">
              <p className="small-label">Real AI Feature</p>
              <h3>Generate Daily Operations Summary</h3>
              <p>
                Gemini AI will create a client-ready summary using your uploaded
                report, SLA risk score, Today’s Focus, and delay reason analysis.
              </p>

              <div className="summary-mini-grid">
                <MiniNumber label="Total Cases" value={summary.totalCases} />
                <MiniNumber label="Critical" value={summary.criticalCases} />
                <MiniNumber label="SLA Risk" value={summary.slaRiskCases} />
                <MiniNumber label="No Update" value={summary.noUpdateCases} />
              </div>

              <button
                className="primary-btn full"
                onClick={generateDailySummary}
                disabled={loading}
              >
                {loading ? "Generating with Gemini..." : "Generate AI Daily Summary"}
              </button>

              {aiError && <div className="error-box">{aiError}</div>}
            </div>

            <div className="summary-tip-card">
              <p className="small-label">Human Approval Principle</p>
              <h3>AI recommends. Human reviews.</h3>
              <p>
                OpsNexa AI summaries are designed for decision support. The operations
                team should review recommendations before sending escalations or taking
                action.
              </p>
            </div>
          </div>

          {aiSummary && (
            <div className="ai-output-card">
              <div className="result-header">
                <div>
                  <p className="small-label">Gemini AI Output</p>
                  <h3>Manager-ready Daily Summary</h3>
                </div>
                <button className="secondary-btn" onClick={copySummary}>
                  Copy Summary
                </button>
              </div>

              <pre>{aiSummary}</pre>
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}

function Escalation({ uploadedData, onAddAuditLog }) {
  const rows = uploadedData?.analyzedRows || [];

  const priorityRows = rows
    .filter(
      (row) =>
        row["Risk Level"] === "Critical" ||
        row["Risk Level"] === "High" ||
        row["SLA Status"] === "Breached"
    )
    .slice(0, 30);

  const [selectedCase, setSelectedCase] = useState(null);
  const [messageType, setMessageType] = useState("manager");
  const [aiMessage, setAiMessage] = useState("");
  const [aiError, setAiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reviewStatus, setReviewStatus] = useState("");

  const selectedMessageType =
    MESSAGE_TYPES.find((type) => type.key === messageType)?.label ||
    "Manager Escalation";

  const generateEscalation = async () => {
    if (!selectedCase) {
      setAiError("Please select a case first.");
      return;
    }

    try {
      setLoading(true);
      setAiError("");
      setAiMessage("");
      setReviewStatus("");

      const response = await fetch(`${API_BASE_URL}/api/ai/escalation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          caseData: selectedCase,
          messageType,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setAiError(data.message || "Failed to generate escalation message.");
        return;
      }

      setAiMessage(data.aiMessage);
    } catch (error) {
      setAiError("Failed to connect to escalation API.");
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = async () => {
    if (!aiMessage) return;
    await navigator.clipboard.writeText(aiMessage);
  };

  const addReviewLog = (status) => {
    if (!selectedCase || !aiMessage) return;

    const log = {
      id: `AUD-${Date.now()}`,
      caseId: selectedCase["Case ID"],
      customerName: selectedCase["Customer Name"],
      owner: selectedCase["Owner"],
      region: selectedCase["Region"],
      riskLevel: selectedCase["Risk Level"],
      slaStatus: selectedCase["SLA Status"],
      delayReason: selectedCase["Delay Reason"],
      recommendedAction: selectedCase["Recommended Action"],
      messageType: selectedMessageType,
      aiMessage,
      status,
      reviewedBy: "Operations User",
      reviewedAt: new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    onAddAuditLog(log);
    setReviewStatus(status);
  };

  return (
    <PageShell
      eyebrow="Action Automation"
      title="Escalation Center"
      description="Generate professional follow-up messages, then approve or reject them before action."
    >
      {!uploadedData ? (
        <EmptyState
          title="Upload data before generating escalations"
          description="Escalation Center needs analyzed cases. Upload a report first, then select a case for AI message generation."
          buttonText="Upload Report"
          path="/upload"
        />
      ) : (
        <>
          <div className="escalation-layout">
            <div className="case-picker-card">
              <p className="small-label">Select Case</p>
              <h3>Priority cases needing follow-up</h3>
              <p className="muted">
                Choose a high-risk or SLA-breached case to generate a message.
              </p>

              <div className="case-list">
                {priorityRows.map((row, index) => (
                  <button
                    key={`${row["Case ID"]}-${index}`}
                    className={
                      selectedCase?.["Case ID"] === row["Case ID"]
                        ? "case-select-card active-case"
                        : "case-select-card"
                    }
                    onClick={() => {
                      setSelectedCase(row);
                      setAiMessage("");
                      setAiError("");
                      setReviewStatus("");
                    }}
                  >
                    <div>
                      <strong>{row["Case ID"]}</strong>
                      <span>{row["Customer Name"]}</span>
                    </div>

                    <span className={`risk ${getRiskClass(row["Risk Level"])}`}>
                      {row["Risk Level"]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="message-builder-card">
              <p className="small-label">AI Message Builder</p>
              <h3>Choose message type</h3>

              <div className="message-type-grid">
                {MESSAGE_TYPES.map((type) => (
                  <button
                    key={type.key}
                    className={
                      messageType === type.key
                        ? "message-type-btn active-message-type"
                        : "message-type-btn"
                    }
                    onClick={() => {
                      setMessageType(type.key);
                      setAiMessage("");
                      setAiError("");
                      setReviewStatus("");
                    }}
                  >
                    <span>{type.icon}</span>
                    {type.label}
                  </button>
                ))}
              </div>

              {selectedCase ? (
                <div className="selected-case-card">
                  <p className="small-label">Selected Case Details</p>
                  <h3>{selectedCase["Case ID"]}</h3>

                  <div className="case-meta-grid">
                    <MiniInfo label="Customer" value={selectedCase["Customer Name"]} />
                    <MiniInfo label="Owner" value={selectedCase["Owner"]} />
                    <MiniInfo label="SLA Status" value={selectedCase["SLA Status"]} />
                    <MiniInfo
                      label="Delay Reason"
                      value={selectedCase["Delay Reason"]}
                    />
                  </div>

                  <button
                    className="primary-btn full"
                    onClick={generateEscalation}
                    disabled={loading}
                  >
                    {loading ? "Generating with Gemini..." : "Generate AI Message"}
                  </button>
                </div>
              ) : (
                <div className="selected-case-card">
                  <h3>No case selected</h3>
                  <p>Please select a case from the left panel.</p>
                </div>
              )}

              {aiError && <div className="error-box">{aiError}</div>}
            </div>
          </div>

          {aiMessage && (
            <div className="ai-output-card">
              <div className="result-header">
                <div>
                  <p className="small-label">Gemini AI Output</p>
                  <h3>Generated Escalation Message</h3>
                </div>
                <button className="secondary-btn" onClick={copyMessage}>
                  Copy Message
                </button>
              </div>

              <pre>{aiMessage}</pre>

              <div className="approval-panel">
                <div>
                  <p className="small-label">Human Approval</p>
                  <h3>Review AI recommendation before action</h3>
                  <p>
                    Approving or rejecting this message will create an audit trail for
                    client trust and internal governance.
                  </p>
                </div>

                <div className="approval-actions">
                  <button
                    className="approve-btn"
                    onClick={() => addReviewLog("Approved")}
                    disabled={reviewStatus !== ""}
                  >
                    ✅ Approve
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() => addReviewLog("Rejected")}
                    disabled={reviewStatus !== ""}
                  >
                    ❌ Reject
                  </button>
                </div>

                {reviewStatus && (
                  <div
                    className={
                      reviewStatus === "Approved"
                        ? "approval-status approved-status"
                        : "approval-status rejected-status"
                    }
                  >
                    {reviewStatus === "Approved"
                      ? "Approved and added to Audit Log."
                      : "Rejected and added to Audit Log."}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}

function SynergyHub() {
  return (
    <PageShell
      eyebrow="Integration Layer"
      title="Synergy Hub"
      description="Connect Excel, CSV, CRM exports and future APIs into one standard OpsNexa case format."
    >
      <FeatureGrid
        items={[
          "Excel Upload",
          "CSV Upload",
          "Salesforce Roadmap",
          "Zoho CRM Roadmap",
          "Freshdesk Roadmap",
          "Webhook API Coming Soon",
        ]}
      />
    </PageShell>
  );
}

function WarRoom({ uploadedData }) {
  const criticalRows =
    uploadedData?.analyzedRows?.filter(
      (row) =>
        row["Risk Level"] === "Critical" || row["SLA Status"] === "Breached"
    ) || [];

  const summary = uploadedData?.dashboardSummary;

  const [warRoomPlan, setWarRoomPlan] = useState("");
  const [warRoomError, setWarRoomError] = useState("");
  const [loading, setLoading] = useState(false);

  const generateWarRoomPlan = async () => {
    if (!uploadedData) {
      setWarRoomError("Please upload and analyze a report first.");
      return;
    }

    if (criticalRows.length === 0) {
      setWarRoomError("No critical or breached cases found for War Room.");
      return;
    }

    try {
      setLoading(true);
      setWarRoomError("");
      setWarRoomPlan("");

      const response = await fetch(`${API_BASE_URL}/api/ai/war-room-plan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dashboardSummary: uploadedData.dashboardSummary,
          todayFocus: uploadedData.todayFocus,
          delayReasonSummary: uploadedData.delayReasonSummary,
          criticalRows,
          analyzedRows: uploadedData.analyzedRows,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setWarRoomError(data.message || "Failed to generate War Room action plan.");
        return;
      }

      setWarRoomPlan(data.warRoomPlan);
    } catch (error) {
      setWarRoomError("Failed to connect to War Room AI API.");
    } finally {
      setLoading(false);
    }
  };

  const copyWarRoomPlan = async () => {
    if (!warRoomPlan) return;
    await navigator.clipboard.writeText(warRoomPlan);
  };

  return (
    <PageShell
      eyebrow="Critical Operations"
      title="AI War Room"
      description="Generate an AI-powered action plan for critical, breached, and high-risk operational cases."
    >
      {!uploadedData ? (
        <EmptyState
          title="War Room waiting for data"
          description="Upload a report first. OpsNexa AI will detect critical cases and recommend War Room actions."
          buttonText="Upload Report"
          path="/upload"
        />
      ) : (
        <>
          <div className="ai-summary-layout">
            <div className="war-card">
              <p className="small-label">War Room Status</p>
              <h3>🚨 War Room Suggested</h3>
              <p>
                {criticalRows.length} critical or breached cases require immediate
                review. Generate a structured War Room action plan for the operations
                team.
              </p>

              <button
                className="primary-btn full"
                onClick={generateWarRoomPlan}
                disabled={loading}
              >
                {loading
                  ? "Generating War Room Plan..."
                  : "Generate AI War Room Action Plan"}
              </button>

              {warRoomError && <div className="error-box">{warRoomError}</div>}
            </div>

            <div className="summary-tip-card">
              <p className="small-label">War Room Snapshot</p>
              <h3>Critical operations overview</h3>

              <div className="summary-mini-grid">
                <MiniNumber
                  label="Critical"
                  value={summary ? summary.criticalCases : "--"}
                />
                <MiniNumber
                  label="SLA Risk"
                  value={summary ? summary.slaRiskCases : "--"}
                />
                <MiniNumber
                  label="Breached"
                  value={summary ? summary.slaBreached : "--"}
                />
                <MiniNumber
                  label="No Update"
                  value={summary ? summary.noUpdateCases : "--"}
                />
              </div>

              <p>
                War Room Mode helps prioritize serious cases, group delay reasons,
                and create a manager-ready recovery plan.
              </p>
            </div>
          </div>

          <div className="section-title">
            <p className="small-label">War Room Case List</p>
            <h3>Critical and breached cases</h3>
          </div>

          <div className="table-card preview-table">
            <table>
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Customer</th>
                  <th>Region</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>SLA Status</th>
                  <th>Risk Score</th>
                  <th>Risk Level</th>
                  <th>Delay Reason</th>
                  <th>Recommended Action</th>
                </tr>
              </thead>
              <tbody>
                {criticalRows.map((row, index) => (
                  <tr key={`${row["Case ID"]}-${index}`}>
                    <td>{row["Case ID"]}</td>
                    <td>{row["Customer Name"]}</td>
                    <td>{row["Region"]}</td>
                    <td>{row["Owner"]}</td>
                    <td>{row["Status"]}</td>
                    <td>{row["SLA Status"]}</td>
                    <td>{row["Risk Score"]}</td>
                    <td>
                      <span className={`risk ${getRiskClass(row["Risk Level"])}`}>
                        {row["Risk Level"]}
                      </span>
                    </td>
                    <td>{row["Delay Reason"]}</td>
                    <td>{row["Recommended Action"]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {warRoomPlan && (
            <div className="ai-output-card">
              <div className="result-header">
                <div>
                  <p className="small-label">Gemini AI Output</p>
                  <h3>AI War Room Action Plan</h3>
                </div>

                <button className="secondary-btn" onClick={copyWarRoomPlan}>
                  Copy Action Plan
                </button>
              </div>

              <pre>{warRoomPlan}</pre>
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}

function ROIDashboard({ uploadedData, auditLogs }) {
  const roi = calculateROI(uploadedData, auditLogs);

  const copyRoiSummary = async () => {
    await navigator.clipboard.writeText(roi.roiSummary);
  };

  return (
    <PageShell
      eyebrow="Business Value"
      title="ROI / Value Dashboard"
      description="Show clients the estimated time saved, risk visibility improved, and monthly value created by OpsNexa AI."
    >
      {!uploadedData ? (
        <EmptyState
          title="Upload data to calculate ROI"
          description="ROI Dashboard needs analyzed report data. Upload an Excel or CSV report first to calculate estimated value."
          buttonText="Upload Report"
          path="/upload"
        />
      ) : (
        <>
          <section className="roi-hero-grid">
            <div className="roi-main-card">
              <p className="small-label">Estimated Monthly Value</p>
              <h2>{formatINR(roi.estimatedMonthlyValue)}</h2>
              <p>{roi.roiSummary}</p>

              <div className="roi-actions">
                <button className="primary-btn" onClick={copyRoiSummary}>
                  Copy ROI Summary
                </button>
                <NavLink to="/report">
                  <button className="secondary-btn">Create Client Report</button>
                </NavLink>
              </div>
            </div>

            <div className="roi-side-card">
              <p className="small-label">Annualized Value</p>
              <h3>{formatINR(roi.estimatedAnnualValue)}</h3>
              <p>Projected value if the client uses OpsNexa AI consistently.</p>

              <div className="roi-mini-note">
                <strong>Demo assumption:</strong> ₹{roi.estimatedHourlyValue}/hour
                estimated operational value.
              </div>
            </div>
          </section>

          <section className="roi-metric-grid">
            <MetricCard
              icon="◷"
              label="Daily Hours Saved"
              value={`${roi.dailyHoursSaved}h`}
              note="Estimated per working day"
              type="success"
            />
            <MetricCard
              icon="▣"
              label="Monthly Hours Saved"
              value={`${roi.monthlyHoursSaved}h`}
              note="Based on 22 working days"
              type="info"
            />
            <MetricCard
              icon="⚠"
              label="SLA Risks Detected"
              value={roi.slaRiskCases}
              note="Cases needing attention"
              type="warning"
            />
            <MetricCard
              icon="✓"
              label="Approved AI Actions"
              value={roi.approvedActions}
              note="Human-reviewed actions"
              type="success"
            />
          </section>

          <section className="roi-grid">
            <div className="card roi-summary-card">
              <div className="card-header">
                <div>
                  <h3>Client ROI Summary</h3>
                  <p>Copy this for proposal or client pitch</p>
                </div>
              </div>

              <div className="roi-summary-box">{roi.roiSummary}</div>

              <button className="primary-btn full" onClick={copyRoiSummary}>
                Copy Client ROI Summary
              </button>
            </div>

            <div className="card roi-driver-card">
              <div className="card-header">
                <div>
                  <h3>Value Drivers</h3>
                  <p>What created the estimated value</p>
                </div>
              </div>

              <div className="roi-driver-list">
                <RoiDriver
                  title="SLA risk visibility"
                  value={`${roi.slaRiskCases} cases`}
                  description="Cases detected before or during SLA risk."
                />
                <RoiDriver
                  title="Critical case prevention"
                  value={`${roi.criticalRows.length} cases`}
                  description="Critical or breached cases moved into War Room view."
                />
                <RoiDriver
                  title="No-update detection"
                  value={`${roi.noUpdateCases} cases`}
                  description="Cases with stale updates surfaced for follow-up."
                />
                <RoiDriver
                  title="Part-pending escalation"
                  value={`${roi.partPendingCases} cases`}
                  description="Part-related bottlenecks identified for escalation."
                />
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

function ClientReportCenter({ uploadedData, auditLogs }) {
  const [clientReport, setClientReport] = useState("");
  const [copied, setCopied] = useState(false);

  const summary = uploadedData?.dashboardSummary;
  const rows = uploadedData?.analyzedRows || [];
  const todayFocus = uploadedData?.todayFocus || [];
  const delayReasonSummary = uploadedData?.delayReasonSummary || [];
  const roi = calculateROI(uploadedData, auditLogs);

  const criticalRows = rows
    .filter(
      (row) =>
        row["Risk Level"] === "Critical" || row["SLA Status"] === "Breached"
    )
    .slice(0, 10);

  const approved = auditLogs.filter((log) => log.status === "Approved").length;
  const rejected = auditLogs.filter((log) => log.status === "Rejected").length;

  const generateClientReport = () => {
    if (!uploadedData) return;

    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const topDelayReasons =
      delayReasonSummary.length > 0
        ? delayReasonSummary
            .slice(0, 6)
            .map((item, index) => `${index + 1}. ${item.reason}: ${item.count} cases`)
            .join("\n")
        : "No delay reason summary available.";

    const focusText =
      todayFocus.length > 0
        ? todayFocus.map((item, index) => `${index + 1}. ${item}`).join("\n")
        : "No focus actions available.";

    const criticalCaseText =
      criticalRows.length > 0
        ? criticalRows
            .map(
              (row, index) =>
                `${index + 1}. ${row["Case ID"]} | ${row["Customer Name"]} | ${row["Region"]} | ${row["Risk Level"]} | ${row["SLA Status"]} | ${row["Delay Reason"]} | Action: ${row["Recommended Action"]}`
            )
            .join("\n")
        : "No critical or breached cases detected.";

    const auditText =
      auditLogs.length > 0
        ? auditLogs
            .slice(0, 5)
            .map(
              (log, index) =>
                `${index + 1}. ${log.caseId} | ${log.messageType} | ${log.status} | Reviewed At: ${log.reviewedAt}`
            )
            .join("\n")
        : "No AI approval or rejection records available yet.";

    const report = `OPSNEXA AI - CLIENT OPERATIONS REPORT
Date: ${today}

1. EXECUTIVE SUMMARY
OpsNexa AI analyzed ${summary.totalCases} cases from the uploaded operations report.
The system detected ${summary.slaRiskCases} SLA-risk cases, ${summary.criticalCases} critical cases, and ${summary.noUpdateCases} cases with no recent update.
This report highlights key operational risks, recommended actions, and estimated business value.

2. OPERATIONS HEALTH SNAPSHOT
Total Cases: ${summary.totalCases}
Open Cases: ${summary.openCases}
Closed Cases: ${summary.closedCases}
Critical Cases: ${summary.criticalCases}
High Risk Cases: ${summary.highRiskCases}
SLA Breached Cases: ${summary.slaBreached}
SLA Risk Cases: ${summary.slaRiskCases}
No Update Cases: ${summary.noUpdateCases}

3. TODAY'S FOCUS
${focusText}

4. TOP DELAY REASONS
${topDelayReasons}

5. CRITICAL / BREACHED CASE SUMMARY
${criticalCaseText}

6. ROI / VALUE SUMMARY
${roi.roiSummary}

Estimated Daily Hours Saved: ${roi.dailyHoursSaved} hours
Estimated Monthly Hours Saved: ${roi.monthlyHoursSaved} hours
Estimated Monthly Value: ${formatINR(roi.estimatedMonthlyValue)}
Estimated Annual Value: ${formatINR(roi.estimatedAnnualValue)}

7. AI APPROVAL / AUDIT SUMMARY
Total AI Messages Reviewed: ${auditLogs.length}
Approved AI Actions: ${approved}
Rejected AI Actions: ${rejected}

Recent Reviewed AI Actions:
${auditText}

8. HUMAN REVIEW NOTE
OpsNexa AI recommendations are generated for decision support.
The operations manager or authorized team member should review all AI-generated summaries, escalations, and action plans before execution.

9. PILOT RECOMMENDATION
Recommended next step: Run a 30-day pilot using real client operations data.
Success metrics should include SLA-risk reduction, manual follow-up time saved, escalation visibility, approval tracking, and monthly operational value created.`;

    setClientReport(report);
    setCopied(false);
  };

  const copyClientReport = async () => {
    if (!clientReport) return;
    await navigator.clipboard.writeText(clientReport);
    setCopied(true);
  };

  const exportClientReportPDF = () => {
    if (!clientReport) {
      alert("Please generate the client report first.");
      return;
    }

    window.print();
  };

  return (
    <PageShell
      eyebrow="Client Delivery"
      title="Client Report Center"
      description="Create a manager-ready operations report from uploaded data, SLA risk analysis, ROI insights, and approval history."
    >
      {!uploadedData ? (
        <EmptyState
          title="Upload data to create a client report"
          description="Client Report Center needs analyzed report data. Upload an Excel or CSV report first."
          buttonText="Upload Report"
          path="/upload"
        />
      ) : (
        <>
          <div className="ai-summary-layout">
            <div className="summary-control-card">
              <p className="small-label">Report Generator</p>
              <h3>Generate Client Operations Report</h3>
              <p>
                Create a copyable report with executive summary, SLA risk view,
                critical case summary, ROI estimate, and human approval note.
              </p>

              <div className="summary-mini-grid">
                <MiniNumber label="Total Cases" value={summary.totalCases} />
                <MiniNumber label="Critical" value={summary.criticalCases} />
                <MiniNumber label="SLA Risk" value={summary.slaRiskCases} />
                <MiniNumber label="Value" value={formatINR(roi.estimatedMonthlyValue)} />
              </div>

              <button className="primary-btn full" onClick={generateClientReport}>
                Generate Client Report
              </button>
            </div>

            <div className="summary-tip-card">
              <p className="small-label">Client Pitch Value</p>
              <h3>Why this report matters</h3>
              <p>
                This report helps you show that OpsNexa AI does not only analyze
                cases. It converts operations data into decision-ready business
                output for managers and clients.
              </p>
            </div>
          </div>

          {clientReport && (
            <div className="ai-output-card">
              <div className="result-header">
                <div>
                  <p className="small-label">Client-ready Output</p>
                  <h3>OpsNexa AI Client Operations Report</h3>
                </div>

                <div className="report-action-buttons no-print">
                  <button className="secondary-btn" onClick={copyClientReport}>
                    {copied ? "Copied ✅" : "Copy Full Report"}
                  </button>

                  <button className="primary-btn" onClick={exportClientReportPDF}>
                    Export as PDF
                  </button>
                </div>
              </div>

              <pre>{clientReport}</pre>
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}

function AuditLog({ auditLogs }) {
  const approved = auditLogs.filter((log) => log.status === "Approved").length;
  const rejected = auditLogs.filter((log) => log.status === "Rejected").length;

  return (
    <PageShell
      eyebrow="Trust Layer"
      title="Audit Log"
      description="Track every AI recommendation, human approval, rejection and final action."
    >
      {auditLogs.length === 0 ? (
        <EmptyState
          title="No audit records yet"
          description="Generate an AI escalation message and approve or reject it to create the first audit record."
          buttonText="Go to Escalation Center"
          path="/escalation"
        />
      ) : (
        <>
          <div className="audit-summary-grid">
            <MiniCard label="Total Reviewed" value={auditLogs.length} />
            <MiniCard label="Approved" value={approved} />
            <MiniCard label="Rejected" value={rejected} />
          </div>

          <div className="audit-timeline">
            {auditLogs.map((log) => (
              <div className="audit-record" key={log.id}>
                <div className="audit-record-header">
                  <div>
                    <p className="small-label">{log.id}</p>
                    <h3>
                      {log.caseId} • {log.messageType}
                    </h3>
                  </div>

                  <span
                    className={
                      log.status === "Approved"
                        ? "audit-status approved-status"
                        : "audit-status rejected-status"
                    }
                  >
                    {log.status}
                  </span>
                </div>

                <div className="audit-meta-grid">
                  <MiniInfo label="Customer" value={log.customerName} />
                  <MiniInfo label="Owner" value={log.owner} />
                  <MiniInfo label="Risk" value={log.riskLevel} />
                  <MiniInfo label="Reviewed At" value={log.reviewedAt} />
                </div>

                <p className="audit-note">
                  <strong>Delay Reason:</strong> {log.delayReason}
                </p>
                <p className="audit-note">
                  <strong>Recommended Action:</strong> {log.recommendedAction}
                </p>

                <details className="audit-details">
                  <summary>View AI Generated Message</summary>
                  <pre>{log.aiMessage}</pre>
                </details>
              </div>
            ))}
          </div>
        </>
      )}
    </PageShell>
  );
}

function RoiDriver({ title, value, description }) {
  return (
    <div className="roi-driver-item">
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
      <strong>{value}</strong>
    </div>
  );
}

function MiniCard({ label, value, type }) {
  return (
    <div className={`mini-card ${type || ""}`}>
      <p>{label}</p>
      <h4>{value}</h4>
    </div>
  );
}

function MiniNumber({ label, value }) {
  return (
    <div>
      <span>{value}</span>
      <p>{label}</p>
    </div>
  );
}

function MiniInfo({ label, value }) {
  return (
    <div>
      <p>{label}</p>
      <strong>{value || "-"}</strong>
    </div>
  );
}

function EmptyState({ title, description, buttonText, path }) {
  return (
    <div className="empty-state">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
        <NavLink to={path}>
          <button className="primary-btn">{buttonText}</button>
        </NavLink>
      </div>
    </div>
  );
}

function PageShell({ eyebrow, title, description, children }) {
  return (
    <div className="page">
      <div className="simple-header">
        <p className="page-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {children}
    </div>
  );
}

function FeatureGrid({ items }) {
  return (
    <div className="feature-grid">
      {items.map((item) => (
        <div className="feature-card" key={item}>
          <span>✦</span>
          <h3>{item}</h3>
          <p>Premium client-ready module planned for OpsNexa AI.</p>
        </div>
      ))}
    </div>
  );
}

function getRiskClass(level) {
  const value = String(level || "").toLowerCase();

  if (value === "critical") return "critical";
  if (value === "high") return "high";
  if (value === "medium") return "medium";
  return "low";
}

function formatINR(value) {
  const safeValue = Number(value) || 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(safeValue);
}

function calculateROI(uploadedData, auditLogs) {
  const summary = uploadedData?.dashboardSummary;
  const rows = uploadedData?.analyzedRows || [];

  const approvedActions = auditLogs.filter((log) => log.status === "Approved").length;
  const aiMessagesGenerated = auditLogs.length;

  const partPendingCases = rows.filter(
    (row) => row["Delay Reason"] === "Part Pending"
  ).length;

  const criticalRows = rows.filter(
    (row) => row["Risk Level"] === "Critical" || row["SLA Status"] === "Breached"
  );

  const totalCases = summary?.totalCases || 0;
  const slaRiskCases = summary?.slaRiskCases || 0;
  const noUpdateCases = summary?.noUpdateCases || 0;
  const criticalCases = summary?.criticalCases || 0;

  const analysisHoursSaved = totalCases * 0.08;
  const slaFollowupHoursSaved = slaRiskCases * 0.12;
  const communicationHoursSaved = aiMessagesGenerated * 0.2;
  const auditHoursSaved = approvedActions * 0.08;

  const dailyHoursSaved = Number(
    (
      analysisHoursSaved +
      slaFollowupHoursSaved +
      communicationHoursSaved +
      auditHoursSaved
    ).toFixed(1)
  );

  const monthlyHoursSaved = Math.round(dailyHoursSaved * 22);
  const estimatedHourlyValue = 650;
  const estimatedMonthlyValue = monthlyHoursSaved * estimatedHourlyValue;
  const estimatedAnnualValue = estimatedMonthlyValue * 12;

  const roiSummary = uploadedData
    ? `OpsNexa AI analyzed ${totalCases} cases and detected ${slaRiskCases} SLA-risk cases, including ${criticalCases} critical cases. Based on demo assumptions, the system can save approximately ${dailyHoursSaved} hours per working day and around ${monthlyHoursSaved} hours per month. At an estimated operational value of ₹${estimatedHourlyValue}/hour, this represents a potential monthly value of ${formatINR(
        estimatedMonthlyValue
      )}.`
    : "Upload an operations report to generate a live ROI summary.";

  return {
    totalCases,
    slaRiskCases,
    noUpdateCases,
    criticalCases,
    approvedActions,
    aiMessagesGenerated,
    partPendingCases,
    criticalRows,
    dailyHoursSaved,
    monthlyHoursSaved,
    estimatedHourlyValue,
    estimatedMonthlyValue,
    estimatedAnnualValue,
    roiSummary,
  };
}

function AppLayout() {
  const [uploadedData, setUploadedData] = useState(() => {
    try {
      const savedData = localStorage.getItem("opsnexa_uploaded_data");
      return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
      return null;
    }
  });

  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const savedLogs = localStorage.getItem("opsnexa_audit_logs");
      return savedLogs ? JSON.parse(savedLogs) : [];
    } catch (error) {
      return [];
    }
  });

  useEffect(() => {
    if (uploadedData) {
      localStorage.setItem("opsnexa_uploaded_data", JSON.stringify(uploadedData));
    }
  }, [uploadedData]);

  useEffect(() => {
    localStorage.setItem("opsnexa_audit_logs", JSON.stringify(auditLogs));
  }, [auditLogs]);

  const addAuditLog = (log) => {
    setAuditLogs((currentLogs) => [log, ...currentLogs]);
  };

  const resetDemoData = () => {
    const confirmReset = window.confirm(
      "Are you sure you want to clear uploaded data and audit logs?"
    );

    if (!confirmReset) return;

    localStorage.removeItem("opsnexa_uploaded_data");
    localStorage.removeItem("opsnexa_audit_logs");

    setUploadedData(null);
    setAuditLogs([]);
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <DemoControlBar uploadedData={uploadedData} resetDemoData={resetDemoData} />

        <Routes>
          <Route
            path="/"
            element={<Dashboard uploadedData={uploadedData} auditLogs={auditLogs} />}
          />

          <Route
            path="/upload"
            element={<UploadCenter onUploadComplete={setUploadedData} />}
          />

          <Route path="/cases" element={<Cases uploadedData={uploadedData} />} />

          <Route path="/summary" element={<Summary uploadedData={uploadedData} />} />

          <Route
            path="/escalation"
            element={
              <Escalation
                uploadedData={uploadedData}
                onAddAuditLog={addAuditLog}
              />
            }
          />

          <Route path="/synergy" element={<SynergyHub />} />

          <Route path="/war-room" element={<WarRoom uploadedData={uploadedData} />} />

          <Route
            path="/roi"
            element={<ROIDashboard uploadedData={uploadedData} auditLogs={auditLogs} />}
          />

          <Route
            path="/report"
            element={
              <ClientReportCenter uploadedData={uploadedData} auditLogs={auditLogs} />
            }
          />

          <Route path="/audit" element={<AuditLog auditLogs={auditLogs} />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;