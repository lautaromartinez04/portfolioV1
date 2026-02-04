export const users = [
    {
        USUARIOID: 1,
        EMAIL: "admin@lactilog.com",
        PASSWORD: "admin",
        ROLUSUARIO: 1,
        CLIENTEID: null,
        NOMBRE: "Administrador Demo"
    },
    {
        USUARIOID: 2,
        EMAIL: "cliente@lactilog.com",
        PASSWORD: "cliente",
        ROLUSUARIO: 2,
        CLIENTEID: 101,
        NOMBRE: "Cliente Demo"
    },
    {
        USUARIOID: 3,
        EMAIL: "chofer@lactilog.com",
        PASSWORD: "chofer",
        ROLUSUARIO: 3,
        CLIENTEID: null,
        NOMBRE: "Chofer Demo"
    }
];

export const clients = [
    {
        CLIENTEID: 101,
        NOMBRE: "Lácteos del Sur S.A.",
        DIRECCION: "Ruta 5 Km 100",
        TELEFONO: "555-0101",
        EMAIL: "contacto@lacteosdelsur.com"
    },
    {
        CLIENTEID: 102,
        NOMBRE: "Quesos Artesanales",
        DIRECCION: "Camino Real 234",
        TELEFONO: "555-0102",
        EMAIL: "ventas@quesosart.com"
    }
];

export const transports = [
    {
        TRANSPORTEID: 501,
        LITROS: 5000,
        TEMPERATURA: 4.2,
        PALCOHOL: false,
        FECHAHORATRANSPORTE: new Date().toISOString(),
        PATENTE_CAMION: "AA123BB",
        PATENTE_ACOPLADO: "CC456DD",
        CHOFER_NOMBRE: "Juan Pérez",
        CLIENTEID: 101
    }
];

export const analysis = [
    {
        ANALISISID: 1001,
        USUARIOID_ANALISIS: 3,
        PROVEEDOR_NOMBRE: "Lácteos del Sur S.A.",
        FECHAHORAANALISIS: new Date(Date.now() - 86400000).toISOString(), // Ayer
        FECHAHORAMODIFICACION: new Date().toISOString(),
        CERRADO: false,
        ANOMALIA: false,
        ANOMALIA_VERIFICADA: false,
        ANOMALIA_OBSERVACION: "",
        CLIENTEID: 101,
        TRANSPORTEID: 501,
        USUARIOID_MODIFICACION: 1,
        VERSION: 1,

        // Datos analíticos
        MG_PORCENTUAL: 3.8,
        MG_KG: 190.00,
        PROT_PORCENTUAL: 3.2,
        PROT_KG: 160.00,
        LACT_PORCENTUAL: 4.9,
        LACT_KG: 245.00,
        SNG_PORCENTUAL: 8.9,
        SNG_KG: 445.00,
        ST_PORCENTUAL: 12.7,
        ST_KG: 635.00,
        UREA: 12,
        UFC: 80000,
        CS: 250,
        AGUA: false,
        ANTIBIOTICO: false
    },
    {
        ANALISISID: 1002,
        USUARIOID_ANALISIS: 3,
        PROVEEDOR_NOMBRE: "Quesos Artesanales",
        FECHAHORAANALISIS: new Date(Date.now() - 172800000).toISOString(), // Anteayer
        FECHAHORAMODIFICACION: new Date().toISOString(),
        CERRADO: true,
        ANOMALIA: true,
        ANOMALIA_VERIFICADA: false,
        ANOMALIA_OBSERVACION: "Anomalías:\n. \nE - Temperatura elevada (5.5°C)",
        CLIENTEID: 102,
        TRANSPORTEID: null,
        USUARIOID_MODIFICACION: 1,
        VERSION: 2,

        MG_PORCENTUAL: 3.5,
        MG_KG: 0,
        PROT_PORCENTUAL: 3.1,
        PROT_KG: 0,
        LACT_PORCENTUAL: 5.0,
        LACT_KG: 0,
        SNG_PORCENTUAL: 8.8,
        SNG_KG: 0,
        ST_PORCENTUAL: 12.3,
        ST_KG: 0,
        UREA: 14,
        UFC: 150000,
        CS: 350,
        AGUA: true,
        ANTIBIOTICO: true
    }
];
