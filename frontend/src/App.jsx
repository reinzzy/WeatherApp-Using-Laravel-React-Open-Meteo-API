import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import './index.css';

const App = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [bgClass, setBgClass] = useState('from-blue-400 to-blue-600');

  const updateBackground = (weatherId) => {
    if (!weatherId) return 'from-blue-400 to-blue-600';
    if (weatherId >= 200 && weatherId < 300) return 'from-gray-700 to-gray-900'; // Thunderstorm
    if (weatherId >= 300 && weatherId < 600) return 'from-gray-600 to-blue-800'; // Drizzle/Rain
    if (weatherId >= 600 && weatherId < 700) return 'from-blue-100 to-white'; // Snow
    if (weatherId >= 700 && weatherId < 800) return 'from-gray-400 to-gray-600'; // Atmosphere
    if (weatherId === 800) return 'from-blue-400 to-orange-300'; // Clear
    return 'from-blue-300 to-gray-400'; // Clouds
  };

  const fetchWeather = async (city) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`http://localhost:8000/api/weather`, {
        params: { city }
      });
      setWeather(response.data);
      setBgClass(updateBackground(response.data.weather[0].id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch weather data');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByCoords = async (lat, lon) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`http://localhost:8000/api/weather`, {
        params: { lat, lon }
      });
      setWeather(response.data);
      setBgClass(updateBackground(response.data.weather[0].id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        fetchWeatherByCoords(latitude, longitude);
      }, (error) => {
        console.error("Geolocation error:", error);
        // Fallback to default city if geolocation fails
        fetchWeather('Jakarta');
      });
    } else {
      fetchWeather('Jakarta');
    }
  }, []);

  return (
    <AnimatePresence mode='wait'>
      <motion.div
        key={bgClass}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1 }}
        className={`min-h-screen flex flex-col items-center justify-center bg-gradient-to-br ${bgClass} p-4 transition-colors duration-1000`}
      >
        <h1 className="text-4xl font-bold text-white mb-8 drop-shadow-md">Weather App</h1>

        <SearchBar onSearch={fetchWeather} />

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 text-white text-xl"
          >
            Loading...
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 text-red-200 bg-red-500/20 backdrop-blur-md px-6 py-4 rounded-xl border border-red-400"
          >
            {error}
          </motion.div>
        )}

        {!loading && !error && weather && <WeatherCard weather={weather} />}
      </motion.div>
    </AnimatePresence>
  );
};

export default App;
