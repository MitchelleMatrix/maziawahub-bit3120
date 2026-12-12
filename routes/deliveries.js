const express = require('express');
const router = express.Router();
const {
  getDeliveries,
  createDelivery
} = require('../controllers/deliveryController');

router.get('/', getDeliveries);
router.post('/', createDelivery);

module.exports = router;