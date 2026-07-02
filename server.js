const express = require('express');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Admin credentials - change these here or via environment variables
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

const CONTENT_FILE = path.join(__dirname, 'data', 'content.json');
const LEADS_FILE = path.join(__dirname, 'data', 'leads.json');

// Helper to read JSON
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
// Helper to write JSON
const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// In-memory session store (simple for this case)
const sessions = new Set();

// Auth Middleware
const authMiddleware = (req, res, next) => {
    if (sessions.has(req.cookies.admin_token)) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized' });
    }
};

// API: Get content
app.get('/api/content', (req, res) => {
    try {
        const content = readJson(CONTENT_FILE);
        res.json(content);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load content' });
    }
});

// API: Submit lead
app.post('/api/leads', (req, res) => {
    try {
        const { name, email, message } = req.body;
        const leads = readJson(LEADS_FILE);
        const newLead = {
            id: Date.now(),
            name,
            email,
            message,
            date: new Date().toISOString()
        };
        leads.push(newLead);
        writeJson(LEADS_FILE, leads);
        res.status(201).json({ message: 'Lead saved' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save lead' });
    }
});

// API: Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
        sessions.add(token);
        res.cookie('admin_token', token, { httpOnly: true, sameSite: 'strict' });
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false, error: 'Invalid username or password' });
    }
});

// API: Admin Logout
app.post('/api/admin/logout', (req, res) => {
    const token = req.cookies.admin_token;
    if (token) sessions.delete(token);
    res.clearCookie('admin_token');
    res.json({ success: true });
});

// API: Update content (Protected)
app.post('/api/admin/content', authMiddleware, (req, res) => {
    try {
        writeJson(CONTENT_FILE, req.body);
        res.json({ message: 'Content updated' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update content' });
    }
});

// API: Get leads (Protected)
app.get('/api/admin/leads', authMiddleware, (req, res) => {
    try {
        const leads = readJson(LEADS_FILE);
        res.json(leads);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch leads' });
    }
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
