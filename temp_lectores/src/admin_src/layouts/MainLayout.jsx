import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTv, faClapperboard, faChartLine } from '@fortawesome/free-solid-svg-icons';
import './MainLayout.css';

const MainLayout = () => {
    return (
        <div className="main-layout">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>App Lectores</h2>
                </div>
                <nav className="sidebar-nav">
                    <NavLink to="/admin" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <FontAwesomeIcon icon={faChartLine} className="nav-icon" /> Dashboard
                    </NavLink>
                    <NavLink to="/admin/readers" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <FontAwesomeIcon icon={faTv} className="nav-icon" /> Visores
                    </NavLink>
                    <NavLink to="/admin/videos" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <FontAwesomeIcon icon={faClapperboard} className="nav-icon" /> Videos
                    </NavLink>
                </nav>
                <div style={{ padding: '1rem', marginTop: 'auto' }}>
                    <button
                        onClick={() => window.location.hash = '#/'}
                        style={{
                            width: '100%',
                            padding: '10px',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: 'white',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px'
                        }}
                    >
                        <span>⬅</span> Volver al Menú
                    </button>
                </div>
            </aside>
            <main className="content-area">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
