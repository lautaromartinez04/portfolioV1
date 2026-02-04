import React, { useState } from 'react';
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { TechBadge } from './TechBadge'
import { useIsMobile } from '../../hooks/useIsMobile';
import { MobileDemoModal } from './MobileDemoModal';
import '../sections/Projects.css'

export const ProjectCard = ({ title, description, image, technologies, distUrl, className = '' }) => {
    const { t } = useTranslation()
    const isMobile = useIsMobile();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleLinkClick = (e) => {
        // If it's a direct demo link (HTML or http) and we are on mobile, block it
        if (isMobile && distUrl && (distUrl.endsWith('.html') || distUrl.startsWith('http'))) {
            e.preventDefault();
            setIsModalOpen(true);
        }
    };

    return (
        <div className={`project-card ${className}`}>
            <div className="project-card-image">
                <img src={image} alt={t(title)} onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=Project+Image' }} />
            </div>
            <div className="project-card-info">
                <h3 className="project-title">{t(title)}</h3>
                <p className="project-description">{t(description)}</p>
                <div className="project-techs">
                    {technologies && technologies.map((tech, index) => (
                        <TechBadge key={index} tech={tech} />
                    ))}
                </div>
                <div className="project-actions">
                    {/* "Entrar" al proyecto */}
                    {distUrl ? (
                        distUrl.endsWith('.html') || distUrl.startsWith('http') ? (
                            <a href={distUrl} target="_blank" rel="noopener noreferrer" className="btn-view-project" onClick={handleLinkClick}>
                                {t('projects.viewMore')}
                            </a>
                        ) : (
                            <Link to={distUrl} className="btn-view-project">
                                {t('projects.viewMore')}
                            </Link>
                        )
                    ) : (
                        <span className="btn-disabled">{t('projects.comingSoon')}</span>
                    )}
                </div>
            </div>
            <MobileDemoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    )
}
