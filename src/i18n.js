import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Importamos los JSON
import esTranslation from "./locales/es/translation.json";
import enTranslation from "./locales/en/translation.json";

const resources = {
    es: {
        translation: esTranslation
    },
    en: {
        translation: enTranslation
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: "es",         // idioma inicial
        fallbackLng: "es", // si no encuentra la clave
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;
