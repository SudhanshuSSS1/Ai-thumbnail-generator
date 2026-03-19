import React, { useState } from 'react';
import { FaFolder, FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Projects = () => {
    // Mock Data
    const [projects, setProjects] = useState([
        { _id: '1', title: 'Cyberpunk City', thumbnailUrl: 'https://via.placeholder.com/320x180/1a1a1a/ffffff?text=Cyberpunk', updatedAt: new Date().toISOString() },
        { _id: '2', title: 'Minecraft Ep 1', thumbnailUrl: 'https://via.placeholder.com/320x180/2ecc71/ffffff?text=Minecraft', updatedAt: new Date(Date.now() - 86400000).toISOString() }
    ]);

    return (
        <div className="pt-24 px-4 md:px-12 min-h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-white transition-colors">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold flex items-center"><FaFolder className="mr-3 text-purple-600 dark:text-purple-400" /> Your Projects</h1>
                    <Link to="/dashboard" className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-full font-semibold text-white transition shadow-lg">
                        + New Project
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {projects.map((project) => (
                        <div key={project._id} className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-purple-500 transition shadow-xl group">
                            <div className="h-40 bg-gray-100 dark:bg-gray-900 relative overflow-hidden">
                                <img src={project.thumbnailUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-4 text-white">
                                    <button className="p-3 bg-blue-600 rounded-full hover:bg-blue-700 transition"><FaEdit /></button>
                                    <button className="p-3 bg-red-600 rounded-full hover:bg-red-700 transition"><FaTrash /></button>
                                </div>
                            </div>
                            <div className="p-5">
                                <h3 className="text-xl font-bold mb-1 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">{project.title}</h3>
                                <p className="text-xs text-gray-500">Last edited: {new Date(project.updatedAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Projects;
