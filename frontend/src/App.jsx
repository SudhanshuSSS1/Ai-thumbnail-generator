import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Projects from './pages/Projects';
import { ThemeProvider } from './context/ThemeContext';

// Private Route Wrapper
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};
const Home = () => (
  <div className="pt-20 min-h-screen flex items-center justify-center text-gray-800 dark:text-white bg-white dark:bg-gray-900 transition-colors">
    <div className="text-center">
      <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">AI Thumbnail Generator</h1>
      <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">Create stunning thumbnails in seconds with AI.</p>
      <a href="/signup" className="px-8 py-3 bg-blue-600 text-white rounded-full text-lg font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-500/30">Get Started</a>
    </div>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Navbar />
        <div className="pt-16"> {/* Adjust padding to account for fixed Navbar */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            {/* Protected Routes */}
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
            <Route path="/projects" element={<PrivateRoute><Projects /></PrivateRoute>} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
