import React from 'react';
import { useTranslation } from 'react-i18next';
import './MobileDemoModal.css';

export const MobileDemoModal = ({ isOpen, onClose }) => {
    const { t } = useTranslation();

    if (!isOpen) return null;

    return (
        <div className="mobile-modal-overlay" onClick={onClose}>
            <div className="mobile-modal-content" onClick={e => e.stopPropagation()}>
                <div className="mobile-modal-icon">
                    <i className="fas fa-desktop"></i>
                </div>
                <h3>{t('mobileModal.title', 'Desktop Required')}</h3>
                <p>{t('mobileModal.message', 'For the best experience, please access this demo from a desktop computer.')}</p>
                <button className="mobile-modal-btn" onClick={onClose}>
                    {t('mobileModal.close', 'Got it')}
                </button>
            </div>
        </div>
    );
};
