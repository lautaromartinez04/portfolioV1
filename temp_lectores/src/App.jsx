import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Landing from './components/Landing';
import ReaderScreen from './components/ReaderScreen';
import MainLayout from './admin_src/layouts/MainLayout';
import RealTimeDashboard from './admin_src/pages/RealTimeDashboard';
import ReadersList from './admin_src/pages/ReadersList';
import ActiveVideos from './admin_src/pages/ActiveVideos';
import './App.css';

// Wrapper for Reader to force configuration
const ReaderWrapper = () => {
  // Force mock config on mount
  useEffect(() => {
    const mockConfig = JSON.stringify({ ip: 'SERVIDOR-DEMO', port: '8000' });
    localStorage.setItem('api_config', mockConfig);
    if (!localStorage.getItem('device_id')) {
      localStorage.setItem('device_id', '1');
    }
  }, []);

  // We can just render ReaderScreen directly with a hardcoded ID if we want instant load
  // But ReaderScreen expects deviceId prop or uses localStorage?
  // Looking at ReaderScreen: props: { deviceId, onReset... }
  // It also tries to manage its own state.
  // Let's pass the ID '1' (Demo Lector 1)

  return (
    <ReaderScreen
      deviceId="1"
      onResetDevice={() => console.log("Reset disabled in Demo")}
      onResetServer={() => console.log("Reset disabled in Demo")}
    />
  );
};

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/reader" element={<ReaderWrapper />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<MainLayout />}>
          <Route index element={<RealTimeDashboard />} />
          <Route path="readers" element={<ReadersList />} />
          <Route path="videos" element={<ActiveVideos />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
