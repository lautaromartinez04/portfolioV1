import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { TechBadge } from '../components/common/TechBadge';
import { useIsMobile } from '../hooks/useIsMobile';
import { MobileDemoModal } from '../components/common/MobileDemoModal';
import '../App.css';

export const MharnesInfo = () => {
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

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Handle auto-collapse when element leaves viewport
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
                    <h1 className="display-3 fw-bold mb-4 text-info">{t('mharnesInfo.hero.title')}</h1>
                    <p className="lead mb-5 mx-auto" style={{ maxWidth: '800px' }}>
                        {t('mharnesInfo.hero.description')}
                    </p>
                    <div className="d-flex justify-content-center flex-wrap gap-3 mb-5 mx-auto" style={{ maxWidth: '800px' }}>
                        {["HTML", "CSS", "JavaScript", "React", "Vite", "Bootstrap", "PHP", "JSON", "Git"].map((tech, index) => (
                            <TechBadge key={index} tech={tech} />
                        ))}
                    </div>
                    <div className="d-flex justify-content-center gap-3">
                        <a
                            href="https://grupomharnes.com.ar/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary btn-lg px-5 fw-bold"
                            onClick={handleDemoClick}
                        >
                            <i className="fas fa-play me-2"></i>
                            {t('mharnesInfo.hero.demo')}
                        </a>
                        <a href="/" className="btn btn-outline-light btn-lg px-4">
                            {t('mharnesInfo.hero.back')}
                        </a>
                    </div>
                </div>

                {/* Feature 1: Website Overview */}
                <div
                    className={`feature-row ${expandedId === 1 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[1] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('mharnesInfo.feature1.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('mharnesInfo.feature1.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/mharnes/mharnes-imagen1.webp"
                                alt="Presencia Web"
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

                {/* Feature 2: Translation */}
                <div
                    className={`feature-row reverse ${expandedId === 2 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[2] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('mharnesInfo.feature2.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('mharnesInfo.feature2.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/mharnes/mharnes-imagen2.webp"
                                alt="Traducción i18n"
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

                {/* Feature 3: Guided Tours */}
                <div
                    className={`feature-row ${expandedId === 3 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[3] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('mharnesInfo.feature3.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('mharnesInfo.feature3.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/mharnes/mharnes-imagen3.webp"
                                alt="Visitas Guiadas"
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

                {/* Feature 4: Comments */}
                <div
                    className={`feature-row reverse ${expandedId === 4 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[4] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('mharnesInfo.feature4.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('mharnesInfo.feature4.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/mharnes/mharnes-imagen4.webp"
                                alt="Comentarios"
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

                {/* Feature 5: Contact */}
                <div
                    className={`feature-row ${expandedId === 5 ? 'expanded' : ''}`}
                    ref={el => rowRefs.current[5] = el}
                >
                    <div className="feature-text">
                        <h2 className="text-info mb-3">{t('mharnesInfo.feature5.title')}</h2>
                        <p className="fs-5 text-secondary-light">
                            {t('mharnesInfo.feature5.description')}
                        </p>
                    </div>
                    <div className="feature-image-container">
                        <div className="img-wrapper">
                            <img
                                src="/images/mharnes/mharnes-imagen5.webp"
                                alt="Contacto"
                                className="img-fluid rounded shadow-lg border border-secondary"
                            />
                            <div className="expand-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(5); }}>
                                <i className="fas fa-expand-alt"></i>
                            </div>
                            <div className="collapse-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(5); }}>
                                <i className="fas fa-compress-alt"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="cta-section">
                    <h2 className="mb-4">{t('mharnesInfo.cta.title')}</h2>
                    <p className="mb-4">{t('mharnesInfo.cta.text')}</p>
                    <a
                        href="https://grupomharnes.com.ar/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-lg px-5 fw-bold"
                        onClick={handleDemoClick}
                    >
                        {t('mharnesInfo.cta.button')}
                    </a>
                </div>
            </div>
            <MobileDemoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};
