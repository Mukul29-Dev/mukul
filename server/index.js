const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.memoryStorage();
const upload = multer({ storage });

app.use('/uploads', express.static(UPLOAD_DIR));

app.post('/api/issue', upload.single('file'), (req, res) => {
  try {
    const { name, course, issuedDate } = req.body;
    let fileHash = null;
    let filePath = null;

    if (req.file) {
      const buffer = req.file.buffer;
      fileHash = crypto.createHash('sha256').update(buffer).digest('hex');
      const filename = `${Date.now()}-${req.file.originalname}`;
      filePath = path.join(UPLOAD_DIR, filename);
      fs.writeFileSync(filePath, buffer);
    } else {
      // generate hash from metadata + timestamp
      fileHash = crypto.createHash('sha256').update(`${name}|${course}|${issuedDate}|${Date.now()}`).digest('hex');
    }

    const id = uuidv4();
    const issuedAt = new Date().toISOString();

    const stmt = db.prepare('INSERT INTO certificates (id, name, course, issuedDate, issuedAt, dataHash, filePath) VALUES (?,?,?,?,?,?,?)');
    stmt.run(id, name || null, course || null, issuedDate || null, issuedAt, fileHash, filePath);

    const verifyUrl = `/api/verify/${id}`;
    res.json({ id, verifyUrl, dataHash: fileHash });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'issue_failed' });
  }
});

app.get('/api/verify/:id', (req, res) => {
  const id = req.params.id;
  const row = db.prepare('SELECT id, name, course, issuedDate, issuedAt, dataHash, filePath FROM certificates WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'not_found' });
  // convert filePath to public URL if present
  if (row.filePath) {
    const filename = path.basename(row.filePath);
    row.fileUrl = `/uploads/${filename}`;
  }
  res.json(row);
});

app.get('/api/list', (req, res) => {
  const rows = db.prepare('SELECT id, name, course, issuedDate, issuedAt, dataHash FROM certificates ORDER BY issuedAt DESC').all();
  res.json(rows);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
