import React, { useState, useRef, useEffect } from 'react';
import { FaRobot, FaPaperPlane, FaTimes, FaChevronDown, FaCamera } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';

const Chatbot = ({ getCanvasImage }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'model', text: 'Hi! I am your AI assistant. Ask me anything about thumbnails or ask for a design tip!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [aspectRatio, setAspectRatio] = useState('16:9');
    const [showRatioMenu, setShowRatioMenu] = useState(false);
    const [includeCanvas, setIncludeCanvas] = useState(false);
    const messagesEndRef = useRef(null);

    const aspectRatios = ['16:9', '9:16', '1:1', '4:3'];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            let image = null;
            if (includeCanvas && getCanvasImage) {
                image = await getCanvasImage();
            }

            // Filter out the initial welcome message to ensure history starts with user
            const history = messages.slice(1).map(m => ({
                role: m.role,
                parts: [{ text: m.text }]
            }));

            // Include aspect ratio in the message context
            const messageWithContext = `[Aspect Ratio: ${aspectRatio}] ${input}`;

            const res = await api.post('/gemini/chat', { message: messageWithContext, history, image });
            setMessages(prev => [...prev, { role: 'model', text: res.data.text }]);
        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again later.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 w-80 h-96 rounded-2xl shadow-2xl overflow-hidden flex flex-col mb-4 transition-colors"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 flex justify-between items-center text-white shadow-md relative z-10">
                            <h3 className="font-bold flex items-center text-sm"><FaRobot className="mr-2" /> AI Assistant</h3>

                            <div className="flex items-center space-x-2">
                                {/* Aspect Ratio Selector */}
                                <div className="relative">
                                    <button
                                        onClick={() => setShowRatioMenu(!showRatioMenu)}
                                        className="flex items-center text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded transition"
                                    >
                                        {aspectRatio} <FaChevronDown className="ml-1 text-[10px]" />
                                    </button>

                                    <AnimatePresence>
                                        {showRatioMenu && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-700 rounded shadow-lg overflow-hidden w-20 border border-gray-200 dark:border-gray-600"
                                            >
                                                {aspectRatios.map(ratio => (
                                                    <button
                                                        key={ratio}
                                                        onClick={() => {
                                                            setAspectRatio(ratio);
                                                            setShowRatioMenu(false);
                                                        }}
                                                        className={`block w-full text-left px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 ${aspectRatio === ratio ? 'bg-blue-50 dark:bg-blue-900/30 font-bold text-blue-600 dark:text-blue-400' : ''}`}
                                                    >
                                                        {ratio}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <button onClick={() => setIsOpen(false)} className="hover:text-gray-200"><FaTimes /></button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-gray-900/50 transition-colors" onClick={() => setShowRatioMenu(false)}>
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-tr-none'
                                        : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {loading && <div className="text-gray-400 text-xs italic">Thinking...</div>}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex items-center transition-colors space-x-2">
                            <button
                                type="button"
                                onClick={() => setIncludeCanvas(!includeCanvas)}
                                className={`p-2 rounded-full transition ${includeCanvas ? 'text-blue-500 bg-blue-100 dark:bg-blue-900/30' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                title="Include Canvas Image"
                            >
                                <FaCamera />
                            </button>
                            <div className="flex-1 flex bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask..."
                                    className="flex-1 bg-transparent text-gray-800 dark:text-white px-3 py-2 text-sm focus:outline-none"
                                />
                            </div>
                            <button type="submit" disabled={loading} className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 shadow-md">
                                <FaPaperPlane className="text-sm" />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <motion.button
                id="chatbot-toggle-btn"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 w-14 h-14 rounded-full flex items-center justify-center text-white text-2xl shadow-lg shadow-purple-500/30"
            >
                {isOpen ? <FaTimes /> : <FaRobot />}
            </motion.button>
        </div>
    );
};

export default Chatbot;
