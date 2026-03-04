const express = require('express');
const router = express.Router();
const { calcProperty } = require('../lib/finance');

// POST /api/calculate — single property full breakdown
router.post('/calculate', (req, res) => {
    try {
        const input = req.body;
        if (!input.price || !input.downPct || !input.rate) {
            return res.status(400).json({ error: 'price, downPct, and rate are required' });
        }
        const result = calcProperty(input);
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// POST /api/compare — array of property inputs → side-by-side comparison
router.post('/compare', (req, res) => {
    try {
        const { properties } = req.body;
        if (!Array.isArray(properties) || properties.length < 1) {
            return res.status(400).json({ error: 'properties array required' });
        }
        const results = properties.map((p, i) => ({
            label: p.label || `Property ${i + 1}`,
            ...calcProperty(p),
        }));
        res.json(results);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;
