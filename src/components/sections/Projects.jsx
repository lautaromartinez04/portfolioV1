import React from 'react'
import { ProjectCard } from '../common/ProjectCard'
import { useTranslation } from 'react-i18next'
import './Projects.css'
import { InteractiveTitle } from '../common/InteractiveTitle'

// Placeholder images - replace with real imports or paths

export const Projects = () => {
    const { t } = useTranslation()

    return (
        <div className="container-fluid projects-section" id="projects">
            <InteractiveTitle text={t("projects.title")} className="section-title" radius={400} />
            <div className="projects-container">



                {/* Nox Card */}
                <ProjectCard
                    title="nox.title"
                    description="nox.description"
                    image={"/images/nox/Logo.webp"}
                    technologies={["HTML", "CSS", "JavaScript", "React", "Vite", "Electron", "Python", "FastAPI", "Socket.io", "Tailwind CSS", "JSON", "Git", "MySQL"]}
                    distUrl="/projects/nox-info"
                    repoUrl="#"
                />

                {/* App de precios Card */}
                <ProjectCard
                    title="appPrecios.title"
                    description="appPrecios.description"
                    image={"/images/precios/precios-icono.webp"}
                    technologies={["HTML", "CSS", "JavaScript", "React", "Vite", "Electron", "FastAPI", "MySQL", "Bootstrap", "JSON", "Git"]}
                    distUrl="/projects/app-precios-info"
                    repoUrl="#"
                />

                {/* LactaLog Card */}
                <ProjectCard
                    title="lactalog.title"
                    description="lactalog.description"
                    image={"/images/lactalog/lactalog-icono.webp"}
                    technologies={["HTML", "CSS", "JavaScript", "React", "Vite", "FastAPI", "MySQL", "Bootstrap", "JSON", "Git"]}
                    distUrl="/projects/lactilog"
                    repoUrl="#"
                />

                {/* App Lectores Card */}
                <ProjectCard
                    title="appLectores.title"
                    description="appLectores.description"
                    image={"/images/lectores/lectores-icono.webp"}
                    technologies={["HTML", "CSS", "JavaScript", "React", "Vite", "Electron", "FastAPI", "Python", "socket.io", "Bootstrap", "MySQL", "JSON", "Git"]}
                    distUrl="/projects/app-lectores-info"
                    repoUrl="#"
                />

                {/* Don Emilio CVs Card */}
                <ProjectCard
                    title="donEmilioCVs.title"
                    description="donEmilioCVs.description"
                    image={"/images/cv/cv.webp"}
                    technologies={["HTML", "CSS", "JavaScript", "React", "Vite", "Bootstrap", "Python", "socket.io", "FastAPI", "MySQL", "JSON", "Git"]}
                    distUrl="/projects/don-emilio-cvs-info"
                    repoUrl="#"
                />

                {/* Grupo M Harnes Card */}
                <ProjectCard
                    title="grupoMharnes.title"
                    description="grupoMharnes.description"
                    image={"/images/mharnes/mharnes.webp"}
                    technologies={["HTML", "CSS", "JavaScript", "React", "Vite", "Bootstrap", "PHP", "JSON", "Git"]}
                    distUrl="/projects/mharnes-info"
                    repoUrl="#"
                />

                {/* Example of another project
                <ProjectCard
                    title="project2.title"
                    description="project2.description"
                    image="..."
                    technologies={["Python"]}
                    distUrl="..."
                />
                */}

            </div>
        </div>
    )
}
