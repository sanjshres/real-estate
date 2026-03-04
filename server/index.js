const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
    origin: '*'
}));
app.use(express.json({ limit: '10mb' }));

// Routes
const calculatorRoutes = require('./routes/calculator');
const rentVsOwnRoutes = require('./routes/rentVsOwn');
const propertiesRoutes = require('./routes/properties');

app.use('/api', calculatorRoutes);
app.use('/api', rentVsOwnRoutes);
app.use('/api', propertiesRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => {
    console.log(`\n🏠 Property Finance Analyzer API running on http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
