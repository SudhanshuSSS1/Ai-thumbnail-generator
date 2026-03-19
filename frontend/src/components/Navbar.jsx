import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSignOutAlt, FaMoon, FaSun, FaBars, FaTimes } from 'react-icons/fa';

import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
        setIsMenuOpen(false);
    };

    return (
        <nav className="bg-white/70 dark:bg-black/50 backdrop-blur-md border-b border-gray-200 dark:border-white/10 p-4 fixed w-full z-50 transition-colors">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                    AIThumb
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center space-x-6">
                    {token ? (
                        <>
                            <Link to="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">Create</Link>
                            <Link to="/history" className="text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">History</Link>
                            <Link to="/projects" className="text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">Projects</Link>
                            <button onClick={handleLogout} className="text-red-500 font-medium flex items-center space-x-1 hover:text-red-600 transition">
                                <FaSignOutAlt /> <span>Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">Login</Link>
                            <Link to="/signup" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-white transition">Sign Up</Link>
                        </>
                    )}

                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-yellow-400 hover:scale-110 transition-all border border-gray-200 dark:border-white/10"
                    >
                        {theme === 'dark' ? <FaSun /> : <FaMoon />}
                    </button>
                </div>

                {/* Mobile Icons Menu (Theme Toggle + Ham) */}
                <div className="md:hidden flex items-center space-x-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-yellow-400"
                    >
                        {theme === 'dark' ? <FaSun /> : <FaMoon />}
                    </button>
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="text-2xl text-gray-600 dark:text-gray-300"
                    >
                        {isMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {isMenuOpen && (
                <div className="md:hidden absolute top-full left-0 w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-4 space-y-4 shadow-xl transition-all duration-300 animate-in slide-in-from-top">
                    {token ? (
                        <>
                            <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="block text-gray-600 dark:text-gray-300 hover:text-blue-500">Create</Link>
                            <Link to="/history" onClick={() => setIsMenuOpen(false)} className="block text-gray-600 dark:text-gray-300 hover:text-blue-500">History</Link>
                            <Link to="/projects" onClick={() => setIsMenuOpen(false)} className="block text-gray-600 dark:text-gray-300 hover:text-blue-500">Projects</Link>
                            <button onClick={handleLogout} className="w-full text-left text-red-500 font-medium flex items-center space-x-2">
                                <FaSignOutAlt /> <span>Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block text-gray-600 dark:text-gray-300">Login</Link>
                            <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="block bg-blue-600 text-white px-4 py-2 rounded-lg text-center">Sign Up</Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
