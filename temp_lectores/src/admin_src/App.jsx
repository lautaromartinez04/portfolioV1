import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import RealTimeDashboard from './pages/RealTimeDashboard';
import ReadersList from './pages/ReadersList';
import ActiveVideos from './pages/ActiveVideos';
import './App.css';

function App() {
  return (
    <BrowserRouter basename="/admin">
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<RealTimeDashboard />} />
          <Route path="readers" element={<ReadersList />} />
          <Route path="videos" element={<ActiveVideos />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
