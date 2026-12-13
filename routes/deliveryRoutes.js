
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// Record a milk delivery
router.post('/', authMiddleware, (req, res) => {
    const { farmer_id, litres, delivery_date } = req.body;

    // Validate required fields
    if (!farmer_id || !litres || litres <= 0) {
        return res.status(400).json({
            message: 'Farmer ID and valid litres are required.'
        });
    }

    // Check whether farmer exists
    db.query(
        'SELECT * FROM farmers WHERE farmer_id = ?',
        [farmer_id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: 'Database error.'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: 'Farmer not found.'
                });
            }

            // Save delivery
            const sql = `
                INSERT INTO deliveries
                (farmer_id, litres, delivery_date)
                VALUES (?, ?, ?)
            `;

            db.query(
                sql,
                [farmer_id, litres, delivery_date || new Date().toISOString().slice(0, 10)],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            message: 'Failed to save delivery.'
                        });
                    }

                    res.status(201).json({
                        message: 'Delivery recorded successfully.',
                        delivery_id: result.insertId
                    });
                }
            );
        }
    );
});

const {
    updateDeliveryLitres,
    deleteDelivery
  } = require('../controllers/farmerController');
  
  // Operation 4: Correct the litres on a delivery (PATCH /api/deliveries/:deliveryId)
  router.patch('/:deliveryId', authMiddleware, updateDeliveryLitres);
  
  // Operation 5: Remove a delivery entered by mistake (DELETE /api/deliveries/:deliveryId)
  router.delete('/:deliveryId', authMiddleware, deleteDelivery);

module.exports = router;
