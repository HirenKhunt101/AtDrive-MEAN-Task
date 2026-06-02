const axios = require('axios');

// Simple in-memory cache
const cache = new Map();
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * @desc Get weather data for a city
 * @route GET /api/weather?city=CityName
 */
const getWeather = asyncHandler(async (req, res) => {
  const { city } = req.query;

  if (!city) {
    throw new ApiError(400, 'City query parameter is required', []);
  }

  const cacheKey = city.toLowerCase();

  // Check cache
  if (cache.has(cacheKey)) {
    const cached = cache.get(cacheKey);

    if (Date.now() - cached.timestamp < CACHE_DURATION) {
      return res.status(200).json({
        success: true,
        cached: true,
        data: cached.data,
      });
    }

    cache.delete(cacheKey);
  }

  // Step 1: Get latitude & longitude from city name
  const geoResponse = await axios.get(
    'https://geocoding-api.open-meteo.com/v1/search',
    {
      params: {
        name: city,
        count: 1,
      },
    }
  );
  if (
    !geoResponse.data.results ||
    geoResponse.data.results.length === 0
  ) {
    throw new ApiError(404, 'City not found', []);
  }

  const location = geoResponse.data.results[0];

  // Step 2: Fetch weather data
  const weatherResponse = await axios.get(
    'https://api.open-meteo.com/v1/forecast',
    {
      params: {
        latitude: location.latitude,
        longitude: location.longitude,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'pressure_msl',
          'wind_speed_10m',
          'weather_code',
        ].join(','),
      },
    }
  );

  const current = weatherResponse.data.current;

  const weatherData = {
    city: location.name,
    country: location.country,
    latitude: location.latitude,
    longitude: location.longitude,
    temperature: Math.round(current.temperature_2m),
    feels_like: Math.round(current.apparent_temperature),
    humidity: current.relative_humidity_2m,
    pressure: current.pressure_msl,
    wind_speed: current.wind_speed_10m,
    weather_code: current.weather_code,
    isMock: false,
  };

  // Store cache
  cache.set(cacheKey, {
    data: weatherData,
    timestamp: Date.now(),
  });

  return res.status(200).json({
    success: true,
    cached: false,
    data: weatherData,
  });
});

module.exports = { getWeather };