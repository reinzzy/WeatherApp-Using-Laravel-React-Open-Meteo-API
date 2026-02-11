import { motion } from 'framer-motion';
import { WiDaySunny, WiCloudy, WiRain, WiSnow, WiThunderstorm, WiFog } from 'react-icons/wi';

const getWeatherIcon = (weatherId) => {
    if (weatherId >= 200 && weatherId < 300) return <WiThunderstorm size={64} />;
    if (weatherId >= 300 && weatherId < 500) return <WiRain size={64} />;
    if (weatherId >= 500 && weatherId < 600) return <WiRain size={64} />;
    if (weatherId >= 600 && weatherId < 700) return <WiSnow size={64} />;
    if (weatherId >= 700 && weatherId < 800) return <WiFog size={64} />;
    if (weatherId === 800) return <WiDaySunny size={64} />;
    return <WiCloudy size={64} />;
};

const WeatherCard = ({ weather }) => {
    if (!weather) return null;

    const { name, sys, main, weather: details, wind } = weather;
    const temp = Math.round(main.temp);
    const description = details[0].description;
    const icon = getWeatherIcon(details[0].id);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20 text-white w-full max-w-md mt-8"
        >
            <div className="text-center">
                <h2 className="text-3xl font-bold">{name}, {sys.country}</h2>
                <div className="flex justify-center my-4">
                    {icon}
                </div>
                <p className="text-6xl font-thin">{temp}°C</p>
                <p className="text-xl capitalize mt-2">{description}</p>
            </div>

            <div className="flex justify-between mt-8 text-sm">
                <div className="text-center">
                    <p className="font-semibold">Humidity</p>
                    <p>{main.humidity}%</p>
                </div>
                <div className="text-center">
                    <p className="font-semibold">Wind Speed</p>
                    <p>{wind.speed} m/s</p>
                </div>
                <div className="text-center">
                    <p className="font-semibold">Pressure</p>
                    <p>{main.pressure} hPa</p>
                </div>
            </div>
        </motion.div>
    );
};

export default WeatherCard;
