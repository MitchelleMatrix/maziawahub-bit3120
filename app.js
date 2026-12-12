const express = require('express');
const app = express();
const deliveryRoutes = require('./routes/deliveries');

function requireLogin(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) {
    return res.status(401).json({ error: 'Login required' });
  }
  next();
}

app.use(express.json());
app.use(requireLogin);
app.use('/api/deliveries', deliveryRoutes);

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});