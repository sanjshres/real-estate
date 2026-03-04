const express = require('express');
const router = express.Router();
const fse = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/properties.json');

async function readAll() {
    await fse.ensureFile(DATA_FILE);
    try {
        return await fse.readJson(DATA_FILE);
    } catch {
        return [];
    }
}

async function writeAll(data) {
    await fse.writeJson(DATA_FILE, data, { spaces: 2 });
}

// GET /api/properties
router.get('/properties', async (req, res) => {
    try {
        const list = await readAll();
        res.json(list);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// POST /api/properties
router.post('/properties', async (req, res) => {
    try {
        const list = await readAll();
        const entry = {
            id: uuidv4(),
            savedAt: new Date().toISOString(),
            ...req.body,
        };
        list.unshift(entry);
        await writeAll(list);
        res.status(201).json(entry);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// DELETE /api/properties/:id
router.delete('/properties/:id', async (req, res) => {
    try {
        let list = await readAll();
        const before = list.length;
        list = list.filter(p => p.id !== req.params.id);
        if (list.length === before) return res.status(404).json({ error: 'Not found' });
        await writeAll(list);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;
