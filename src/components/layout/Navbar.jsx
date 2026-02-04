import React from 'react'
import "./Navbar.css"
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faLanguage } from "@fortawesome/free-solid-svg-icons"

export const Navbar = () => {
    const { t, i18n } = useTranslation()

    const toggleLang = () => {
        const newLang = i18n.language.startsWith('es') ? 'en' : 'es'
        i18n.changeLanguage(newLang)
    }

    const isSpanish = i18n.language.startsWith('es')

    return (
        <nav className="navbar">
            <div className="container-fluid d-flex justify-content-between align-items-center">

                <Link className="navbar-brand fw-bold text-white fs-4" to="/">
                    {t('navbar.title')}
                </Link>

                <button
                    className="btn btn-sm d-flex align-items-center gap-2 NV-btn"
                    onClick={toggleLang}
                >
                    <FontAwesomeIcon icon={faLanguage} />
                    {isSpanish ? "ES" : "EN"}
                </button>

            </div>
        </nav>
    )
}
