
require('dotenv').config();

const express = require('express');
const app = express();
app.use(express.json());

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
