const express = require('express');
const router = express.Router();
const { calcRentVsOwn } = require('../lib/finance');

// POST /api/rent-vs-own
router.post('/rent-vs-own', (req, res) => {
    try {
        const input = req.body;
        if (!input.price || !input.downPct || !input.rate || !input.currentRent) {
            return res.status(400).json({ error: 'price, downPct, rate, and currentRent are required' });
        }
        const result = calcRentVsOwn(input);
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;
