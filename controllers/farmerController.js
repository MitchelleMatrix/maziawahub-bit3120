const db = require('../config/db');

// 1. Add a new farmer: POST /api/farmers
const addFarmer = (req, res) => {
  const { farmer_name, phone, centre_id } = req.body;

  if (!farmer_name || !phone) {
    return res.status(400).json({
      message: 'Farmer name and phone number are required.'
    });
  }

  const sql = centre_id
    ? 'INSERT INTO farmers (farmer_name, phone, centre_id) VALUES (?, ?, ?)'
    : 'INSERT INTO farmers (farmer_name, phone) VALUES (?, ?)';
  const params = centre_id ? [farmer_name, phone, centre_id] : [farmer_name, phone];

  db.query(sql, params, (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ message: 'A farmer with this phone number already exists.' });
      }
      return res.status(500).json({ message: 'Failed to register farmer in MaziwaHub.' });
    }

    res.status(201).json({
      message: 'Farmer registered successfully.',
      farmer_id: result.insertId,
      farmer_name,
      phone
    });
  });
};

// 3. List one farmer's deliveries (paginated): GET /api/farmers/:farmerId/deliveries?page=1&limit=5
const getFarmerDeliveries = (req, res) => {
  const { farmerId } = req.params;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 5);
  const offset = (page - 1) * limit;

  // Verify farmer exists in Elgon Valley Dairy Cooperative
  db.query('SELECT * FROM farmers WHERE farmer_id = ?', [farmerId], (err, farmerRows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error while looking up farmer.' });
    }

    if (farmerRows.length === 0) {
      return res.status(404).json({ message: `Farmer ${farmerId} not found.` });
    }

    // Count total deliveries for Next/Previous pagination
    db.query(
      'SELECT COUNT(*) AS total FROM deliveries WHERE farmer_id = ?',
      [farmerId],
      (countErr, countRows) => {
        if (countErr) {
          return res.status(500).json({ message: 'Failed to count farmer deliveries.' });
        }

        const totalRecords = countRows[0].total;
        const totalPages = Math.max(1, Math.ceil(totalRecords / limit));

        // Fetch 5 rows at a time
        db.query(
          `SELECT * FROM deliveries
           WHERE farmer_id = ?
           ORDER BY delivery_date DESC, delivery_id DESC
           LIMIT ? OFFSET ?`,
          [farmerId, limit, offset],
          (delErr, deliveries) => {
            if (delErr) {
              return res.status(500).json({ message: 'Failed to load farmer deliveries.' });
            }

            res.status(200).json({
              farmer: farmerRows[0],
              page,
              limit,
              totalRecords,
              totalPages,
              deliveries
            });
          }
        );
      }
    );
  });
};

// 4. Correct the litres on a delivery: PATCH /api/deliveries/:deliveryId
const updateDeliveryLitres = (req, res) => {
  const { deliveryId } = req.params;
  const { litres } = req.body;

  if (litres === undefined || litres === null || litres === '' || Number(litres) <= 0) {
    return res.status(400).json({
      message: 'Valid litres greater than 0 are required to update a delivery.'
    });
  }

  db.query(
    'UPDATE deliveries SET litres = ? WHERE delivery_id = ?',
    [Number(litres), deliveryId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Database error while updating delivery.' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: `Delivery ${deliveryId} not found.` });
      }

      res.status(200).json({
        message: 'Delivery litres updated successfully.',
        delivery_id: Number(deliveryId),
        litres: Number(litres)
      });
    }
  );
};

// 5. Remove a delivery entered by mistake: DELETE /api/deliveries/:deliveryId
const deleteDelivery = (req, res) => {
  const { deliveryId } = req.params;

  db.query(
    'DELETE FROM deliveries WHERE delivery_id = ?',
    [deliveryId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Database error while deleting delivery.' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: `Delivery ${deliveryId} not found.` });
      }

      res.status(200).json({
        message: `Delivery ${deliveryId} removed successfully.`
      });
    }
  );
};

module.exports = {
  addFarmer,
  getFarmerDeliveries,
  updateDeliveryLitres,
  deleteDelivery
};