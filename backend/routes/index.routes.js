const express = require('express');
const productRoutes = require('./product.routes.js');
const userRoutes = require('./user.routes');
const orderRoutes = require('./order.routes');
const weatherRoutes = require('./weather.routes');
const router = express.Router();


router.use('/orders', orderRoutes);
router.use('/products', productRoutes);
router.use('/users', userRoutes);
router.use('/weather', weatherRoutes);

module.exports = router;
