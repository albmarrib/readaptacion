# Hoja de ruta y pendientes

**Leer siempre al empezar una sesión.** Aquí va TODO lo que queda por hacer o revisar, de Readaptación y de KinetiQ, para que no se olvide nada. Al terminar algo: tacharlo (`[x]`) con la fecha; al dejar algo para después: apuntarlo aquí en el momento.

Proyectos:
- **Readaptación** (esta carpeta): Firebase `readaptacion-app` → https://readaptacion-app.web.app. En producción, la usa Marcos (Osteorubi).
- **KinetiQ** (clínica: agenda, reservas, facturación…): `C:\PROYECTOS\Aplicaciones Antigravity 2.0\Osteopatia`. Supabase + Firebase Hosting `osteoclinic-saas` → https://osteoclinic-saas.web.app. Nadie la usa todavía (2-dic-2026).

Normas: no publicar sin permiso del usuario; copia de seguridad antes y comparación después de cada publicación (`node scripts/copia-produccion.cjs`); probar en local; trabajar paso a paso.

---

## 1. En curso: integración Readaptación + KinetiQ (por módulos)

Decidido el 2-dic-2026: dos apps unidas por módulos (Clínica / Readaptación / pack). Permiso del usuario para tocar KinetiQ, en ramas aparte.

### Fase 1 – Enlace entre apps
- [x] Readaptación: casilla «Módulo Clínica» por centro (solo superadmin) + enlace «Clínica ↗» (2-dic, en local, **sin publicar**).
- [x] Panel Centros: columnas alineadas; centro de pruebas local «KinetiQ AxonAI» (2-dic, **sin publicar**).
- [ ] **Publicar** en Readaptación lo de la fase 1 (funciones `cambiarModulosCentro` + `resumenCentros`, y la app). Pedir permiso.
- [x] KinetiQ: panel de superadministrador «Clínicas» (ver todas las clínicas con recuentos). 2-dic: migración 20261202_panel_superadmin_clinicas.sql aplicada en «SaaS Osteoclinic-dev» + pantalla /clinicas; rama `feature/panel-clinicas` (sale de la de seguridad), **sin fusionar ni publicar**. Probado por el usuario en local el 2-dic: funciona.
- [x] KinetiQ: clínica «KinetiQ AxonAI» (slug `kinetiq-axonai`) creada el 2-dic como copia de «Osteopatia Rubi»: 3 salas, 4 servicios, horario, 7 pacientes, 19 citas (1 saltada por solaparse al quedar un solo profesional), 3 historias; avisos y campañas de WhatsApp marcados como enviados para no duplicar mensajes. Solo está el usuario (admin). Rubi comprobada intacta (huella) y se queda con su equipo. Aislamiento comprobado.
- [x] KinetiQ AxonAI: quitados su teléfono y correo (eran los de Rubi y las llamadas, recordatorios y reservas buscan la clínica por ellos). 2-dic.
- [x] KinetiQ: el superadmin puede «Entrar» en otra clínica desde el panel y «Volver a mi clínica» (franja amarilla mientras está fuera); cada entrada queda registrada en platform_access_log. Migración 20261202_superadmin_entrar_en_clinica.sql aplicada; rama `feature/panel-clinicas`. Probado por el usuario en local el 2-dic: funciona.
- [ ] KinetiQ AxonAI: ponerle su propio teléfono/WhatsApp cuando se quiera usar el asistente en ella (dos clínicas no pueden compartir número).
- [ ] KinetiQ AxonAI: los 4 agentes de IA se copiaron **desactivados** (para no responder WhatsApp por duplicado). Si el usuario quiere el asistente en su clínica, configurarle su propio canal y activarlos.
- [ ] KinetiQ: las facturas, bonos, recetas de ejercicios y conversaciones de Rubi NO se copiaron (las facturas llevan numeración oficial Verifactu). Crear datos de demo propios si hacen falta.
- [ ] KinetiQ: los 29 ejercicios con vídeo son comunes a todas las clínicas (exercise_library sin clínica): base para copiarlos al centro de demos de Readaptación.
- [x] KinetiQ: «+ Nueva clínica» en el panel (2-dic): función `admin-create-clinic` desplegada en «SaaS Osteoclinic-dev» + formulario; rama `feature/panel-clinicas`. Comprobado que rechaza sin sesión y sin ser superadmin. **Pendiente: que el usuario cree una clínica de prueba con un correo suyo (+prueba) y compruebe el correo de invitación.**
- [ ] KinetiQ: botón para **borrar** una clínica de prueba (con confirmación y copia antes) — hará falta para limpiar las pruebas.
- [ ] KinetiQ: borrar la clínica de prueba «Test de clinica» (3-dic) y su cuenta invitada: la invitación se envió a un correo mal escrito (dominio «gmaiil.com»). El circuito funcionó; falta repetir la prueba con el correo bien escrito.
- [ ] KinetiQ «Nueva clínica»: avisar de dominios de correo mal escritos (gmaiil, gmial, hotmial…) y pedir el correo dos veces o mostrarlo para confirmar antes de enviar.
- [ ] KinetiQ panel: **editar** clínica (nombre, datos) y **suspender / reactivar** (bloquear el acceso de toda la clínica sin borrar datos).
- [ ] KinetiQ: suspender / reactivar clínica.
- [ ] KinetiQ: casilla «Módulo Readaptación» por clínica + botón «Readaptación ↗» en su menú.
- [ ] Cuando haya dominio propio: cambiar `URL_CLINICA` (src/lib/modulos.js) y el equivalente en KinetiQ.

### Fase 2 – Entrada única (sin volver a poner contraseña)
- [ ] Pase firmado de KinetiQ (Supabase) → Readaptación (token personalizado de Firebase).

### Fase 3 – Clínica y pacientes enlazados
- [ ] Unir cada clínica de KinetiQ con su centro de Readaptación.
- [ ] Botón «Enviar a Readaptación» en la ficha del paciente de KinetiQ (solo datos básicos) + invitación a la app.
- [ ] Alta del pack desde KinetiQ crea sola el centro en Readaptación.
- [ ] Con ambos módulos, la sección «Ejercicios» de KinetiQ lleva a Readaptación (decidido).

### Fase 4 – Suscripción por módulos
- [ ] Un solo Stripe (AxonAI): planes Clínica, Readaptación y Pack. Cada app comprueba sus módulos.

### Fase 5 – Resumen cruzado (opcional)
- [ ] Tarjeta en la ficha de KinetiQ con cumplimiento y dolor de Readaptación.

## 2. Seguridad y mantenimiento de KinetiQ (antes del primer cliente)
- [x] Fallo: una cuenta nueva podía unirse a cualquier clínica. Arreglado (2-dic): regla `handle_new_user` + registro libre desactivado en Supabase «SaaS Osteoclinic-dev». Rama `seguridad/registro-solo-por-invitacion` (commit c6bc942), **sin fusionar**.
- [ ] Fusionar en la rama de trabajo de KinetiQ las ramas `seguridad/registro-solo-por-invitacion` y `feature/panel-clinicas` (pedir permiso). Ojo: las migraciones ya están aplicadas en la base de datos aunque el código no esté publicado.
- [ ] Proyecto Supabase original «SaaS OsteoClinic» (cbeuq…): las herramientas no tienen acceso (contraseña). Revisar en él el interruptor de registro y aplicar la misma migración `20261202_registro_solo_por_invitacion.sql` si se va a usar.
- [ ] **Separar base de pruebas y base real**: ahora la web publicada y el localhost usan el mismo proyecto («SaaS Osteoclinic-dev»).
- [ ] Función `invite-staff`: si se invita a un correo que ya tiene cuenta en OTRA clínica, lo cambia de clínica sin preguntar. Corregirlo (rechazar o pedir confirmación).
- [ ] Ampliar el contrato de encargo y la política de privacidad para cubrir los dos módulos (Supabase en la UE: ya comprobado, eu-central-1 y eu-west-1).

## 3. Centro de demos (el del usuario)
- [ ] Renombrar en producción el centro `kinetiq` de Readaptación a «KinetiQ AxonAI» (pedir permiso; copia antes).
- [ ] Copiar a la biblioteca de ese centro los ejercicios con vídeo que el usuario puso en KinetiQ (`exercise_library`).
- [ ] Añadir 1–2 pacientes de demo con rutinas que usen esos ejercicios.
- [ ] Documentar el guion de la demo y el alta de un cliente nuevo en ambos sistemas.

## 4. Readaptación – pendientes
- [ ] Revisión de los textos legales por el gestor (datos del titular en `src/legal/titular.js`, marcados «pendiente»).
- [ ] Stripe: pasar a cobro real cuando se decida (hoy solo acepta claves de prueba) y fijar precio (provisional 29 €/mes).
- [ ] Estudio de mercado de la competencia (pedido por el usuario antes de las «diferencias con Harbiz»).
- [ ] Ideas propuestas (sin decidir): panel de cumplimiento, plantillas de rutina, valoraciones/tests, informe PDF de evolución, recordatorios, sugerencia de progresión, asistente con IA, nutrición.
- [ ] Velocidad de carga de las fotos (el usuario lo notó lento).
- [ ] Quitar la pantalla de prueba `/demo-dolor` (src/dev/DemoDolor.jsx) cuando ya no haga falta (solo existe en local).
- [ ] Dominio propio (aplazado por el usuario el 2-dic): kinetiq.es está ocupado; libres en apariencia kinetiqapp.es, kinetiqsalud.es…
