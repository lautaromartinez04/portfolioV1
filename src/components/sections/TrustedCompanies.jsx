import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import './TrustedCompanies.css';
import { InteractiveTitle } from '../common/InteractiveTitle';

export const TrustedCompanies = () => {
    const { t } = useTranslation();

    const companies = [
        {
            id: 'donemilio',
            name: 'Don Emilio Autoservicio Mayorista',
            logo: '/images/empresas/DonEmilio.webp',
            url: '/companies/donemilio'
        },
        {
            id: 'mharnes', // Must match ID in translation.json
            name: 'Grupo MHARNES',
            logo: '/images/empresas/mharnes.webp',
            url: '/companies/mharnes'
        },
        {
            id: 'duyamis',
            name: 'Duy Amis',
            logo: '/images/empresas/DuyAmis.webp',
            url: '/companies/duyamis'
        }
    ];

    return (
        <section className="companies-section container-fluid" id="companies">
            <InteractiveTitle text={t('trustedCompanies.title')} className="companies-title" radius={400} />
            <div className="companies-container">
                {companies.map((company) => (
                    <Link
                        key={company.id}
                        to={company.url}
                        className="company-card"
                    >
                        <div className="company-logo-wrapper">
                            <img src={company.logo} alt={company.name} className="company-logo" />
                        </div>
                        <h3 className="company-name">{company.name}</h3>
                    </Link>
                ))}
            </div>
        </section>
    );
};
