import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { TechBadge } from '../components/common/TechBadge';
import { Link } from 'react-router-dom';
import '../App.css';

export const NoxInfo = () => {
    const [expandedId, setExpandedId] = useState(null);
    const rowRefs = useRef({});
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Observer for animations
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

    // 11 Features from User
    const features = [
        { id: 1, key: '1', img: '/images/nox/nox-imagen1.webp' },
        { id: 2, key: '2', img: '/images/nox/nox-imagen2.webp' },
        { id: 3, key: '3', img: '/images/nox/nox-imagen3.webp' },
        { id: 4, key: '4', img: '/images/nox/nox-imagen4.webp' },
        { id: 5, key: '5', img: '/images/nox/nox-imagen5.webp' },
        { id: 6, key: '6', img: '/images/nox/nox-imagen6.webp' },
        { id: 7, key: '7', img: '/images/nox/nox-imagen7.webp' },
        { id: 8, key: '8', img: '/images/nox/nox-imagen8.webp' },
        { id: 9, key: '9', img: '/images/nox/nox-imagen9.webp' },
        { id: 10, key: '10', img: '/images/nox/nox-imagen10.webp' },
        { id: 11, key: '11', img: '/images/nox/nox-imagen11.webp' },
    ];

    return (
        <div className="project-info-page">
            <div className="container">

                {/* Hero Section */}
                <div className="project-hero text-center">
                    <img src="/images/nox/Logo.webp" alt="Nox Logo" className="img-fluid mb-4" style={{ maxWidth: '180px' }} />
                    <h1 className="display-3 fw-bold mb-4 text-info">{t('nox.title')}</h1>
                    <p className="lead mb-5 mx-auto" style={{ maxWidth: '800px' }}>
                        {t('nox.hero.description')}
                    </p>
                    <div className="d-flex justify-content-center flex-wrap gap-3 mb-5 mx-auto" style={{ maxWidth: '800px' }}>
                        {["HTML", "CSS", "JavaScript", "React", "Vite", "Electron", "Python", "FastAPI", "Socket.io", "Tailwind CSS", "JSON", "Git", "MySQL"].map((tech, index) => (
                            <TechBadge key={index} tech={tech} />
                        ))}
                    </div>
                    <div className="d-flex justify-content-center gap-3">
                        <Link to="/" className="btn btn-outline-light btn-lg px-4">
                            {t('nox.hero.back')}
                        </Link>
                    </div>
                </div>

                {/* Feature Rows */}
                {features.map((feat, index) => {
                    // Alternate reverse class
                    const isReverse = index % 2 !== 0;
                    return (
                        <div
                            key={feat.id}
                            className={`feature-row ${isReverse ? 'reverse' : ''} ${expandedId === feat.id ? 'expanded' : ''}`}
                            ref={el => rowRefs.current[feat.id] = el}
                        >
                            <div className="feature-text">
                                <h2 className="text-info mb-3">{t(`nox.features.${feat.key}.title`)}</h2>
                                <p className="fs-5 text-secondary-light">
                                    {t(`nox.features.${feat.key}.desc`)}
                                </p>
                            </div>
                            <div className="feature-image-container">
                                <div className="img-wrapper">
                                    <img
                                        src={feat.img}
                                        alt={t(`nox.features.${feat.key}.title`)}
                                        className="img-fluid rounded shadow-lg border border-secondary"
                                    />
                                    <div className="expand-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(feat.id); }}>
                                        <i className="fas fa-expand-alt"></i>
                                    </div>
                                    <div className="collapse-icon" onClick={(e) => { e.stopPropagation(); toggleExpand(feat.id); }}>
                                        <i className="fas fa-compress-alt"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

            </div>
        </div>
    );
};
