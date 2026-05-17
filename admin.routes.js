const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const { Pool } = require('pg');

const router = express.Router();

// PostgreSQL connection
const pool = new Pool({
    user: 'your_db_user',
    host: 'localhost',
    database: 'edutrack',
    password: 'your_db_password',
    port: 5432,
});

// File upload configuration
const storage = multer.diskStorage({
    destination: './uploads/students/',
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5000000 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb('Error: Images only!');
    }
});

// Middleware to verify admin
const verifyAdmin = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        if (decoded.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        req.userId = decoded.id;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Admin login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1 AND role = $2',
            [username, 'admin']
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );

        res.json({ token, role: user.role });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all classes
router.get('/classes', verifyAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM classes ORDER BY class_number, section'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get students by class
router.get('/classes/:classId/students', verifyAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM students WHERE class_id = $1 ORDER BY roll_number',
            [req.params.classId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add single student
router.post('/students', verifyAdmin, upload.single('photo'), async (req, res) => {
    const { admission_number, roll_number, name, class_id, password } = req.body;
    const photo_url = req.file ? `/uploads/students/${req.file.filename}` : null;

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Create user account for student
        const password_hash = await bcrypt.hash(password, 10);
        const userResult = await client.query(
            'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
            [admission_number, password_hash, 'student']
        );

        // Create student record
        const studentResult = await client.query(
            'INSERT INTO students (admission_number, roll_number, name, class_id, photo_url, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [admission_number, roll_number, name, class_id, photo_url, userResult.rows[0].id]
        );

        await client.query('COMMIT');
        res.status(201).json(studentResult.rows[0]);
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

// Bulk upload students
router.post('/students/bulk', verifyAdmin, async (req, res) => {
    const { students } = req.body; // Array of student objects

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const results = [];
        for (const student of students) {
            const password_hash = await bcrypt.hash(student.password, 10);
            
            const userResult = await client.query(
                'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
                [student.admission_number, password_hash, 'student']
            );

            const studentResult = await client.query(
                'INSERT INTO students (admission_number, roll_number, name, class_id, photo_url, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
                [student.admission_number, student.roll_number, student.name, student.class_id, student.photo_url || null, userResult.rows[0].id]
            );

            results.push(studentResult.rows[0]);
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Students added successfully', count: results.length, students: results });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

// Update student
router.put('/students/:id', verifyAdmin, upload.single('photo'), async (req, res) => {
    const { roll_number, name, class_id } = req.body;
    const photo_url = req.file ? `/uploads/students/${req.file.filename}` : undefined;

    try {
        let query = 'UPDATE students SET roll_number = $1, name = $2, class_id = $3';
        let params = [roll_number, name, class_id];

        if (photo_url) {
            query += ', photo_url = $4 WHERE id = $5 RETURNING *';
            params.push(photo_url, req.params.id);
        } else {
            query += ' WHERE id = $4 RETURNING *';
            params.push(req.params.id);
        }

        const result = await pool.query(query, params);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete student
router.delete('/students/:id', verifyAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM students WHERE id = $1', [req.params.id]);
        res.json({ message: 'Student deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
