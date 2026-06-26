const fs = require("fs");
const path = require("path");

const serverPath = path.join(__dirname, "backend", "server.js");

if (!fs.existsSync(serverPath)) {
  console.error("❌ backend/server.js not found");
  process.exit(1);
}

let code = fs.readFileSync(serverPath, "utf8");

if (!code.includes('const fs = require("fs");')) {
  code = code.replace(
    'const express = require("express");',
    'const express = require("express");\nconst fs = require("fs");\nconst path = require("path");'
  );
}

if (!code.includes("const uploadDir = path.join(__dirname, \"uploads\");")) {
  code = code.replace(
    "dotenv.config();",
    `dotenv.config();

const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}`
  );
}

code = code.replace(
  /multer\(\{\s*dest:\s*["']uploads\/?["']\s*\}\)/g,
  "multer({ dest: uploadDir })"
);

if (!code.includes("/api/upload/health")) {
  code = code.replace(
    'app.get("/api/health",',
    `app.get("/api/upload/health", (req, res) => {
  res.json({
    success: true,
    message: "Upload API is ready",
    uploadDirExists: fs.existsSync(uploadDir),
  });
});

app.get("/api/health",`
  );
}

fs.writeFileSync(serverPath, code, "utf8");

console.log("✅ Render upload folder fix applied.");
console.log("Updated backend/server.js");