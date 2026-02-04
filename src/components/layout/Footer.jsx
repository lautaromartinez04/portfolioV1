import React, { useState } from 'react';
import './Footer.css';
import { useTranslation } from 'react-i18next';
import { InteractiveTitle } from '../common/InteractiveTitle';

export const Footer = () => {
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);

    const handleCopyEmail = (e) => {
        // Prevent default navigation
        e.preventDefault();

        navigator.clipboard.writeText("lautarom403@gmail.com");
        setCopied(true);

        // Reset after 2 seconds
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <footer className="footer-section">
            <div className="footer-container">
                <InteractiveTitle text={t('footer.contactMe', 'Contáctame')} className="footer-title" radius={400} />

                <div className="contact-links">
                    {/* Email */}
                    <a
                        href="mailto:lautarom403@gmail.com"
                        className="contact-item"
                        onClick={handleCopyEmail}
                        onAuxClick={(e) => { if (e.button === 1) handleCopyEmail(e); }}
                        style={{ cursor: 'pointer' }}
                    >
                        <i className={`fa-solid ${copied ? 'fa-check' : 'fa-envelope'} contact-icon`}></i>
                        <span>{copied ? "Mail copiado en portapapeles" : "lautarom403@gmail.com"}</span>
                    </a>

                    {/* WhatsApp */}
                    <a href="https://wa.me/5493534826765" target="_blank" rel="noopener noreferrer" className="contact-item">
                        <i className="fa-brands fa-whatsapp contact-icon"></i>
                        <span>+54 9 353 482 6765</span>
                    </a>

                    {/* Instagram */}
                    <a href="https://instagram.com/lautaro_martinez.04" target="_blank" rel="noopener noreferrer" className="contact-item">
                        <i className="fa-brands fa-instagram contact-icon"></i>
                        <span>@lautaro_martinez.04</span>
                    </a>
                </div>

                <div className="footer-copyright">
                    © {new Date().getFullYear()} Lautaro Martínez. {t('footer.rights', 'Todos los derechos reservados.')}
                </div>
            </div>
        </footer>
    );
}
