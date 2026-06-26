const fs = require("fs");
const path = require("path");

const appPath = path.join(__dirname, "frontend", "src", "App.jsx");
const cssPath = path.join(__dirname, "frontend", "src", "App.css");

if (!fs.existsSync(appPath)) {
  console.error("❌ App.jsx not found:", appPath);
  process.exit(1);
}

if (!fs.existsSync(cssPath)) {
  console.error("❌ App.css not found:", cssPath);
  process.exit(1);
}

let appCode = fs.readFileSync(appPath, "utf8");
let cssCode = fs.readFileSync(cssPath, "utf8");

const oldCopyFunction = `  const copyClientReport = async () => {
    if (!clientReport) return;
    await navigator.clipboard.writeText(clientReport);
    setCopied(true);
  };`;

const newCopyFunction = `  const copyClientReport = async () => {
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
  };`;

if (!appCode.includes("exportClientReportPDF")) {
  if (!appCode.includes(oldCopyFunction)) {
    console.error("❌ Could not find Client Report copy function. App.jsx may be different.");
    process.exit(1);
  }

  appCode = appCode.replace(oldCopyFunction, newCopyFunction);
}

const oldButtonBlock = `                <button className="secondary-btn" onClick={copyClientReport}>
                  {copied ? "Copied ✅" : "Copy Full Report"}
                </button>`;

const newButtonBlock = `                <div className="report-action-buttons no-print">
                  <button className="secondary-btn" onClick={copyClientReport}>
                    {copied ? "Copied ✅" : "Copy Full Report"}
                  </button>

                  <button className="primary-btn" onClick={exportClientReportPDF}>
                    Export as PDF
                  </button>
                </div>`;

if (!appCode.includes("report-action-buttons")) {
  if (!appCode.includes(oldButtonBlock)) {
    console.error("❌ Could not find Client Report button block. App.jsx may be different.");
    process.exit(1);
  }

  appCode = appCode.replace(oldButtonBlock, newButtonBlock);
}

const pdfCss = `
/* === OpsNexa Client Report PDF Export Styles === */

.report-action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

@media print {
  @page {
    size: A4;
    margin: 14mm;
  }

  html,
  body {
    background: #ffffff !important;
    color: #111827 !important;
    width: 100% !important;
    min-height: auto !important;
    overflow: visible !important;
  }

  .sidebar,
  .demo-control-bar,
  .simple-header,
  .summary-control-card,
  .summary-tip-card,
  .report-action-buttons,
  .no-print,
  .bottom-cta,
  .nav,
  .user-card,
  .sidebar-card {
    display: none !important;
  }

  .app-layout {
    display: block !important;
    min-height: auto !important;
  }

  .main-content {
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    overflow: visible !important;
  }

  .page {
    max-width: none !important;
    width: 100% !important;
    margin: 0 !important;
  }

  .ai-summary-layout {
    display: none !important;
  }

  .ai-output-card {
    display: block !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: #ffffff !important;
  }

  .ai-output-card .result-header {
    display: block !important;
    margin-bottom: 18px !important;
    padding-bottom: 12px !important;
    border-bottom: 2px solid #111827 !important;
  }

  .ai-output-card .result-header h3 {
    font-size: 22pt !important;
    color: #111827 !important;
    margin: 0 !important;
  }

  .ai-output-card .result-header .small-label {
    color: #7434f5 !important;
    font-size: 9pt !important;
    letter-spacing: 0.12em !important;
    margin-bottom: 6px !important;
  }

  .ai-output-card pre {
    background: #ffffff !important;
    color: #111827 !important;
    border: none !important;
    padding: 0 !important;
    margin: 0 !important;
    box-shadow: none !important;
    white-space: pre-wrap !important;
    word-wrap: break-word !important;
    font-family: Arial, Helvetica, sans-serif !important;
    font-size: 10.5pt !important;
    line-height: 1.45 !important;
  }
}
`;

if (!cssCode.includes("OpsNexa Client Report PDF Export Styles")) {
  cssCode += pdfCss;
}

fs.writeFileSync(appPath, appCode, "utf8");
fs.writeFileSync(cssPath, cssCode, "utf8");

console.log("✅ PDF Export feature added successfully.");
console.log("Updated:");
console.log("- frontend/src/App.jsx");
console.log("- frontend/src/App.css");