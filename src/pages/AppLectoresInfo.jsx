import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { TechBadge } from '../components/common/TechBadge';
import { useIsMobile } from '../hooks/useIsMobile';
import { MobileDemoModal } from '../components/common/MobileDemoModal';
import '../App.css';

export const AppLectoresInfo = () => {
    const [expandedId, setExpandedId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const isMobile = useIsMobile();
    const rowRefs = useRef({});
    const { t } = useTranslation();

    const handleDemoClick = (e) => {
        if (isMobile) {
            e.preventDefault();
            setIsModalOpen(true);
        }
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        if (expandedId === null) return;

        const targetRow = rowRefs.current[expandedId];
        if (!targetRow) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    targetRow.style.transition = 'none';
                    const children = targetRow.querySelectorAll('.feature-text, .feature-image-container, .img-wrapper, img');
                    children.forEach(c => c.style.transition = 'none');

                    setExpandedId(null);

                    setTimeout(() => {
                        targetRow.style.transition = '';
                        children.forEach(c => c.style.transition = '');
                    }, 100);
                }
            },
            { threshold: 0 }
        );

        const timer = setTimeout(() => {
            observer.observe(targetRow);
        }, 1000);

        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, [expandedId]);

    const toggleExpand = (id) => {
        if (expandedId === id) {
            setExpandedId(null);
        } else {
            setExpandedId(id);
            setTimeout(() => {
                if (rowRefs.current[id]) {
                    rowRefs.current[id].scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 850);
        }
    };

    return (
        <div className="project-info-page">
            <div className="container">

                {/* Hero Section */}
                <div className="project-hero">
                    <h1 className="display-3 fw-bold mb-4 text-info">{t('appLectoresInfo.hero.title')}</h1>
                    <p className="lead mb-5 mx-auto" style={{ maxWidth: '800px' }}>
                        {t('appLectoresInfo.hero.description')}
                    </p>
                    <div className="d-flex justify-content-center flex-wrap gap-3 mb-5 mx-auto" style={{ maxWidth: '800px' }}>
                        {["HTML", "CSS", "JavaScript", "React", "Vite", "Electron", "FastAPI", "Python", "socket.io", "Bootstrap", "MySQL", "JSON", "Git"].map((tech, index) => (
                            <TechBadge key={index} tech={tech} />
                        ))}
                    </div>
                    <div className="d-flex justify-content-center gap-3">
                        <a
                            href="/projects/app-lectores/index.html"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary btn-lg px-5 fw-bold"
                            onClick={handleDemoClick}
                        >
                            <i className="fas fa-play me-2"></i>
                            {t('appLectoresInfo.hero.demo')}
                        </a>
                        <a href="/" className="btn btn-outline-light btn-lg px-4">
                            {t('appLectoresInfo.hero.back')}
                        </a>
                    </div>
                </div>

                {/* Feature 1: Online/Offline Status */}
                <div
                    className={`feature-row ${expandedId === 1 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[1] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('appLectoresInfo.feature1.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('appLectoresInfo.feature1.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/lectores/lectores-imagen1.webp"
                                alt="Dashboard de Estado"
                                className="img-fluid rounded shadow-lg border border-secondary"
                            />
                            <div className="expand-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(1); }}>
                                <i className="fas fa-expand-alt"></i>
                            </div>
                            <div className="collapse-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(1); }}>
                                <i className="fas fa-compress-alt"></i>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Feature 2: Advertising Screens (Reverse) */}
                <div
                    className={`feature-row reverse ${expandedId === 2 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[2] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('appLectoresInfo.feature2.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('appLectoresInfo.feature2.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/lectores/lectores-imagen2.webp"
                                alt="Pantalla Publicitaria"
                                className="img-fluid rounded shadow-lg border border-secondary"
                            />
                            <div className="expand-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(2); }}>
                                <i className="fas fa-expand-alt"></i>
                            </div>
                            <div className="collapse-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(2); }}>
                                <i className="fas fa-compress-alt"></i>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Feature 3: Content Management */}
                <div
                    className={`feature-row ${expandedId === 3 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[3] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('appLectoresInfo.feature3.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('appLectoresInfo.feature3.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/lectores/lectores-imagen3.webp"
                                alt="Administrador de Videos"
                                className="img-fluid rounded shadow-lg border border-secondary"
                            />
                            <div className="expand-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(3); }}>
                                <i className="fas fa-expand-alt"></i>
                            </div>
                            <div className="collapse-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(3); }}>
                                <i className="fas fa-compress-alt"></i>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Feature 4: Real-time Scanning (Reverse) */}
                <div
                    className={`feature-row reverse ${expandedId === 4 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[4] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('appLectoresInfo.feature4.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('appLectoresInfo.feature4.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/lectores/lectores-imagen4.webp"
                                alt="Feed de Escaneo"
                                className="img-fluid rounded shadow-lg border border-secondary"
                            />
                            <div className="expand-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(4); }}>
                                <i className="fas fa-expand-alt"></i>
                            </div>
                            <div className="collapse-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(4); }}>
                                <i className="fas fa-compress-alt"></i>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CTA Section */}
                <div className="cta-section">
                    <h2 className="mb-4">{t('appLectoresInfo.cta.title')}</h2>
                    <p className="mb-4">{t('appLectoresInfo.cta.text')}</p>
                    <a
                        href="/projects/app-lectores/index.html"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-lg px-5 fw-bold"
                        onClick={handleDemoClick}
                    >
                        {t('appLectoresInfo.cta.button')}
                    </a>
                </div>

            </div>
            <MobileDemoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};
