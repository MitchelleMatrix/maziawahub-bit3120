const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  addFarmer,
  getFarmerDeliveries
} = require('../controllers/farmerController');

// Operation 1: Add a new farmer (POST /api/farmers)
router.post('/', authMiddleware, addFarmer);

// Operation 3: List one farmer's deliveries with pagination (GET /api/farmers/:farmerId/deliveries?page=1&limit=5)
router.get('/:farmerId/deliveries', authMiddleware, getFarmerDeliveries);

module.exports = router;