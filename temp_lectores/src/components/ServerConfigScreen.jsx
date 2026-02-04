import React, { useState } from 'react';
import { fetch } from '../utils/mockFetch';

const ServerConfigScreen = ({ onSave }) => {
    const [ip, setIp] = useState('SERVIDOR-DEMO');
    const [port, setPort] = useState('8000');
    const [testing, setTesting] = useState(false);
    const [error, setError] = useState('');
    const [activeField, setActiveField] = useState('ip'); // 'ip' or 'port'

    const handleTest = async () => {
        setTesting(true);
        setError('');
        try {
            const res = await fetch(`http://${ip}:${port}/`, { method: 'GET' });
            if (res.ok) {
                // Success
            } else {
                throw new Error('Server reachable but returned error');
            }
            return true;
        } catch (err) {
            setError(`Cannot connect: ${err.message}`);
            return false;
        } finally {
            setTesting(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (await handleTest()) {
            onSave({ ip, port });
        }
    };

    const handleKeyPress = (key) => {
        const setter = activeField === 'ip' ? setIp : setPort;
        const currentVal = activeField === 'ip' ? ip : port;

        if (key === 'CLEAR') {
            setter('');
            return;
        }
        if (key === 'BACKSPACE') {
            setter(prev => prev.slice(0, -1));
            return;
        }
        // Prevent multiple dots if logic requires, but IP has multiple dots. Port shouldn't have dots.
        if (activeField === 'port' && key === '.') return;

        setter(prev => prev + key);
    };

    const KeypadButton = ({ label, value, width = '1fr' }) => (
        <button
            type="button"
            onClick={() => handleKeyPress(value)}
            style={{
                width: '100%',
                padding: '1rem',
                fontSize: '1.25rem',
                fontWeight: 'bold',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255, 255, 255, 0.15)',
                color: 'white',
                cursor: 'pointer',
                transition: 'background 0.2s',
                display: 'flex', justifyContent: 'center', alignItems: 'center'
            }}
            onMouseDown={(e) => e.preventDefault()} // Prevent focus loss from input
        >
            {label}
        </button>
    );

    return (
        <div style={{
            width: '100vw',
            height: '100vh',
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            fontFamily: 'Inter, sans-serif',
            gap: '1rem'
        }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '1rem', fontWeight: 'bold' }}>Server Configuration</h1>

            <div style={{ display: 'flex', gap: '2rem', flexDirection: 'row', alignItems: 'flex-start' }}>
                <form onSubmit={handleSave} style={{
                    background: 'rgba(255,255,255,0.05)',
                    padding: '2rem',
                    borderRadius: '16px',
                    backdropFilter: 'blur(10px)',
                    width: '350px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <div onClick={() => setActiveField('ip')}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: activeField === 'ip' ? '#60a5fa' : '#cbd5e1' }}>IP Address / Hostname</label>
                        <input
                            type="text"
                            value={ip}
                            onChange={e => setIp(e.target.value)}
                            onFocus={() => setActiveField('ip')}
                            placeholder="e.g. 192.168.1.100"
                            required
                            readOnly // Force use of keypad? Or allow typing? Let's allow typing but keypad also works.
                            style={{
                                width: '100%', padding: '0.75rem', borderRadius: '8px',
                                border: `2px solid ${activeField === 'ip' ? '#60a5fa' : 'rgba(255,255,255,0.2)'}`,
                                background: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    <div onClick={() => setActiveField('port')}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: activeField === 'port' ? '#60a5fa' : '#cbd5e1' }}>Port</label>
                        <input
                            type="text"
                            value={port}
                            onChange={e => setPort(e.target.value)}
                            onFocus={() => setActiveField('port')}
                            placeholder="e.g. 8000"
                            required
                            style={{
                                width: '100%', padding: '0.75rem', borderRadius: '8px',
                                border: `2px solid ${activeField === 'port' ? '#60a5fa' : 'rgba(255,255,255,0.2)'}`,
                                background: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    {error && (
                        <div style={{ color: '#f87171', fontSize: '0.9rem', background: 'rgba(239,68,68,0.1)', padding: '0.5rem', borderRadius: '4px' }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={testing}
                        style={{
                            padding: '1rem', borderRadius: '8px', border: 'none',
                            background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                            color: 'white', fontWeight: 'bold', cursor: 'pointer',
                            opacity: testing ? 0.7 : 1, marginTop: '1rem'
                        }}
                    >
                        {testing ? 'Testing Connection...' : 'Save & Connect'}
                    </button>
                    <div style={{ fontSize: '0.8rem', opacity: 0.5, textAlign: 'center' }}>
                        Selecciona un campo y usa el teclado numérico
                    </div>
                </form>

                {/* Keypad */}
                <div style={{
                    background: 'rgba(0,0,0,0.3)',
                    padding: '1.5rem',
                    borderRadius: '16px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.8rem',
                    width: '300px',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                        <KeypadButton key={num} label={num} value={String(num)} />
                    ))}
                    <KeypadButton label="." value="." />
                    <KeypadButton label="0" value="0" />
                    <KeypadButton label="⌫" value="BACKSPACE" />
                    <div style={{ gridColumn: '1 / -1', marginTop: '0.5rem' }}>
                        <button
                            type="button"
                            onClick={() => handleKeyPress('CLEAR')}
                            style={{
                                width: '100%', padding: '0.8rem', fontSize: '1rem', fontWeight: 'bold',
                                borderRadius: '8px', border: 'none',
                                background: 'rgba(239, 68, 68, 0.4)', color: 'white',
                                cursor: 'pointer'
                            }}
                        >
                            CLEAR
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServerConfigScreen;
