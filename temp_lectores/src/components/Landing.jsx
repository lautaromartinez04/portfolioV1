import React from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
    const navigate = useNavigate();

    const btnStyle = {
        padding: '2rem',
        fontSize: '2rem',
        borderRadius: '16px',
        border: 'none',
        cursor: 'pointer',
        color: 'white',
        fontWeight: 'bold',
        transition: 'transform 0.2s',
        minWidth: '300px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem'
    };

    return (
        <div style={{
            width: '100vw',
            height: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '3rem'
        }}>
            <h1 style={{ color: 'white', fontSize: '3.5rem', marginBottom: '2rem' }}>App Lectores Demo (Refinado)</h1>

            <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                    onClick={() => navigate('/admin')}
                    style={{ ...btnStyle, background: 'linear-gradient(to right, #3b82f6, #2563eb)' }}
                    onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <span style={{ fontSize: '4rem' }}>🖥️</span>
                    Ver Admin
                </button>

                <button
                    onClick={() => navigate('/reader')}
                    style={{ ...btnStyle, background: 'linear-gradient(to right, #10b981, #059669)' }}
                    onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <span style={{ fontSize: '4rem' }}>📱</span>
                    Ver Lector
                </button>
            </div>

            <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '2rem' }}>
                Versión Web - Datos Simulados
            </p>
        </div>
    );
};

export default Landing;
