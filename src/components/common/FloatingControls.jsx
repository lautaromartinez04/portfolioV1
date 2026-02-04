
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../../App.css';

export const FloatingControls = () => {
    const [showFloating, setShowFloating] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();
    const isSpanish = i18n.language.startsWith('es');

    const toggleLang = () => {
        const newLang = isSpanish ? 'en' : 'es';
        i18n.changeLanguage(newLang);
    };

    // Show on scroll > 300px
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 300) {
                setShowFloating(true);
            } else {
                setShowFloating(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Determine if we are on the main page
    const isMainPage = location.pathname === '/';

    return (
        <>
            {/* Back Button: Show ONLY if NOT on main page */}
            {!isMainPage && (
                <div
                    className={`floating-btn floating-back ${showFloating ? 'show' : ''}`}
                    onClick={() => navigate(-1)}
                    title={isSpanish ? "Volver" : "Back"}
                >
                    <i className="fas fa-arrow-left"></i>
                </div>
            )}

            {/* Translate Button: Show on ALL pages (per user request) */}
            <div
                className={`floating-btn floating-lang ${showFloating ? 'show' : ''}`}
                onClick={toggleLang}
                title={isSpanish ? "Cambiar Idioma" : "Switch Language"}
            >
                <i className="fas fa-language"></i>
                <span style={{ marginLeft: '5px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                    {isSpanish ? 'ES' : 'EN'}
                </span>
            </div>

            {/* Scroll To Top Button */}
            <div
                className={`floating-btn floating-top ${showFloating ? 'show' : ''}`}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                title={isSpanish ? "Subir" : "Scroll to Top"}
            >
                <i className="fas fa-arrow-up"></i>
            </div>
        </>
    );
};
