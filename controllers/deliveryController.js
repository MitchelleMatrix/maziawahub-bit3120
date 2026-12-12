const deliveries = [];

function getDeliveries(req, res) {
  res.status(200).json(deliveries);
}

function createDelivery(req, res) {
  const { farmerId, litres } = req.body;

  if (!farmerId || typeof litres !== 'number' || litres <= 0) {
    return res.status(400).json({
      error: 'Invalid delivery: farmerId is required and litres must be greater than 0'
    });
  }

  const newDelivery = { farmerId, litres };
  deliveries.push(newDelivery);
  return res.status(201).json({
    message: 'Delivery saved',
    delivery: newDelivery
  });
}

module.exports = {
  getDeliveries,
  createDelivery
};