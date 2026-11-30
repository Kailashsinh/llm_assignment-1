const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();

const PORT = Number(process.env.PORT || 3000);
const SLIDE_DURATION_SECONDS = Math.max(2, Number(process.env.SLIDE_DURATION_SECONDS || 5));
const MAX_FILE_SIZE_MB = Math.max(1, Number(process.env.MAX_FILE_SIZE_MB || 10));
const MAX_FILES_PER_UPLOAD = Math.max(1, Number(process.env.MAX_FILES_PER_UPLOAD || 10));

const ROOT = __dirname;
const UPLOAD_DIR = path.join(ROOT, "uploads");
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "visitors.json");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "{}");

const allowedMime = new Set(["image/jpeg", "image/png", "image/webp"]);
const allowedExt = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function readVisitors() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return {};
  }
}

function writeVisitors(visitors) {
  const temp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(visitors, null, 2));
  fs.renameSync(temp, DATA_FILE);
}

function safeName(name) {
  return String(name || "").trim().replace(/\s+/g, " ").slice(0, 80);
}

function validVisitorCode(code) {
  return typeof code === "string" && /^[A-Z0-9]{8}$/.test(code);
}

function createVisitorCode() {
  let code;
  const visitors = readVisitors();
  do {
    code = crypto.randomBytes(4).toString("hex").toUpperCase();
  } while (visitors[code]);
  return code;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_MB * 1024 * 1024,
    files: MAX_FILES_PER_UPLOAD
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedMime.has(file.mimetype) || !allowedExt.has(ext)) {
      return cb(new Error("Only JPG, PNG, and WebP image files are allowed."));
    }
    cb(null, true);
  }
});

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(ROOT, "public")));
app.use("/uploads", express.static(UPLOAD_DIR, {
  maxAge: "1h",
  setHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
  }
}));

// In-memory FIFO queue. Each completed upload becomes one slideshow job.
const slideshowQueue = [];
const sseClients = new Set();

function broadcast(event, payload) {
  const message = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try { res.write(message); } catch {}
  }
}

function queueJob(visitor, photos) {
  const job = {
    id: crypto.randomUUID(),
    visitorCode: visitor.code,
    visitorName: visitor.name,
    photos,
    createdAt: new Date().toISOString()
  };
  slideshowQueue.push(job);
  broadcast("queue-updated", { length: slideshowQueue.length });
  processQueue();
  return job;
}

let queueBusy = false;

async function processQueue() {
  if (queueBusy || slideshowQueue.length === 0) return;
  queueBusy = true;

  const job = slideshowQueue.shift();
  broadcast("queue-updated", { length: slideshowQueue.length });
  broadcast("slideshow-start", {
    jobId: job.id,
    visitorName: job.visitorName,
    visitorCode: job.visitorCode,
    photos: job.photos,
    durationSeconds: SLIDE_DURATION_SECONDS
  });

  // The TV client owns the visual timing. This delay prevents a later upload
  // from interrupting the current person's slideshow and gives each queued
  // submission a predictable window.
  const durationMs = Math.max(2000, job.photos.length * SLIDE_DURATION_SECONDS * 1000);
  await new Promise(resolve => setTimeout(resolve, durationMs));

  broadcast("slideshow-end", { jobId: job.id });
  queueBusy = false;
  processQueue();
}

app.get("/api/config", (_req, res) => {
  res.json({
    slideDurationSeconds: SLIDE_DURATION_SECONDS,
    maxFileSizeMb: MAX_FILE_SIZE_MB,
    maxFilesPerUpload: MAX_FILES_PER_UPLOAD
  });
});

app.post("/api/visitors", (req, res) => {
  const name = safeName(req.body.name);
  if (name.length < 2) {
    return res.status(400).json({ error: "Please enter a name with at least 2 characters." });
  }

  const code = createVisitorCode();
  const visitors = readVisitors();
  visitors[code] = {
    code,
    name,
    consentAt: new Date().toISOString(),
    photos: []
  };
  writeVisitors(visitors);

  res.status(201).json({
    code,
    name,
    message: "Visitor created. Save this code for future visits."
  });
});

app.get("/api/visitors/:code", (req, res) => {
  const code = String(req.params.code || "").toUpperCase();
  if (!validVisitorCode(code)) return res.status(400).json({ error: "Invalid visitor code." });

  const visitor = readVisitors()[code];
  if (!visitor) return res.status(404).json({ error: "Visitor code not found." });

  res.json({
    code: visitor.code,
    name: visitor.name,
    photoCount: visitor.photos.length,
    photos: visitor.photos
  });
});

app.post("/api/visitors/:code/photos",
  (req, res, next) => {
    const code = String(req.params.code || "").toUpperCase();
    const visitor = readVisitors()[code];
    if (!validVisitorCode(code) || !visitor) {
      return res.status(404).json({ error: "Visitor not found. Create a visitor first." });
    }
    req.visitor = visitor;
    next();
  },
  upload.array("photos", MAX_FILES_PER_UPLOAD),
  (req, res) => {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: "Please choose at least one photo." });
    }

    const visitors = readVisitors();
    const visitor = visitors[req.visitor.code];

    const newPhotos = files.map(file => ({
      id: crypto.randomUUID(),
      url: `/uploads/${file.filename}`,
      originalName: file.originalname,
      uploadedAt: new Date().toISOString()
    }));

    visitor.photos.push(...newPhotos);
    visitors[visitor.code] = visitor;
    writeVisitors(visitors);

    // Returning visitors automatically get their complete photo history.
    queueJob(visitor, visitor.photos.map(photo => photo.url));

    res.status(201).json({
      message: "Upload complete. Your slideshow has been queued.",
      visitor: {
        code: visitor.code,
        name: visitor.name,
        photoCount: visitor.photos.length
      },
      uploaded: newPhotos.length,
      queueLength: slideshowQueue.length
    });
  }
);

app.get("/api/display/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  res.write(`event: connected\ndata: ${JSON.stringify({ queueLength: slideshowQueue.length })}\n\n`);
  sseClients.add(res);
  req.on("close", () => sseClients.delete(res));
});

app.get("/api/queue", (_req, res) => {
  res.json({
    busy: queueBusy,
    length: slideshowQueue.length,
    jobs: slideshowQueue.map(job => ({
      visitorName: job.visitorName,
      photoCount: job.photos.length,
      createdAt: job.createdAt
    }))
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE"
      ? `A photo is too large. Maximum is ${MAX_FILE_SIZE_MB} MB per file.`
      : err.code === "LIMIT_FILE_COUNT"
        ? `Too many files. Maximum is ${MAX_FILES_PER_UPLOAD} photos per upload.`
        : err.message;
    return res.status(400).json({ error: message });
  }
  if (err) return res.status(400).json({ error: err.message });
  res.status(500).json({ error: "Unexpected server error." });
});

app.listen(PORT, () => {
  console.log(`Visitor Photo Slideshow running at http://localhost:${PORT}`);
});
