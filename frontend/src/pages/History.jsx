import React, { useState, useEffect } from 'react';
import { FaHistory, FaClock } from 'react-icons/fa';
// import api from '../api'; // Uncomment when API is ready

const History = () => {
    // Mock Data
    const [history, setHistory] = useState([
        { _id: '1', prompt: 'Futuristic Cyberpunk City with Neon lights', timestamp: new Date().toISOString() },
        { _id: '2', prompt: 'Minecraft Survival Games Thumbnail', timestamp: new Date(Date.now() - 86400000).toISOString() },
        { _id: '3', prompt: 'Top 10 Tech Gadgets 2024', timestamp: new Date(Date.now() - 172800000).toISOString() }
    ]);

    return (
        <div className="pt-24 px-4 md:px-12 min-h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-white transition-colors">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold mb-8 flex items-center"><FaHistory className="mr-3 text-blue-500" /> Prompt History</h1>

                <div className="space-y-4">
                    {history.map((item) => (
                        <div key={item._id} className="bg-gray-50 dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition shadow-lg flex justify-between items-center group">
                            <div>
                                <p className="text-lg font-medium text-gray-700 dark:text-gray-200 group-hover:text-black dark:group-hover:text-white transition">{item.prompt}</p>
                                <p className="text-sm text-gray-500 mt-1 flex items-center"><FaClock className="mr-2" /> {new Date(item.timestamp).toLocaleString()}</p>
                            </div>
                            <button className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-blue-600 hover:text-white rounded-lg text-sm transition shadow-sm">
                                Reuse
                            </button>
                        </div>
                    ))}
                </div>

                {history.length === 0 && (
                    <div className="text-center text-gray-500 mt-20">
                        <p>No history found. Start creating!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default History;
