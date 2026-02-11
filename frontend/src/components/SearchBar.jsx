import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaSearch } from 'react-icons/fa';

const SearchBar = ({ onSearch }) => {
    const [city, setCity] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (city.trim()) {
            onSearch(city);
            setCity('');
        }
    };

    return (
        <motion.form
            onSubmit={handleSubmit}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center w-full max-w-md bg-white/20 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-white/30"
        >
            <input
                type="text"
                placeholder="Search city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="flex-grow bg-transparent border-none outline-none text-white placeholder-white/70 px-2"
            />
            <button
                type="submit"
                className="p-2 text-white hover:text-gray-200 transition-colors"
            >
                <FaSearch />
            </button>
        </motion.form>
    );
};

export default SearchBar;
