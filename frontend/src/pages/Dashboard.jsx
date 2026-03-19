import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Chatbot from '../components/Chatbot';
import { FaImage, FaFont, FaDownload, FaMagic, FaSave, FaChevronDown, FaLayerGroup } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import { toPng } from 'html-to-image';

const Dashboard = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    const [isGenerating, setIsGenerating] = useState(false);
    const [canvasState, setCanvasState] = useState({
        bg: 'bg-white',
        texts: [], // Changed from single text string to array of objects
        image: null,
        svg: null
    });
    const [draggingId, setDraggingId] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [aspectRatio, setAspectRatio] = useState('16:9');
    const [showRatioMenu, setShowRatioMenu] = useState(false);

    const [showPromptBar, setShowPromptBar] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [showTemplates, setShowTemplates] = useState(false);
    const [templates, setTemplates] = useState([]);
    const [loadingTemplates, setLoadingTemplates] = useState(false);


    const aspectRatios = [
        { label: '16:9', desc: 'YouTube', dims: '1280 x 720 px', class: 'aspect-video w-full max-w-4xl' },
        { label: '9:16', desc: 'Shorts/TikTok', dims: '720 x 1280 px', class: 'aspect-[9/16] h-[75vh] w-auto' },
        { label: '1:1', desc: 'Instagram', dims: '1080 x 1080 px', class: 'aspect-square h-[75vh] w-auto' },
        { label: '4:3', desc: 'Standard', dims: '1024 x 768 px', class: 'aspect-[4/3] h-[75vh] w-auto' }
    ];

    const currentRatio = aspectRatios.find(r => r.label === aspectRatio) || aspectRatios[0];
    const fileInputRef = useRef(null);
    const canvasRef = useRef(null);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setCanvasState(prev => ({
                    ...prev,
                    image: event.target.result
                    // texts: [] // Don't clear texts when image is uploaded
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAIGen = () => {
        setShowPromptBar(!showPromptBar);
    };

    const submitGen = async (e) => {
        e.preventDefault();
        if (!prompt.trim()) return;

        setIsGenerating(true);
        setShowPromptBar(false);
        try {
            const res = await api.post('/gemini/generate-thumbnail', { prompt });
            setCanvasState(prev => ({
                ...prev,
                svg: res.data.svg,
                image: null, // Clear image if using SVG
                texts: []
            }));
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 401) {
                alert("Session expired. Please login again.");
                navigate('/login');
            } else {
                setCanvasState(prev => ({ ...prev, texts: [{ id: Date.now(), content: 'Error generating thumbnail', x: 50, y: 50, color: 'red', fontSize: 24 }] }));
            }
        } finally {
            setIsGenerating(false);
            setPrompt('');
        }
    };

    const handleTextTool = () => {
        const newText = {
            id: Date.now(),
            content: 'Double click to edit',
            x: 50, // Default percentage or pixels. Let's use percentage for responsiveness if possible, or pixels.
            y: 50,
            color: 'black',
            fontSize: 24
        };
        setCanvasState(prev => ({
            ...prev,
            texts: [...(prev.texts || []), newText]
            // svg: null, // Optional: keep or clear SVG? Let's keep for overlay
            // image: null // Don't clear image
        }));
    };

    const handleMouseDown = (e, id) => {
        e.stopPropagation();
        const textObj = canvasState.texts.find(t => t.id === id);
        if (!textObj) return;

        // Calculate offset based on mouse position relative to the element (simplified)
        // For a smoother drag, we might need ref, but simple state update works for now
        setDraggingId(id);
        // We'll update x/y directly in mouseMove relative to canvas
    };

    const handleMouseMove = (e) => {
        if (!draggingId) return;

        // This assumes the parent container is the reference frame. 
        // We need the bounding rect of the container to calculate relative position.
        const container = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - container.left) / container.width) * 100;
        const y = ((e.clientY - container.top) / container.height) * 100;

        setCanvasState(prev => ({
            ...prev,
            texts: prev.texts.map(t => t.id === draggingId ? { ...t, x, y } : t)
        }));
    };

    const handleMouseUp = () => {
        setDraggingId(null);
    };

    const handleTemplatesTool = async () => {
        setShowTemplates(true);
        if (templates.length === 0) {
            setLoadingTemplates(true);
            try {
                const res = await api.get('/templated/templates');
                setTemplates(res.data || []);
            } catch (err) {
                console.error("Failed to fetch templates", err);
                if (err.response && err.response.status === 401) {
                    // Optional: silent fail or redirect? Let's redirect to be safe
                    // navigate('/login'); 
                    // Actually for a tool, maybe just alert
                }
            } finally {
                setLoadingTemplates(false);
            }
        }
    };

    const getCanvasImage = async () => {
        if (canvasRef.current) {
            try {
                // Use html-to-image to capture the element, works better with modern CSS
                const dataUrl = await toPng(canvasRef.current, { cacheBust: true });
                return dataUrl;
            } catch (error) {
                console.error("Error capturing canvas:", error);
                return null;
            }
        }
        return null;
    };

    return (
        <div className="pt-20 min-h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-white flex flex-col md:flex-row h-screen overflow-hidden transition-colors">
            {/* Prompt Bar Overlay */}
            <AnimatePresence>
                {showPromptBar && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-lg px-4"
                    >
                        <form onSubmit={submitGen} className="bg-white dark:bg-gray-800 shadow-2xl rounded-xl p-2 flex items-center border border-purple-500/30">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg mr-2">
                                <FaMagic className="text-purple-600 dark:text-purple-400" />
                            </div>
                            <input
                                autoFocus
                                type="text"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Describe your thumbnail (e.g. 'Minecraft survival mode')..."
                                className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium"
                            />
                            <button
                                type="submit"
                                disabled={isGenerating || !prompt.trim()}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg hover:shadow-purple-500/25 transition disabled:opacity-50"
                            >
                                Generate
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Sidebar Toolbar */}
            <div className="w-full md:w-20 bg-gray-100 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex md:flex-col items-center py-4 space-x-4 md:space-x-0 md:space-y-6 z-10 overflow-x-auto md:overflow-visible px-4 md:px-0 transition-colors">
                <ToolButton
                    id="ai-gen-btn"
                    icon={isGenerating ? <div className="animate-spin text-purple-500"><FaMagic /></div> : <FaMagic />}
                    label="AI Gen"
                    onClick={handleAIGen}
                    disabled={isGenerating}
                />
                <ToolButton id="text-tool-btn" icon={<FaFont />} label="Text" onClick={handleTextTool} />
                <ToolButton
                    id="image-tool-btn"
                    icon={<FaImage />}
                    label="Image"
                    onClick={() => fileInputRef.current.click()}
                />
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                />
                <div className="flex-grow"></div>
                <ToolButton id="templates-btn" icon={<FaLayerGroup />} label="Templates" onClick={handleTemplatesTool} />
                <ToolButton id="save-btn" icon={<FaSave />} label="Save" />
                <ToolButton id="export-btn" icon={<FaDownload />} label="Export" />
            </div>

            {/* Main Canvas Area */}
            <div className="flex-1 bg-gray-200 dark:bg-gray-950 flex items-center justify-center relative p-8 transition-all duration-300">
                {/* Canvas Placeholder */}
                <div
                    ref={canvasRef}
                    className={`${currentRatio.class} ${canvasState.bg} shadow-2xl rounded-lg flex items-center justify-center text-gray-400 border-4 border-dashed border-gray-400 dark:border-gray-700 relative overflow-hidden group transition-all duration-500`}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    {/* Background Grid Pattern */}
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                    {canvasState.image && (
                        <img src={canvasState.image} alt="Uploaded" className="absolute inset-0 w-full h-full object-contain" />
                    )}

                    {canvasState.svg && (
                        <div
                            className="absolute inset-0 w-full h-full"
                            dangerouslySetInnerHTML={{ __html: canvasState.svg }}
                        />
                    )}

                    {canvasState.texts && canvasState.texts.map((textItem) => (
                        <div
                            key={textItem.id}
                            style={{
                                position: 'absolute',
                                left: `${textItem.x}%`,
                                top: `${textItem.y}%`,
                                transform: 'translate(-50%, -50%)',
                                cursor: draggingId === textItem.id ? 'grabbing' : 'grab',
                                color: textItem.color,
                                fontSize: `${textItem.fontSize}px`,
                                fontWeight: 'bold'
                            }}
                            onMouseDown={(e) => handleMouseDown(e, textItem.id)}
                            className="z-50 select-none"
                        >
                            {textItem.content}
                        </div>
                    ))}

                    <div className="text-center z-10 pointer-events-none">
                        <p className={`text-3xl font-bold mb-2 ${canvasState.bg === 'bg-white' && !canvasState.image && !canvasState.svg ? 'text-gray-800' : 'text-white'} drop-shadow-lg`}>
                            {isGenerating ? 'AI is creating art...' : ''}
                        </p>
                        {!isGenerating && !canvasState.image && !canvasState.svg && (!canvasState.texts || canvasState.texts.length === 0) && <p className="text-sm">Drag and drop elements here or rely on AI</p>}
                    </div>
                </div>

                {/* Info Overlay / Ratio Selector */}
                <div className="absolute top-4 right-8 z-20">
                    <div className="relative">
                        <button
                            onClick={() => setShowRatioMenu(!showRatioMenu)}
                            className="bg-black/10 dark:bg-gray-800/80 backdrop-blur px-4 py-2 rounded-lg text-xs text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/10 flex items-center hover:bg-black/20 dark:hover:bg-gray-700/80 transition"
                        >
                            <span className="font-bold mr-2">{aspectRatio}</span>
                            <span>{currentRatio.dims}</span>
                            <FaChevronDown className="ml-2" />
                        </button>

                        <AnimatePresence>
                            {showRatioMenu && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                                >
                                    {aspectRatios.map((ratio) => (
                                        <button
                                            key={ratio.label}
                                            onClick={() => {
                                                setAspectRatio(ratio.label);
                                                setShowRatioMenu(false);
                                            }}
                                            className={`w-full text-left px-4 py-3 text-sm flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-700 transition ${aspectRatio === ratio.label ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}
                                        >
                                            <span className="font-bold">{ratio.label}</span>
                                            <span className="text-xs opacity-70">{ratio.desc}</span>
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>


            {/* Templates Modal/Panel */}
            <AnimatePresence>
                {showTemplates && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowTemplates(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl h-[70vh] flex flex-col overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                                <h3 className="font-bold text-lg text-gray-800 dark:text-white flex items-center">
                                    <FaLayerGroup className="mr-2 text-purple-500" />
                                    Your Templates
                                </h3>
                                <button onClick={() => setShowTemplates(false)} className="text-gray-500 hover:text-red-500 transition">
                                    <FaChevronDown className="transform rotate-180" /> Close
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900/30">
                                {loadingTemplates ? (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mb-4"></div>
                                        <p>Loading your templates...</p>
                                    </div>
                                ) : templates.length > 0 ? (
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {templates.map((tpl) => (
                                            <div key={tpl.id} className="group relative aspect-video bg-gray-200 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-purple-500 transition">
                                                <img src={tpl.thumbnail || 'https://via.placeholder.com/300x169?text=No+Preview'} alt="Template" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white font-bold">
                                                    Use Template
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 p-8">
                                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-4">
                                            <FaLayerGroup className="text-4xl text-gray-300" />
                                        </div>
                                        <h4 className="text-lg font-bold mb-2">No Templates Found</h4>
                                        <p className="max-w-xs mb-6">You haven't created any templates yet. Valid templates from your Templated.io account will appear here.</p>
                                        <a
                                            href="https://templated.io/dashboard"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition shadow-lg"
                                        >
                                            Go to Templated.io
                                        </a>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Right Sidebar - Properties */}
            <div className="w-full md:w-72 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 p-4 hidden lg:block overflow-y-auto">
                <h3 className="text-lg font-bold mb-4 text-purple-600 dark:text-purple-400">Properties</h3>
                <div className="space-y-6">
                    <div>
                        <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase">Background</label>
                        <div className="flex space-x-2">
                            <div className="w-8 h-8 rounded-full bg-red-500 cursor-pointer border-2 border-transparent hover:border-white"></div>
                            <div className="w-8 h-8 rounded-full bg-blue-500 cursor-pointer border-2 border-transparent hover:border-white"></div>
                            <div className="w-8 h-8 rounded-full bg-green-500 cursor-pointer border-2 border-transparent hover:border-white"></div>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-yellow-500 cursor-pointer border-2 border-transparent hover:border-white"></div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase">AI Analysis</label>
                        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded text-sm text-gray-700 dark:text-gray-300">
                            Select an element or ask the Chatbot to analyze your design.
                        </div>
                    </div>
                </div>
            </div>

            <Chatbot getCanvasImage={getCanvasImage} />
        </div >
    );
};

const ToolButton = ({ icon, label, onClick, disabled, id }) => (
    <button
        id={id}
        onClick={onClick}
        disabled={disabled}
        className={`flex flex-col items-center justify-center text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition w-12 group ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
        <div className="text-xl mb-1 group-hover:scale-110 transition-transform">{icon}</div>
        <span className="text-[10px] uppercase font-bold tracking-tight">{label}</span>
    </button>
);

export default Dashboard;
