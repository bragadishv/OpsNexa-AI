const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const multer = require("multer");
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".xlsx", ".xls", ".csv"];
    const fileExtension = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error("Only Excel or CSV files are allowed."));
    }
  },
});

async function generateGeminiText(prompt) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in backend .env file.");
  }

  const { GoogleGenAI } = await import("@google/genai");

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text || "No AI response generated.";
}

function parseDate(value) {
  if (!value) return null;

  if (value instanceof Date && !isNaN(value.getTime())) {
    return value;
  }

  const date = new Date(value);

  if (isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function getHoursDifference(fromDate, toDate) {
  if (!fromDate || !toDate) return null;

  const diffMs = toDate.getTime() - fromDate.getTime();
  return Math.round(diffMs / (1000 * 60 * 60));
}

function getCaseAgeDays(createdDate, currentDate) {
  if (!createdDate) return 0;

  const diffMs = currentDate.getTime() - createdDate.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

function detectDelayReason(row, hoursSinceUpdate, slaHoursLeft) {
  const status = String(row["Status"] || "").toLowerCase();
  const partStatus = String(row["Part Status"] || "").toLowerCase();
  const owner = String(row["Owner"] || "").toLowerCase();
  const remarks = String(row["Remarks"] || "").toLowerCase();

  if (status.includes("closed")) return "Closed";
  if (owner.includes("unassigned") || owner.trim() === "") return "Owner Not Assigned";
  if (partStatus.includes("pending")) return "Part Pending";
  if (partStatus.includes("shortage")) return "Part Shortage";
  if (remarks.includes("customer escalation")) return "Customer Escalation";
  if (remarks.includes("engineer")) return "Engineer Follow-up Required";
  if (remarks.includes("approval")) return "Approval Pending";
  if (hoursSinceUpdate !== null && hoursSinceUpdate > 24) return "No Recent Update";
  if (slaHoursLeft !== null && slaHoursLeft <= 24) return "SLA Near Breach";

  return "On Track";
}

function getRiskLevel(score) {
  if (score >= 85) return "Critical";
  if (score >= 70) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

function getSlaStatus(slaHoursLeft, status) {
  const normalizedStatus = String(status || "").toLowerCase();

  if (normalizedStatus.includes("closed")) {
    return "Closed";
  }

  if (slaHoursLeft === null) {
    return "SLA Missing";
  }

  if (slaHoursLeft < 0) {
    return "Breached";
  }

  if (slaHoursLeft <= 12) {
    return "Due within 12 hrs";
  }

  if (slaHoursLeft <= 24) {
    return "Due within 24 hrs";
  }

  if (slaHoursLeft <= 48) {
    return "Due within 48 hrs";
  }

  return "Safe";
}

function getRecommendedAction(riskLevel, delayReason) {
  if (riskLevel === "Critical") {
    if (delayReason === "Part Pending" || delayReason === "Part Shortage") {
      return "Escalate to parts team and update manager immediately.";
    }

    if (delayReason === "Owner Not Assigned") {
      return "Assign owner immediately and add case to War Room.";
    }

    if (delayReason === "Customer Escalation") {
      return "Prepare manager escalation and customer update.";
    }

    return "Add to War Room and perform immediate follow-up.";
  }

  if (riskLevel === "High") {
    return "Follow up with owner and review before end of day.";
  }

  if (riskLevel === "Medium") {
    return "Monitor case and request next update.";
  }

  return "No immediate action required.";
}

function calculateRiskForCase(row) {
  const currentDate = new Date();

  const status = String(row["Status"] || "");
  const priority = String(row["Priority"] || "").toLowerCase();
  const partStatus = String(row["Part Status"] || "").toLowerCase();
  const owner = String(row["Owner"] || "").toLowerCase();
  const remarks = String(row["Remarks"] || "").toLowerCase();

  const createdDate = parseDate(row["Created Date"]);
  const lastUpdated = parseDate(row["Last Updated"]);
  const slaDeadline = parseDate(row["SLA Deadline"]);

  const caseAgeDays = getCaseAgeDays(createdDate, currentDate);
  const hoursSinceUpdate = getHoursDifference(lastUpdated, currentDate);
  const slaHoursLeft = getHoursDifference(currentDate, slaDeadline);

  let riskScore = 0;

  if (status.toLowerCase().includes("closed")) {
    riskScore = 0;
  } else {
    if (priority.includes("critical")) riskScore += 25;
    else if (priority.includes("high")) riskScore += 20;
    else if (priority.includes("medium")) riskScore += 10;

    if (slaHoursLeft !== null) {
      if (slaHoursLeft < 0) riskScore += 35;
      else if (slaHoursLeft <= 12) riskScore += 25;
      else if (slaHoursLeft <= 24) riskScore += 18;
      else if (slaHoursLeft <= 48) riskScore += 10;
    } else {
      riskScore += 10;
    }

    if (hoursSinceUpdate !== null) {
      if (hoursSinceUpdate > 48) riskScore += 20;
      else if (hoursSinceUpdate > 24) riskScore += 15;
    }

    if (partStatus.includes("pending")) riskScore += 15;
    if (partStatus.includes("shortage")) riskScore += 20;

    if (remarks.includes("customer escalation")) riskScore += 20;
    if (remarks.includes("urgent")) riskScore += 10;
    if (remarks.includes("approval")) riskScore += 10;

    if (owner.includes("unassigned") || owner.trim() === "") riskScore += 15;

    if (status.toLowerCase().includes("reopened")) riskScore += 15;
    if (status.toLowerCase().includes("on hold")) riskScore += 10;

    if (caseAgeDays > 5) riskScore += 15;
    else if (caseAgeDays > 3) riskScore += 10;
  }

  riskScore = Math.min(100, riskScore);

  const riskLevel = getRiskLevel(riskScore);
  const slaStatus = getSlaStatus(slaHoursLeft, status);
  const delayReason = detectDelayReason(row, hoursSinceUpdate, slaHoursLeft);
  const recommendedAction = getRecommendedAction(riskLevel, delayReason);

  return {
    ...row,
    "Case Age Days": caseAgeDays,
    "Hours Since Update": hoursSinceUpdate ?? "Unknown",
    "SLA Hours Left": slaHoursLeft ?? "Unknown",
    "SLA Status": slaStatus,
    "Risk Score": riskScore,
    "Risk Level": riskLevel,
    "Delay Reason": delayReason,
    "Recommended Action": recommendedAction,
  };
}

function buildDashboardSummary(analyzedRows) {
  const totalCases = analyzedRows.length;

  const openCases = analyzedRows.filter(
    (row) => !String(row["Status"] || "").toLowerCase().includes("closed")
  ).length;

  const closedCases = analyzedRows.filter((row) =>
    String(row["Status"] || "").toLowerCase().includes("closed")
  ).length;

  const criticalCases = analyzedRows.filter(
    (row) => row["Risk Level"] === "Critical"
  ).length;

  const highRiskCases = analyzedRows.filter(
    (row) => row["Risk Level"] === "High"
  ).length;

  const mediumRiskCases = analyzedRows.filter(
    (row) => row["Risk Level"] === "Medium"
  ).length;

  const lowRiskCases = analyzedRows.filter(
    (row) => row["Risk Level"] === "Low"
  ).length;

  const slaBreached = analyzedRows.filter(
    (row) => row["SLA Status"] === "Breached"
  ).length;

  const slaRiskCases = analyzedRows.filter((row) =>
    ["Breached", "Due within 12 hrs", "Due within 24 hrs"].includes(
      row["SLA Status"]
    )
  ).length;

  const noUpdateCases = analyzedRows.filter((row) => {
    const hours = row["Hours Since Update"];
    return typeof hours === "number" && hours > 24;
  }).length;

  return {
    totalCases,
    openCases,
    closedCases,
    criticalCases,
    highRiskCases,
    mediumRiskCases,
    lowRiskCases,
    slaBreached,
    slaRiskCases,
    noUpdateCases,
  };
}

function buildTodayFocus(summary, analyzedRows) {
  const focus = [];

  if (summary.criticalCases > 0) {
    focus.push(`${summary.criticalCases} critical cases need immediate action.`);
  }

  if (summary.slaRiskCases > 0) {
    focus.push(`${summary.slaRiskCases} cases are at SLA risk today.`);
  }

  const partPending = analyzedRows.filter(
    (row) => row["Delay Reason"] === "Part Pending"
  ).length;

  if (partPending > 0) {
    focus.push(`${partPending} part-pending cases require escalation.`);
  }

  if (summary.noUpdateCases > 0) {
    focus.push(`${summary.noUpdateCases} cases have no update for more than 24 hours.`);
  }

  if (focus.length === 0) {
    focus.push("Operations look stable. Continue regular monitoring.");
  }

  return focus;
}

function buildDelayReasonSummary(analyzedRows) {
  const summary = {};

  analyzedRows.forEach((row) => {
    const reason = row["Delay Reason"] || "Unknown";
    summary[reason] = (summary[reason] || 0) + 1;
  });

  return Object.entries(summary).map(([reason, count]) => ({
    reason,
    count,
  }));
}

function getEscalationPrompt(caseData, messageType) {
  const type = String(messageType || "manager").toLowerCase();

  let audience = "Operations Manager";
  let tone = "professional, urgent, and action-oriented";
  let formatInstruction = "Create a professional escalation message.";

  if (type === "engineer") {
    audience = "Field Engineer / Case Owner";
    tone = "clear, polite, direct, and action-focused";
    formatInstruction = "Create a follow-up message asking for current status and next action.";
  }

  if (type === "vendor") {
    audience = "Vendor / Parts Team";
    tone = "professional, urgent, and dependency-focused";
    formatInstruction = "Create a vendor escalation message asking for immediate update and ETA.";
  }

  if (type === "customer") {
    audience = "Customer Support / Customer Communication Team";
    tone = "polite, reassuring, and non-technical";
    formatInstruction = "Create a customer-safe update message without blaming internal teams.";
  }

  if (type === "internal") {
    audience = "Internal Operations Team";
    tone = "short, clear, and suitable for team chat";
    formatInstruction = "Create a WhatsApp/Teams-style internal update message.";
  }

  return `
You are OpsNexa AI, an enterprise operations communication assistant.

Task:
${formatInstruction}

Audience:
${audience}

Tone:
${tone}

Case Details:
${JSON.stringify(caseData, null, 2)}

Rules:
- Use only the given case details.
- Do not invent dates, names, SLA details, or commitments.
- Mention the Case ID.
- Mention the risk level, delay reason, and recommended action if available.
- Keep it concise but useful.
- Make it ready to copy and send.
- Add a clear expected next action.
- Add a note that the message should be reviewed before sending.

Output format:
Subject/Title:
Message:
Expected Action:
`;
}

function getWarRoomPrompt({
  dashboardSummary,
  todayFocus,
  delayReasonSummary,
  criticalRows,
}) {
  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const mappedCriticalRows = criticalRows.slice(0, 20).map((row) => ({
    caseId: row["Case ID"],
    customerName: row["Customer Name"],
    region: row["Region"],
    owner: row["Owner"],
    status: row["Status"],
    priority: row["Priority"],
    slaStatus: row["SLA Status"],
    riskScore: row["Risk Score"],
    riskLevel: row["Risk Level"],
    delayReason: row["Delay Reason"],
    recommendedAction: row["Recommended Action"],
    partStatus: row["Part Status"],
    remarks: row["Remarks"],
  }));

  return `
You are OpsNexa AI, an enterprise operations War Room assistant.

Create a professional War Room Action Plan for the Operations Manager.

Current Date:
${currentDate}

Dashboard Summary:
${JSON.stringify(dashboardSummary || {}, null, 2)}

Today's Focus:
${JSON.stringify(todayFocus || [], null, 2)}

Delay Reason Summary:
${JSON.stringify(delayReasonSummary || [], null, 2)}

Critical / War Room Cases:
${JSON.stringify(mappedCriticalRows, null, 2)}

Write the output in this exact structure:

1. War Room Executive Alert
2. Critical Case Groups
3. Immediate Action Checklist
4. Owner / Team Follow-up Plan
5. SLA Recovery Plan
6. Manager War Room Brief
7. Next 2-Hour Action Plan
8. Human Review Note

Rules:
- Use only the data provided.
- Do not invent case IDs, customer names, owners, or SLA details.
- Group cases by delay reason where possible.
- Clearly mention which cases need fastest action.
- Keep the tone urgent, professional, and client-ready.
- Include clear action ownership suggestions, but do not invent personal names.
- Mention that the Operations Manager must review before execution.
`;
}

app.get("/", (req, res) => {
  res.json({
    message: "OpsNexa AI Backend is running 🚀",
    project: "OpsNexa AI",
    status: "active",
  });
});

app.get("/api/upload/health", (req, res) => {
  res.json({
    success: true,
    message: "Upload API is ready",
    uploadDirExists: fs.existsSync(uploadDir),
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend health check passed",
  });
});

app.get("/api/ai/test", async (req, res) => {
  try {
    const aiText = await generateGeminiText(
      "Write one short professional sentence confirming that OpsNexa AI Gemini integration is working."
    );

    res.json({
      success: true,
      message: "Gemini AI test completed.",
      aiText,
    });
  } catch (error) {
    console.error("Gemini test error:", error);

    res.status(500).json({
      success: false,
      message: "Gemini AI test failed.",
      error: error.message,
    });
  }
});

app.get("/api/ai/escalation-test", async (req, res) => {
  try {
    const sampleCase = {
      "Case ID": "HP-1001",
      "Customer Name": "ABC Traders",
      Region: "South",
      Owner: "Ravi",
      Status: "Open",
      Priority: "High",
      "SLA Status": "Breached",
      "Risk Score": 95,
      "Risk Level": "Critical",
      "Delay Reason": "Part Pending",
      "Recommended Action": "Escalate to parts team and update manager immediately.",
    };

    const prompt = getEscalationPrompt(sampleCase, "manager");
    const aiMessage = await generateGeminiText(prompt);

    res.json({
      success: true,
      message: "AI escalation test completed.",
      aiMessage,
    });
  } catch (error) {
    console.error("Escalation test error:", error);

    res.status(500).json({
      success: false,
      message: "AI escalation test failed.",
      error: error.message,
    });
  }
});

app.get("/api/ai/war-room-test", async (req, res) => {
  try {
    const dashboardSummary = {
      totalCases: 60,
      openCases: 54,
      criticalCases: 27,
      highRiskCases: 15,
      slaRiskCases: 48,
      noUpdateCases: 43,
    };

    const todayFocus = [
      "27 critical cases need immediate action.",
      "48 cases are at SLA risk today.",
      "13 part-pending cases require escalation.",
      "43 cases have no update for more than 24 hours.",
    ];

    const delayReasonSummary = [
      { reason: "Part Pending", count: 13 },
      { reason: "No Recent Update", count: 17 },
      { reason: "Owner Not Assigned", count: 3 },
      { reason: "Engineer Follow-up Required", count: 6 },
    ];

    const criticalRows = [
      {
        "Case ID": "HP-1001",
        "Customer Name": "ABC Traders",
        Region: "South",
        Owner: "Parts Team",
        Status: "Open",
        Priority: "Critical",
        "SLA Status": "Breached",
        "Risk Score": 100,
        "Risk Level": "Critical",
        "Delay Reason": "Part Pending",
        "Recommended Action": "Escalate to parts team and update manager immediately.",
        "Part Status": "Pending",
        Remarks: "Customer escalation",
      },
      {
        "Case ID": "HP-1003",
        "Customer Name": "Green Mart",
        Region: "North",
        Owner: "Unassigned",
        Status: "Pending",
        Priority: "High",
        "SLA Status": "Breached",
        "Risk Score": 95,
        "Risk Level": "Critical",
        "Delay Reason": "Owner Not Assigned",
        "Recommended Action": "Assign owner immediately and add case to War Room.",
        "Part Status": "Available",
        Remarks: "Owner missing",
      },
    ];

    const prompt = getWarRoomPrompt({
      dashboardSummary,
      todayFocus,
      delayReasonSummary,
      criticalRows,
    });

    const warRoomPlan = await generateGeminiText(prompt);

    res.json({
      success: true,
      message: "AI War Room test completed.",
      warRoomPlan,
    });
  } catch (error) {
    console.error("War Room test error:", error);

    res.status(500).json({
      success: false,
      message: "AI War Room test failed.",
      error: error.message,
    });
  }
});

app.post("/api/ai/daily-summary", async (req, res) => {
  try {
    const { dashboardSummary, todayFocus, delayReasonSummary, analyzedRows } =
      req.body;

    if (!dashboardSummary || !analyzedRows || !Array.isArray(analyzedRows)) {
      return res.status(400).json({
        success: false,
        message: "dashboardSummary and analyzedRows are required.",
      });
    }

    const currentDate = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const topRiskCases = analyzedRows
      .filter((row) => row["Risk Level"] === "Critical" || row["Risk Level"] === "High")
      .slice(0, 12)
      .map((row) => ({
        caseId: row["Case ID"],
        customerName: row["Customer Name"],
        region: row["Region"],
        owner: row["Owner"],
        status: row["Status"],
        priority: row["Priority"],
        slaStatus: row["SLA Status"],
        riskScore: row["Risk Score"],
        riskLevel: row["Risk Level"],
        delayReason: row["Delay Reason"],
        recommendedAction: row["Recommended Action"],
      }));

    const prompt = `
You are OpsNexa AI, an enterprise operations intelligence assistant.

Create a professional daily operations summary for an Operations Manager.

Current Date:
${currentDate}

Use this data:

Dashboard Summary:
${JSON.stringify(dashboardSummary, null, 2)}

Today's Focus:
${JSON.stringify(todayFocus || [], null, 2)}

Delay Reason Summary:
${JSON.stringify(delayReasonSummary || [], null, 2)}

Top Risk Cases:
${JSON.stringify(topRiskCases, null, 2)}

Write the output in this format:

1. Executive Summary
2. Key Risk Areas
3. SLA Attention Required
4. Root Cause Observations
5. Recommended Actions for Today
6. Manager Update Message

Rules:
- Keep it professional.
- Keep it client-ready.
- Do not invent case IDs.
- Use only the given data.
- Use the given current date.
- Mention that AI recommendations should be reviewed by the operations team before action.
`;

    const aiSummary = await generateGeminiText(prompt);

    res.json({
      success: true,
      message: "AI daily summary generated successfully.",
      aiSummary,
    });
  } catch (error) {
    console.error("Daily summary AI error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate AI daily summary.",
      error: error.message,
    });
  }
});

app.post("/api/ai/escalation", async (req, res) => {
  try {
    const { caseData, messageType } = req.body;

    if (!caseData || typeof caseData !== "object") {
      return res.status(400).json({
        success: false,
        message: "caseData is required.",
      });
    }

    const prompt = getEscalationPrompt(caseData, messageType || "manager");
    const aiMessage = await generateGeminiText(prompt);

    res.json({
      success: true,
      message: "AI escalation message generated successfully.",
      messageType: messageType || "manager",
      aiMessage,
    });
  } catch (error) {
    console.error("Escalation AI error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate AI escalation message.",
      error: error.message,
    });
  }
});

app.post("/api/ai/war-room-plan", async (req, res) => {
  try {
    const {
      dashboardSummary,
      todayFocus,
      delayReasonSummary,
      criticalRows,
      analyzedRows,
    } = req.body;

    let warRoomRows = [];

    if (Array.isArray(criticalRows) && criticalRows.length > 0) {
      warRoomRows = criticalRows;
    } else if (Array.isArray(analyzedRows)) {
      warRoomRows = analyzedRows.filter(
        (row) =>
          row["Risk Level"] === "Critical" ||
          row["SLA Status"] === "Breached"
      );
    }

    if (!dashboardSummary || !Array.isArray(warRoomRows) || warRoomRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "dashboardSummary and at least one critical/war-room case are required.",
      });
    }

    const prompt = getWarRoomPrompt({
      dashboardSummary,
      todayFocus,
      delayReasonSummary,
      criticalRows: warRoomRows,
    });

    const warRoomPlan = await generateGeminiText(prompt);

    res.json({
      success: true,
      message: "AI War Room action plan generated successfully.",
      criticalCaseCount: warRoomRows.length,
      warRoomPlan,
    });
  } catch (error) {
    console.error("War Room AI error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate AI War Room action plan.",
      error: error.message,
    });
  }
});

app.post("/api/upload/preview", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded.",
      });
    }

    const workbook = XLSX.readFile(req.file.path, {
      cellDates: true,
    });

    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: "",
    });

    fs.unlinkSync(req.file.path);

    if (!rows || rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Uploaded file is empty or has no readable rows.",
      });
    }

    const columns = Object.keys(rows[0]);

    const requiredColumns = [
      "Case ID",
      "Customer Name",
      "Region",
      "Owner",
      "Status",
      "Priority",
      "Created Date",
      "Last Updated",
      "SLA Deadline",
      "Issue Type",
      "Part Status",
      "Remarks",
    ];

    const missingColumns = requiredColumns.filter(
      (column) => !columns.includes(column)
    );

    const analyzedRows = rows.map(calculateRiskForCase);
    const analyzedColumns = Object.keys(analyzedRows[0]);
    const dashboardSummary = buildDashboardSummary(analyzedRows);
    const todayFocus = buildTodayFocus(dashboardSummary, analyzedRows);
    const delayReasonSummary = buildDelayReasonSummary(analyzedRows);

    return res.json({
      success: true,
      message: "File uploaded, preview generated, and SLA risk analysis completed.",
      fileName: req.file.originalname,
      sheetName,
      totalRows: rows.length,
      columns,
      analyzedColumns,
      missingColumns,
      preview: rows.slice(0, 10),
      analyzedPreview: analyzedRows.slice(0, 10),
      analyzedRows,
      dashboardSummary,
      todayFocus,
      delayReasonSummary,
    });
  } catch (error) {
    console.error("Upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process uploaded file.",
      error: error.message,
    });
  }
});

app.use((error, req, res, next) => {
  return res.status(400).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 OpsNexa AI Backend running on http://localhost:${PORT}`);
});