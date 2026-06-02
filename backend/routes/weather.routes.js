const express = require('express');
const { getWeather } = require('../controllers/weather.controller');

const router = express.Router();

// GET /api/weather?city=CityName - Get weather data
router.get('/', getWeather);

module.exports = router;
