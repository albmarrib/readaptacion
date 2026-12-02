// Pruebas de permisos del módulo Clínica (solo en el emulador local, nunca en la base de datos real).
//   1) firebase emulators:start --project demo-readaptacion   2) node scripts/sembrar-emulador.cjs
//   3) node scripts/pruebas/modulos.mjs
import { createRequire } from 'module'
import path from 'path'
import { fileURLToPath } from 'url'
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../')
const req = createRequire(RAIZ + 'package.json'), reqF = createRequire(RAIZ + 'functions/package.json')
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
const P = 'demo-readaptacion', CLAVE = 'prueba-local-123'
const DB = reqF('firebase-admin/firestore').getFirestore(reqF('firebase-admin/app').initializeApp({ projectId: P }, 'adm'))
const { initializeApp } = req('firebase/app')
const { getAuth, connectAuthEmulator, signInWithEmailAndPassword } = req('firebase/auth')
const F = req('firebase/firestore')
const { getFunctions, connectFunctionsEmulator, httpsCallable } = req('firebase/functions')

const como = async email => {
  const app = initializeApp({ projectId: P, apiKey: 'x' }, email)
  const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  await signInWithEmailAndPassword(auth, email, CLAVE)
  const db = F.getFirestore(app); F.connectFirestoreEmulator(db, '127.0.0.1', 8080)
  const f = getFunctions(app, 'europe-west1'); connectFunctionsEmulator(f, '127.0.0.1', 5001)
  return { db, fn: n => d => httpsCallable(f, n)(d) }
}
let ok = 0, mal = 0
const espera = async (t, permitido, fn) => {
  let r, info = ''
  try { await fn(); r = true } catch (e) { r = false; info = `${e.code ?? ''} ${String(e.message).slice(0, 80)}` }
  const bien = r === permitido; bien ? ok++ : mal++
  console.log(`${bien ? '✔' : '✘ FALLO'}  ${t} (${r ? 'permitido' : 'denegado'}) ${bien ? '' : info}`)
}
const modulos = async cid => (await DB.doc(`centros/${cid}`).get()).data()?.modulos ?? {}

const S = await como('super@prueba.test'), A = await como('admin@prueba.test'), Pa = await como('paciente@prueba.test')
await espera('Superadmin activa el módulo Clínica a Osteorubi', true, () => S.fn('cambiarModulosCentro')({ centroId: 'osteorubi', modulo: 'clinica', activo: true }))
await espera('…y queda guardado como sí', true, async () => { if ((await modulos('osteorubi')).clinica !== true) throw new Error('no guardado') })
await espera('Superadmin lo desactiva', true, () => S.fn('cambiarModulosCentro')({ centroId: 'osteorubi', modulo: 'clinica', activo: false }))
await espera('…y queda como no', true, async () => { if ((await modulos('osteorubi')).clinica !== false) throw new Error('no guardado') })
await espera('Un administrador normal NO puede activarlo (ni en su centro)', false, () => A.fn('cambiarModulosCentro')({ centroId: 'osteorubi', modulo: 'clinica', activo: true }))
await espera('Un paciente NO puede activarlo', false, () => Pa.fn('cambiarModulosCentro')({ centroId: 'osteorubi', modulo: 'clinica', activo: true }))
await espera('Módulo inventado: rechazado', false, () => S.fn('cambiarModulosCentro')({ centroId: 'osteorubi', modulo: 'admin', activo: true }))
await espera('Valor que no es sí/no: rechazado', false, () => S.fn('cambiarModulosCentro')({ centroId: 'osteorubi', modulo: 'clinica', activo: 'https://web-falsa.test' }))
await espera('Centro inexistente: rechazado', false, () => S.fn('cambiarModulosCentro')({ centroId: 'no-existe', modulo: 'clinica', activo: true }))
await espera('Nadie escribe el módulo directamente en la base de datos (admin)', false, () => F.updateDoc(F.doc(A.db, 'centros/osteorubi'), { 'modulos.clinica': true }))
await espera('…ni el superadmin desde el navegador', false, () => F.updateDoc(F.doc(S.db, 'centros/osteorubi'), { 'modulos.clinica': true }))
await espera('El resumen de centros incluye los módulos', true, async () => { const r = await S.fn('resumenCentros')(); if (!r.data.every(c => typeof c.modulos?.clinica === 'boolean')) throw new Error('falta') })
console.log(`\n${ok} correctas, ${mal} fallos`)
process.exit(mal ? 1 : 0)
