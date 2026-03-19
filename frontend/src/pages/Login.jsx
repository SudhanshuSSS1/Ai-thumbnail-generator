import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import { FaEnvelope, FaLock } from 'react-icons/fa';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', formData);
            localStorage.setItem('token', res.data.token);
            navigate('/dashboard'); // Will create this route later
        } catch (err) {
            console.error(err.response?.data?.msg || 'Login failed');
            alert(err.response?.data?.msg || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 overflow-hidden relative">
            {/* Background Animation 3D Video Placeholder */}
            <div className="absolute inset-0 z-0 opacity-50">
                <video autoPlay loop muted className="w-full h-full object-cover">
                    <source src="https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1610-large.mp4" type="video/mp4" />
                </video>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-xl z-10 w-full max-w-md border border-white/20"
            >
                <h2 className="text-3xl font-bold text-white mb-6 text-center">Welcome Back</h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative">
                        <FaEnvelope className="absolute top-4 left-4 text-gray-400" />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder-gray-400"
                            required
                        />
                    </div>
                    <div className="relative">
                        <FaLock className="absolute top-4 left-4 text-gray-400" />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder-gray-400"
                            required
                        />
                    </div>

                    <div className="flex justify-between items-center text-sm text-gray-300">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" className="form-checkbox text-blue-500 rounded bg-white/10 border-white/20" />
                            <span>Remember me</span>
                        </label>
                        <Link to="/forgot-password" className="hover:text-blue-400 transition">Forgot Password?</Link>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white font-semibold hover:from-blue-600 hover:to-purple-700 transition shadow-lg"
                    >
                        Login
                    </motion.button>
                </form>

                <p className="mt-8 text-center text-gray-400">
                    Don't have an account? <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-medium">Sign up</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Login;
