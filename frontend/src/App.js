import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { AuthProvider, useAuth } from "./AuthContext";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./IntelligentDashboard";
import TaskManager from "./TaskManager";
import Projects from "./Projects";
import ProjectKanban from "./ProjectKanban";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Configure axios defaults
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-50">
        <div className="animate-pulse text-purple-600">Loading...</div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

// Public Route Component (redirect to dashboard if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-50">
        <div className="animate-pulse text-purple-600">Loading...</div>
      </div>
    );
  }
  
  return user ? <Navigate to="/dashboard" /> : children;
};

function AppRoutes({ theme, setTheme }) {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login theme={theme} setTheme={setTheme} />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Register theme={theme} setTheme={setTheme} />
        </PublicRoute>
      } />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard theme={theme} setTheme={setTheme} />
        </ProtectedRoute>
      } />
      <Route path="/tasks" element={
        <ProtectedRoute>
          <TaskManager theme={theme} setTheme={setTheme} />
        </ProtectedRoute>
      } />
      <Route path="/projects" element={
        <ProtectedRoute>
          <Projects theme={theme} setTheme={setTheme} />
        </ProtectedRoute>
      } />
      <Route path="/projects/:projectId" element={
        <ProtectedRoute>
          <ProjectKanban theme={theme} setTheme={setTheme} />
        </ProtectedRoute>
      } />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

function App() {
  const [theme, setTheme] = useState('theme-ethereal');

  return (
    <div className={`App min-h-screen ${theme}`}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes theme={theme} setTheme={setTheme} />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;