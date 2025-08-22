const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());


app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Diaa5355913005',
  database: 'employees_db'
});

db.connect(err => {
  if (err) throw err;
  console.log('✅ MySQL connected!');
});


db.query(`CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  jobtitle VARCHAR(255),
  email VARCHAR(255),
  department VARCHAR(255),
  isAdmin BOOLEAN,
  profilePicture VARCHAR(255)
)`);


const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'public/uploads')),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});
const upload = multer({ storage });


app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    console.error('❌ No file uploaded');
    return res.status(400).json({ error: 'No file uploaded' });
  }

  console.log('✅ File uploaded:', req.file.filename);
  res.json({ url: `/uploads/${req.file.filename}` });
});


app.get('/employees', (req, res) => {
  db.query('SELECT * FROM employees', (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});


app.post('/employees', (req, res) => {
  const emp = req.body;
  db.query('INSERT INTO employees SET ?', emp, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ id: result.insertId, ...emp });
  });
});


app.delete('/employees/:id', (req, res) => {
  const id = req.params.id;
  db.query('DELETE FROM employees WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});


app.put('/employees/:id', (req, res) => {
  const id = req.params.id;
  const updated = req.body;
  db.query('UPDATE employees SET ? WHERE id = ?', [updated, id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});


app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
