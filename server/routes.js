const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

module.exports = function (io) {
  const router = express.Router();

  const uploadsDir = path.join(__dirname, 'uploads');
  const metadataPath = path.join(uploadsDir, 'metadata.json');

  // Load or initialize metadata
  function loadMetadata() {
    try {
      if (fs.existsSync(metadataPath)) {
        const raw = fs.readFileSync(metadataPath, 'utf8');
        return JSON.parse(raw || '[]');
      }
    } catch (e) {
      console.error('Failed to read metadata:', e);
    }
    return [];
  }

  function saveMetadata(meta) {
    try {
      fs.writeFileSync(metadataPath, JSON.stringify(meta, null, 2));
    } catch (e) {
      console.error('Failed to write metadata:', e);
    }
  }

  // Multer storage with unique filenames
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, unique + ext);
    }
  });

  const upload = multer({ storage });

  // POST /upload
  router.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const meta = loadMetadata();
    const entry = {
      storedName: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      uploadTime: Date.now()
    };
    meta.unshift(entry);
    saveMetadata(meta);

    // Notify connected clients
    try {
      io.emit('fileUploaded', entry);
    } catch (e) {
      console.warn('Failed to emit socket event', e);
    }

    res.json({ ok: true, file: entry });
  });

  // GET /files
  router.get('/files', (req, res) => {
    const meta = loadMetadata();
    // Ensure sizes are up-to-date
    const enriched = meta.map((m) => {
      const filePath = path.join(uploadsDir, m.storedName);
      try {
        const st = fs.statSync(filePath);
        return Object.assign({}, m, { size: st.size });
      } catch (e) {
        // file may be missing
        return m;
      }
    });
    res.json(enriched);
  });

  // GET /download/:filename
  router.get('/download/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Try to find original name for Content-Disposition
    const meta = loadMetadata();
    const entry = meta.find((m) => m.storedName === filename);
    const downloadName = entry ? entry.originalName : filename;

    res.download(filePath, downloadName, (err) => {
      if (err) {
        console.error('Download error', err);
        if (!res.headersSent) res.status(500).json({ error: 'Download failed' });
      }
    });
  });

  return router;
};
