// Módulos de la plataforma: Readaptación (esta app) y Clínica (KinetiQ: agenda, reservas, facturación…).
// Cada centro lleva `modulos: { clinica: true }` si tiene contratado también el módulo Clínica; solo lo
// cambia el superadministrador (función cambiarModulosCentro).
//
// SEGURIDAD: la dirección de la otra app NO se guarda en la base de datos (nadie podría colar un enlace
// a una web falsa): va fija en el código o en la variable VITE_URL_CLINICA del .env, y solo se aceptan
// direcciones https. Fase 1: es solo un enlace; no se pasa ningún dato ni sesión a la otra app.
const porDefecto = 'https://osteoclinic-saas.web.app'
const configurada = import.meta.env.VITE_URL_CLINICA

const segura = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.origin : null } catch { return null } }

export const URL_CLINICA = segura(configurada) ?? porDefecto

export const tieneClinica = centro => centro?.modulos?.clinica === true
