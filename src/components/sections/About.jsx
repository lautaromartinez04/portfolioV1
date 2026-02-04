import React, { useEffect, useRef } from 'react'
import Lautaro from '../../media/About/Lautaro.webp'
import { useTranslation } from 'react-i18next'
import './About.css'

import { skillsData } from '../../data/skillsData';

export const About = () => {
    const { t } = useTranslation()
    const trackRef = useRef(null)
    const speedRef = useRef(100)        // velocidad actual (px/s)
    const targetSpeedRef = useRef(100)  // velocidad objetivo (px/s)

    // Filter or use all skills. About used a subset originally, but using all is likely fine or we can slice.
    // The original list ended at FastAPI. My new list has Electron/Vite added.
    // I'll just use skillsData directly.
    const skills = skillsData;

    const skillsLoop = [...skills, ...skills]

    // Animación suave con requestAnimationFrame
    useEffect(() => {
        let animationId
        let lastTime = performance.now()
        let offset = 0

        const animate = (time) => {
            const dt = (time - lastTime) / 1000 // segundos
            lastTime = time

            // suavizamos la velocidad hacia la velocidad objetivo (lerp)
            const current = speedRef.current
            const target = targetSpeedRef.current
            const easedSpeed = current + (target - current) * 0.08
            speedRef.current = easedSpeed

            if (trackRef.current) {
                const trackWidth = trackRef.current.scrollWidth / 2 // porque duplicamos el array
                offset -= easedSpeed * dt
                if (offset <= -trackWidth) {
                    offset += trackWidth
                }
                trackRef.current.style.transform = `translateX(${offset}px)`
            }

            animationId = requestAnimationFrame(animate)
        }

        animationId = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(animationId)
    }, [])

    const handleMarqueeEnter = () => {
        // al entrar con el mouse, apuntamos a velocidad muy lenta
        targetSpeedRef.current = 10   // px/s → casi quieto, pero NO se frena
    }

    const handleMarqueeLeave = () => {
        // al salir, vuelve gradualmente a velocidad normal
        targetSpeedRef.current = 100
    }

    return (
        <div className="container-fluid about">
            {/* Fila principal: foto + texto */}
            <div className="d-flex align-items-center row">
                <div className="col-12 col-md-4 text-center mb-4 mb-md-0">
                    <img
                        src={Lautaro}
                        alt={t('about.photoAlt')}
                        className="img-fluid rounded-circle about-photo"
                    />
                </div>

                <div className="col-12 col-md-8 text-md-start text-center about-text">
                    <h1 className="mb-1 text-white about-name">{t('about.name')}</h1>
                    <h4 className="mb-4 text-white about-role">{t('about.role')}</h4>
                    <p className="mb-2 text-white about-description">{t('about.description1')}</p>
                    <p className="mb-3 text-white about-description">{t('about.description2')}</p>
                    <p className="mb-0 text-white about-location">
                        <strong>{t('about.locationLabel')}:</strong> {t('about.location')}
                    </p>
                </div>
            </div>

            {/* Carrusel de skills */}
            <div className="row">
                <div className="col-12">
                    <div
                        className="skills-marquee"
                        onMouseEnter={handleMarqueeEnter}
                        onMouseLeave={handleMarqueeLeave}
                    >
                        <div className="skills-track" ref={trackRef}>
                            {skillsLoop.map((skill, index) => (
                                <div
                                    className="skill-wrapper"
                                    key={`${skill.id}-${index}`}
                                    style={{ color: skill.color }}
                                >
                                    <div className="skill-circle" style={{ color: skill.color, background: skill.background }}>
                                        {skill.icon}
                                    </div>
                                    <span className="skill-name" style={{ color: skill.color, background: skill.background }}>{skill.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
