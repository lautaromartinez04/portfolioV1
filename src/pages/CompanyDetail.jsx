import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProjectCard } from '../components/common/ProjectCard';
import './CompanyDetail.css';

export const CompanyDetail = () => {
    const { id } = useParams();
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    // Define relationships between companies and projects
    const companyData = {
        donemilio: {
            name: 'Don Emilio Autoservicio Mayorista',
            logo: '/images/empresas/DonEmilio.webp',
            description: t('companyDetail.donemilio.description', 'Leading wholesale supermarket relying on our solutions for price management and customer experience.'),
            projects: ['appPrecios', 'appLectores', 'donEmilioCVs']
        },
        mharnes: {
            name: 'Grupo MHARNES',
            logo: '/images/empresas/mharnes.webp',
            description: t('companyDetail.mharnes.description', 'Model dairy farm committed to innovation and responsible production practices.'),
            projects: ['grupoMharnes', 'donEmilioCVs']
        },
        duyamis: {
            name: 'Duy Amis',
            logo: '/images/empresas/DuyAmis.webp',
            description: t('companyDetail.duyamis.description', 'Strategic partner in logistics and quality analysis for the dairy industry.'),
            projects: ['lactalog', 'donEmilioCVs']
        }
    };

    const company = companyData[id];

    if (!company) {
        return (
            <div className="company-not-found">
                <h2>{t('companyDetail.notFound', 'Company not found')}</h2>
                <Link to="/" className="btn btn-primary">{t('companyDetail.back', 'Back to Home')}</Link>
            </div>
        );
    }

    // Lookup project details (reusing logic from Projects.jsx would be ideal, but for now we reconstruct/lookup)
    // We can define a helper or just hardcode the mapping here matching Projects.jsx data
    const allProjects = {
        appPrecios: {
            title: "appPrecios.title",
            description: "appPrecios.description",
            image: "/images/precios/precios-icono.webp",
            technologies: ["HTML", "CSS", "JavaScript", "React", "Vite", "Electron", "FastAPI", "MySQL", "Bootstrap", "JSON", "Git"],
            distUrl: "/projects/app-precios-info",
            repoUrl: "https://github.com/LautaroM02/AppPreciosDemo",
            isPrivate: true
        },
        appLectores: {
            title: "appLectores.title",
            description: "appLectores.description",
            image: "/images/lectores/lectores-icono.webp",
            technologies: ["HTML", "CSS", "JavaScript", "React", "Vite", "Electron", "FastAPI", "Python", "socket.io", "Bootstrap", "MySQL", "JSON", "Git"],
            distUrl: "/projects/app-lectores-info",
            repoUrl: "https://github.com/LautaroM02/AppLectoresRepo",
            isPrivate: true
        },
        donEmilioCVs: {
            title: "donEmilioCVs.title",
            description: "donEmilioCVs.description",
            image: "/images/cv/cv.webp",
            technologies: ["HTML", "CSS", "JavaScript", "React", "Vite", "Bootstrap", "Python", "socket.io", "FastAPI", "MySQL", "JSON", "Git"],
            distUrl: "/projects/don-emilio-cvs-info",
            repoUrl: "#",
            isPrivate: true
        },
        lactalog: {
            title: "lactalog.title",
            description: "lactalog.description",
            image: "/images/lactalog/lactalog-icono.webp",
            technologies: ["HTML", "CSS", "JavaScript", "React", "Vite", "FastAPI", "MySQL", "Bootstrap", "JSON", "Git"],
            distUrl: "/projects/lactilog",
            repoUrl: "https://github.com/LautaroM02/LactiLog",
            isPrivate: true
        },
        grupoMharnes: {
            title: "grupoMharnes.title",
            description: "grupoMharnes.description",
            image: "/images/mharnes/mharnes.webp",
            technologies: ["HTML", "CSS", "JavaScript", "React", "Vite", "Bootstrap", "PHP", "JSON", "Git"],
            distUrl: "/projects/mharnes-info",
            repoUrl: "#"
        }
    };

    const relatedProjects = company.projects.map(pid => allProjects[pid]).filter(Boolean);

    return (
        <div className="company-detail-page">
            <div className="container">
                <div className="company-hero">
                    <div className="company-logo-large">
                        <img src={company.logo} alt={company.name} />
                    </div>
                    <h1 className="text-info mb-3">{company.name}</h1>
                    <p className="lead text-secondary-light">{company.description}</p>
                    <Link to="/" className="btn btn-outline-light mt-4">
                        {t('companyDetail.back', 'Back to Home')}
                    </Link>
                </div>

                <div className="related-projects-section">
                    <h2 className="section-title text-center mb-5">{t('companyDetail.relatedProjects', 'Related Projects')}</h2>
                    <div className="row justify-content-center">
                        {relatedProjects.length > 0 ? (
                            relatedProjects.map((project, index) => (
                                <ProjectCard key={index} {...project} className="col-12 mb-5" />
                            ))
                        ) : (
                            <p className="text-center text-muted">{t('companyDetail.noProjects', 'No projects listed for this company.')}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
