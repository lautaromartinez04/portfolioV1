export const MOCK_DATA = {
    user: {
        id: 10,
        username: "demo",
        nombre: "Evaluador",
        apellido: "Demo",
        rol: "admin",
        activo: true,
        correo: "demo@donemilio.com"
    },
    unidades: [
        {
            id: 1,
            nombre: "Sucursal Central",
            ciudad: "Córdoba",
            direccion: "Av. General Paz 120",
            puestos: [
                { id: 101, titulo: "Cajero/a", unidad_id: 1, activo: true },
                { id: 102, titulo: "Repositor/a", unidad_id: 1, activo: true }
            ]
        },
        {
            id: 2,
            nombre: "Depósito Logístico",
            ciudad: "Villa María",
            direccion: "Ruta 9 km 550",
            puestos: [
                { id: 201, titulo: "Operario de Clark", unidad_id: 2, activo: true },
                { id: 202, titulo: "Analista de Stock", unidad_id: 2, activo: true }
            ]
        },
        {
            id: 3,
            nombre: "Sucursal Norte",
            ciudad: "Jesús María",
            direccion: "San Martín 450",
            puestos: [
                { id: 301, titulo: "Gerente de Sucursal", unidad_id: 3, activo: true }
            ]
        }
    ],
    usuarios: [
        { id: 10, nombre: "Evaluador", apellido: "Demo", correo: "demo@donemilio.com", rol: "admin" },
        { id: 11, nombre: "Juan", apellido: "Pérez", correo: "juan.perez@donemilio.com", rol: "recruiter" },
        { id: 12, nombre: "María", apellido: "Gómez", correo: "maria.gomez@donemilio.com", rol: "viewer" }
    ],
    postulaciones: [
        {
            id: 1001,
            nombre: "Lucas",
            apellido: "Rodríguez",
            email: "lucas.rod@gmail.com",
            telefono: "351-1112222",
            ciudad: "Córdoba",
            fecha_nacimiento: "1995-05-10",
            dni: "38.123.456",
            estado_civil: "Soltero",
            hijos: false,
            domicilio_residencia: "Calle Falsa 123",
            localidad: "Córdoba Capital",
            nota: "Buen perfil, conoce el sistema.",
            unidad_id: 1,
            puesto_id: 101,
            estado: "nueva",
            score_cv: 85,
            created_at: "2024-01-20T10:00:00",
            fecha_postulacion: "2024-01-20T10:00:00",
            comentarios: "Experiencia previa en caja.",
            decidido_en: null,
            decidido_motivo: null
        },
        {
            id: 1002,
            nombre: "Ana",
            apellido: "Martínez",
            email: "ana.m@hotmail.com",
            telefono: "351-3334444",
            ciudad: "Córdoba",
            fecha_nacimiento: "1998-12-01",
            dni: "41.987.654",
            estado_civil: "Casada",
            hijos: true,
            domicilio_residencia: "Av. Colon 4500",
            localidad: "Córdoba Capital",
            nota: "Excelente presencia.",
            unidad_id: 1,
            puesto_id: 102,
            estado: "destacada",
            score_cv: 95,
            created_at: "2024-01-19T14:30:00",
            fecha_postulacion: "2024-01-19T14:30:00",
            comentarios: "Disponibilidad full time.",
            decidido_en: null,
            decidido_motivo: null
        },
        {
            id: 1003,
            nombre: "Pedro",
            apellido: "Sánchez",
            email: "pedro.s@yahoo.com",
            telefono: "353-5556666",
            ciudad: "Villa María",
            fecha_nacimiento: "1990-08-20",
            dni: "35.555.666",
            estado_civil: "Soltero",
            hijos: false,
            domicilio_residencia: "Bv. Sarmiento 200",
            localidad: "Villa María",
            nota: null,
            unidad_id: 2,
            puesto_id: 201,
            estado: "posible",
            score_cv: 70,
            created_at: "2024-01-18T09:00:00",
            fecha_postulacion: "2024-01-18T09:00:00",
            comentarios: "Tiene carnet de conducir Clark.",
            decidido_en: null,
            decidido_motivo: null
        },
        {
            id: 1004,
            nombre: "Sofía",
            apellido: "López",
            email: "sofia.l@gmail.com",
            telefono: "351-7778888",
            ciudad: "Jesús María",
            fecha_nacimiento: "2000-02-15",
            dni: "42.222.111",
            estado_civil: "Soltera",
            hijos: false,
            domicilio_residencia: "Calle 9 de Julio 50",
            localidad: "Jesús María",
            nota: "Poca experiencia.",
            unidad_id: 3,
            puesto_id: 301,
            estado: "descartada",
            score_cv: 40,
            created_at: "2024-01-15T11:00:00",
            fecha_postulacion: "2024-01-15T11:00:00",
            comentarios: "Falta experiencia en gestión.",
            decidido_en: "2024-01-16T10:00:00",
            decidido_motivo: "No cumple requisitos mínimos."
        },
        {
            id: 1005,
            nombre: "Martín",
            apellido: "García",
            email: "tincho.g@gmail.com",
            telefono: "351-9990000",
            ciudad: "Córdoba",
            fecha_nacimiento: "1997-07-07",
            dni: "40.000.001",
            estado_civil: "Casado",
            hijos: true,
            domicilio_residencia: "Barrio General Paz",
            localidad: "Córdoba Capital",
            nota: null,
            unidad_id: 1,
            puesto_id: 101,
            estado: "nueva",
            score_cv: 60,
            created_at: "2024-01-20T12:00:00",
            fecha_postulacion: "2024-01-20T12:00:00",
            comentarios: "",
            decidido_en: null,
            decidido_motivo: null
        }
    ]
};
