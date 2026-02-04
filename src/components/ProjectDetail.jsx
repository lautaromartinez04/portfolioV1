import React from 'react'
import { useParams, Link } from 'react-router-dom'
import projectsData from '../data/projects.json'
import { useTranslation } from 'react-i18next'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowLeft, faExternalLinkAlt } from "@fortawesome/free-solid-svg-icons"
import './ProjectDetail.css'

export const ProjectDetail = () => {
    const { id } = useParams()
    const { t } = useTranslation()
    const project = projectsData.find(p => p.id === parseInt(id))

    if (!project) {
        return <div className="text-center text-white mt-5"><h2>{t('projects.notFound')}</h2><Link to="/" className="btn btn-primary">{t('projects.backHome')}</Link></div>
    }

    return (
        <div className="project-detail-container">
            <Link to="/" className="back-link">
                <FontAwesomeIcon icon={faArrowLeft} /> {t('projects.back')}
            </Link>

            <div className="project-detail-header">
                <h1 className="detail-title">{t(project.title)}</h1>
                <div className="detail-techs">
                    {project.technologies.map((tech, index) => (
                        <span key={index} className="detail-tech-badge">{tech}</span>
                    ))}
                </div>
            </div>

            <div className="project-detail-content">
                <div className="detail-image-wrapper">
                    <img src={project.image} alt={t(project.title)} onError={(e) => { e.target.src = 'https://placehold.co/800x600?text=Project+Detail' }} />
                </div>

                <div className="detail-info">
                    <p className="detail-description">{t(project.fullDescription || project.description)}</p>

                    {project.link && (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="btn-visit-project">
                            {t('projects.visit')} <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                    )}
                </div>
            </div>
        </div>
    )
}
