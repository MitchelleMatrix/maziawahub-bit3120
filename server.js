
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

const farmerRoutes = require('./routes/farmerRoutes');
app.use('/api/farmers', farmerRoutes);

const deliveryRoutes = require('./routes/deliveryRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok'
    });
});

app.use('/api/deliveries', deliveryRoutes);
app.use('/api/uploads', uploadRoutes);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`MaziwaHub server running on port ${PORT}`);
    });
}

module.exports = app;
