# SkillSwap — Plataforma de Intercambio de Conocimientos entre Estudiantes

Aplicación web SPA desarrollada como proyecto académico para facilitar el intercambio de conocimientos entre estudiantes universitarios. Permite publicar habilidades ofrecidas y solicitadas, explorar la comunidad, enviar propuestas de intercambio, gestionar el estado de cada solicitud, agendar las sesiones de intercambio, evaluar a los participantes con una escala de 1 a 5 estrellas y, para el rol administrador, gestionar cuentas y moderar publicaciones.

---

## Información institucional

| Campo | Detalle |
|---|---|
| Universidad | Universidad de las Fuerzas Armadas ESPE |
| Carrera | Ingeniería en Tecnologías de la Información (ITIN) |
| Asignatura | Programación Integrativa de Componentes Web |
| Docente | Ing. Armando Ortiz |
| Grupo | Grupo D |
| Integrantes | Elian Zambrano, Kelvin Quezada y Gabriel Paredes |

---

## Descripción del proyecto

**SkillSwap** es una plataforma que conecta a estudiantes que desean compartir lo que saben con compañeros que quieren aprender algo nuevo. Cada estudiante puede registrar habilidades que ofrece y habilidades que le gustaría adquirir, consultar las publicaciones de la comunidad y proponer un intercambio.

El estado de la aplicación se administra con **Context API** y una **capa de servicios simulados**. Los servicios encapsulan el acceso a los datos iniciales y a **localStorage**, lo que permite conservar habilidades, propuestas y datos del perfil entre sesiones del navegador sin acoplar la interfaz al almacenamiento.

### Stack tecnológico

| Tecnología | Uso |
|---|---|
| React | Construcción de la interfaz mediante componentes |
| TypeScript | Tipado estático de modelos, props y estado |
| Vite | Entorno de desarrollo y compilación |
| React Router | Navegación entre las vistas de la SPA (HashRouter para GitHub Pages) |
| Lucide React | Iconografía de la interfaz |
| Context API + servicios | Estado global y contrato asíncrono de datos |
| localStorage | Persistencia local de los datos simulados |
| Vitest + Testing Library | Pruebas unitarias y de interacción |
| Oxlint | Análisis estático del código |
| GitHub Actions | Integración continua y despliegue automatizado |

---

## Avance implementado — Unidad 2 (Fases 1–3)

### Parte A — Aplicación SPA funcional

La aplicación cuenta con siete vistas principales conectadas mediante navegación SPA y rutas protegidas por sesión y por rol:

| Ruta | Vista | Propósito |
|---|---|---|
| `/login` | Inicio de sesión | Acceso con correo y contraseña validados y acceso rápido con cuentas de estudiantes |
| `/explorar` | Explorar habilidades | Buscar y filtrar habilidades de la comunidad |
| `/mis-habilidades` | Mis habilidades | Crear, editar y eliminar habilidades propias |
| `/propuestas` | Propuestas | Enviar, revisar y cambiar el estado de propuestas |
| `/sesiones` | Agenda | Programar, editar, completar o cancelar sesiones de intercambio y evaluar a la contraparte |
| `/perfil` | Mi perfil | Consultar y actualizar los datos personales y cambiar la contraseña |
| `/admin` | Administración | Gestionar el estado de las cuentas y moderar publicaciones (solo rol administrador) |

**Requerimientos funcionales implementados:** **RF01, RF03, RF04, RF05, RF06, RF08, RF09, RF10, RF11 y RF12** (además de autenticación simulada y cambio de contraseña).

La Parte A incluye:

- Inicio de sesión simulado en `/login` con formulario validado, opción para mostrar/ocultar contraseña, acceso rápido con un clic para las 7 cuentas demo (incluye la cuenta administradora con badge **Admin**) y protección de rutas.
- Registro de nuevos estudiantes (RF01) desde la pestaña **Crear cuenta** de `/login`, con validaciones, inicio de sesión automático y redirección a `/explorar`.
- Contacto directo por correo y WhatsApp en propuestas aceptadas, con mensaje prearmado para coordinar la sesión.
- Navegación funcional entre las siete vistas de la SPA, con los ítems **Agenda** y **Administración** (solo admin) en el `Navbar`, y botón de cierre de sesión.
- Publicación, edición y eliminación de habilidades ofrecidas y solicitadas asociadas al estudiante activo.
- Búsqueda y filtrado por texto, tipo, categoría y nivel.
- Envío de propuestas de intercambio con selección de la habilidad ofrecida.
- Aceptación o rechazo de propuestas recibidas y consulta de propuestas enviadas.
- Actualización de los datos del perfil, cambio de contraseña en `/perfil` y visualización de la actividad del estudiante.
- **RF10 — Sesiones de intercambio:** agenda en `/sesiones` con filtros por estado (`Todas`, `Programada`, `Completada`, `Cancelada`), programación y edición mediante modales, marcado como completada y cancelación con confirmación. Solo los participantes de una propuesta **Aceptada** pueden gestionar su sesión y se evita duplicar una sesión activa por propuesta.
- **RF11 — Evaluaciones:** evaluación de la contraparte con calificación entera de **1 a 5 estrellas** y comentario opcional (máx. 300 caracteres) al completar una sesión, con bloqueo de la doble evaluación. La reputación promedio se muestra en el perfil y en las tarjetas de exploración mediante `RatingStars`.
- **RF12 — Administración y moderación:** vista `/admin` con pestañas **Gestión de usuarios** y **Moderación de publicaciones**. El administrador puede suspender o reactivar cuentas (con confirmación y sin poder suspender la propia) y retirar publicaciones inapropiadas junto con sus propuestas asociadas. Las cuentas suspendidas no pueden iniciar sesión. El enlace **Administración** del `Navbar` y la ruta `/admin` solo están disponibles para el rol administrador; cualquier otro usuario es redirigido a `/explorar`.
- Botón **Programar sesión / Ver sesión** en las propuestas aceptadas que enlaza a la agenda.
- Validaciones de sesión y evaluación alineadas a **RNF04**: fecha válida `AAAA-MM-DD`, hora `HH:mm`, duración entera de 1 a 480 minutos, modalidad obligatoria y calificación entera de 1 a 5.
- Validaciones en formularios: campos obligatorios, longitudes mínimas, formato de correo, coincidencia de contraseñas y selección de opciones.
- Interacciones CRUD, filtros, cambio de estado de propuestas, notificaciones y confirmaciones.
- Restablecimiento de los datos de ejemplo conservando la sesión activa.
- Diseño responsive adaptado a **360 px, 768 px y 1366 px**, sin desbordamiento horizontal.

**Credenciales demo de administrador:** `admin@espe.edu.ec` / `espe2026`. La cuenta aparece identificada con el badge **Admin** en el panel de acceso rápido de `/login`.

### Parte B — Arquitectura basada en componentes reutilizables

El código de la aplicación se organiza por responsabilidades dentro de `skillswap-spa/src/`:

```text
skillswap-spa/
├── src/
│   ├── types/                 # Modelos e interfaces TypeScript
│   ├── data/                  # Datos iniciales simulados (solo los usan los servicios)
│   ├── services/              # Acceso a datos: storage, auth, students, skills, proposals, sessions, reviews, profile
│   ├── context/               # Estado global, sesión, rol, carga, errores y consumo de servicios
│   ├── utils/                 # Validaciones, filtros y reputación reutilizables y testeables
│   ├── components/
│   │   ├── ui/                # Componentes base reutilizables (incluye RatingStars)
│   │   ├── layout/            # Navbar (con cierre de sesión), PageHeader, Toast y Footer
│   │   ├── skills/            # SkillCard y formulario de habilidades
│   │   ├── proposals/         # Componentes del dominio de propuestas
│   │   └── sessions/          # Modales de programación (SessionFormModal) y evaluación (ReviewFormModal)
│   ├── pages/                 # LoginPage, ExplorePage, MySkillsPage, ProposalsPage, SessionsPage, ProfilePage y AdminPage
│   ├── test/                  # Configuración global de pruebas
│   ├── App.tsx                # Composición de rutas y layout
│   └── App.css                # Estilos globales y responsive
├── .github/workflows/         # CI/CD con GitHub Actions (en la raíz del repo)
└── package.json
```

#### Componentes reutilizables principales

| Componente | Ubicación | Dónde se reutiliza |
|---|---|---|
| `Button` | `components/ui/Button.tsx` | Todas las páginas, tarjetas, formularios, navbar y modales |
| `Badge` | `components/ui/Badge.tsx` | `SkillCard`, estados de propuestas e intereses del perfil |
| `Modal` | `components/ui/Modal.tsx` | Crear/editar habilidad, enviar propuesta y confirmaciones |
| `EmptyState` | `components/ui/EmptyState.tsx` | `ExplorePage`, `MySkillsPage`, `ProposalsPage` y `SessionsPage` |
| `SkillCard` | `components/skills/SkillCard.tsx` | `ExplorePage` (proponer) y `MySkillsPage` (editar/eliminar) |
| `RatingStars` | `components/ui/RatingStars.tsx` | Reputación en `ProfilePage` y `StudentExploreCard` |
| `SessionFormModal` | `components/sessions/SessionFormModal.tsx` | Programar y editar sesiones en `SessionsPage` |
| `ReviewFormModal` | `components/sessions/ReviewFormModal.tsx` | Evaluar a la contraparte en `SessionsPage` |
| `FormField` | `components/ui/FormField.tsx` | Formularios de habilidades, propuestas, sesiones, evaluaciones y perfil |

También se incorporaron componentes de apoyo como `Avatar`, `Tabs`, `ConfirmDialog`, `StatCard`, `BrandLogo`, `Navbar`, `PageHeader`, `Toast`, `Footer`, `ProposalTableRow`, `ProposalCard`, `ProposalContact`, `ProposalActions`, `StatusBadge`, `RatingStars`, `SessionFormModal` y `ReviewFormModal`.

#### Flujo unidireccional de datos

Las páginas actúan como contenedores y son responsables de la lógica y del estado. Los componentes hijos reciben la información mediante **props** y notifican las acciones del usuario mediante **callbacks**, sin modificar directamente el estado del padre:

- `SkillCard` recibe `skill`, `owner`, `mode` y callbacks como `onPropose`, `onEdit` y `onDelete`.
- `Modal` recibe `isOpen`, `title`, `onClose` y su contenido mediante `children`.
- `EmptyState` recibe `title`, `description`, `actionLabel` y `onAction`.
- `Button`, `Badge` y `FormField` reciben datos y eventos mediante props tipadas.

De esta forma, el flujo se mantiene claro y predecible: **el padre pasa datos y recibe eventos; el hijo renderiza y emite acciones** (`onEdit`, `onDelete`, `onPropose`, `onClose`, `onAction`, `onStatusChange`).

### Parte C — Manejo de estado y datos simulados

La Parte C incorpora una **capa de servicios** que desacopla la interfaz del origen de los datos. Los componentes y las páginas ya no leen `localStorage` ni importan arreglos de `src/data/`; el estado global es el único punto que consume los servicios y sincroniza la interfaz de forma reactiva.

#### Arquitectura en capas

```text
UI (páginas y componentes)
        │  consume estado y callbacks
        ▼
Context (src/context/)
        │  único consumidor de los servicios
        ▼
Services (src/services/)
        │  contrato asíncrono Promise<T>
        ▼
LocalStorage + datos simulados (src/data/)
```

Esta separación prepara la migración de la Unidad 3: cuando exista una API REST, solo se reemplaza la implementación interna de los servicios por peticiones `fetch`; las páginas, los componentes y el contexto mantienen el mismo contrato.

#### Servicios implementados

| Archivo | Responsabilidad | Operaciones principales |
|---|---|---|
| `services/storageService.ts` | Helper genérico y tipado para `localStorage`, con `JSON.parse` protegido y manejo seguro de errores | `getItem`, `setItem`, `removeItem`, `clearAll` |
| `services/authService.ts` | Gestión de sesión simulada, inicio de sesión por credenciales o cuenta demo y registro de cuentas; rechaza cuentas suspendidas | `getSessionStudentId`, `login`, `register`, `loginAsStudent`, `logout` |
| `services/studentsService.ts` | Gestión de las 7 cuentas demo (6 estudiantes y 1 administrador) persistidas en `localStorage`, con normalización de rol y estado | `getAll`, `getById`, `getByEmail`, `updateProfile`, `register`, `updatePassword`, `setAccountStatus`, `reset` |
| `services/skillsService.ts` | Encapsula las operaciones sobre habilidades asociadas al estudiante activo y la moderación administrativa | `getAll`, `create`, `update`, `remove`, `moderateRemove`, `reset` |
| `services/proposalsService.ts` | Encapsula las operaciones sobre propuestas enviadas por el estudiante activo | `getAll`, `create`, `updateStatus`, `removeBySkill`, `getReceiverId`, `reset` |
| `services/sessionsService.ts` | Gestión de las sesiones de intercambio derivadas de propuestas aceptadas, con autorización por participante | `getAll`, `create`, `update`, `updateStatus`, `reset` |
| `services/reviewsService.ts` | Evaluaciones 1–5 estrellas de la contraparte en sesiones completadas, sin doble evaluación | `getAll`, `create`, `reset` |
| `services/profileService.ts` | Actualización del perfil del estudiante activo sobre `studentsService` | `updateProfile`, `reset` |
| `services/index.ts` | Exportación centralizada de todos los servicios | — |

Todos los métodos públicos devuelven `Promise<T>` mediante funciones `async`, incluso cuando la respuesta es inmediata. Así se simula el contrato asíncrono de una API real.

#### Persistencia y estado de carga

Los servicios utilizan claves independientes para cada dominio:

| Clave | Contenido |
|---|---|
| `skillswap:students:v1` | Lista persistida de las 7 cuentas demo (perfil, contraseña, rol y estado) |
| `skillswap:session:v1` | Identificador del estudiante con sesión activa |
| `skillswap:profile:v1` | Clave heredada de perfil (limpiada al restablecer datos demo) |
| `skillswap:skills:v1` | Habilidades de la comunidad |
| `skillswap:proposals:v1` | Propuestas de intercambio |
| `skillswap:sessions:v1` | Sesiones de intercambio (RF10) |
| `skillswap:reviews:v1` | Evaluaciones de participantes (RF11) |

El contexto (`src/context/SkillSwapContext.tsx`) administra:

- `currentUser` e `isAuthenticated`: estado de la sesión activa restaurada desde `authService.getSessionStudentId()`.
- `isAdmin`: derivado de `currentUser.role === 'admin'`; controla el enlace **Administración** y la protección de `/admin`.
- `login()`, `register()`, `loginWithStudentId()`, `logout()` y `changePassword()`: acciones de autenticación, registro y seguridad conectadas a los servicios. `login` y `loginWithStudentId` devuelven un resultado discriminado (`AuthResult`) que permite mostrar el mensaje de cuenta suspendida en `LoginPage`.
- `isLoading`: indica la carga inicial de los datos y muestra una pantalla de espera.
- `error`: conserva el mensaje de cualquier fallo y permite reintentar la carga o cerrar el aviso.
- `reloadData()`: vuelve a consultar los servicios.
- `resetDemoData()`: limpia las claves persistidas y restablece los datos de prueba iniciales manteniendo la sesión activa si existía.

Las acciones `login`, `register`, `loginWithStudentId`, `logout`, `changePassword`, `addSkill`, `updateSkill`, `deleteSkill`, `createProposal`, `setProposalStatus`, `createSession`, `updateSession`, `setSessionStatus`, `createReview`, `setUserStatus`, `moderateDeleteSkill` y `updateProfile` son asíncronas, actualizan el estado solo cuando el servicio confirma la operación y devuelven un booleano (o un resultado discriminado en `register` y en las acciones de autenticación) para que las páginas notifiquen el resultado correcto. Las operaciones de edición/eliminación de habilidades, de respuesta a propuestas, la gestión de sesiones/evaluaciones y las acciones administrativas reciben el `currentUserId` y rechazan acciones sobre recursos ajenos, propuestas no aceptadas, sesiones no completadas o actores que no sean administradores. Al eliminar una habilidad, el servicio de propuestas también elimina las propuestas asociadas para evitar referencias huérfanas; la moderación administrativa aplica la misma limpieza sobre las propuestas asociadas.

---

### Parte D – Pruebas básicas y calidad

Se incorporó una suite de pruebas automatizadas con **Vitest** y **Testing Library**, configurada con entorno `jsdom`, `globals: true` y setup en `src/test/setup.ts`.

#### Pruebas implementadas

| Archivo | Tipo | Cobertura |
|---|---|---|
| `src/utils/validation.test.ts` | Unitaria | Validaciones de habilidad, propuesta, perfil con WhatsApp, inicio de sesión, registro (`validateRegisterForm`) y cambio de contraseña |
| `src/utils/whatsapp.test.ts` | Unitaria | Normalización del número, mensaje prearmado y enlace `wa.me` codificado |
| `src/utils/filterSkills.test.ts` | Unitaria | Búsqueda y filtrado por texto, categoría, nivel, tipo y exclusión del usuario activo |
| `src/utils/groupSkillsByStudent.test.ts` | Unitaria | Agrupación de habilidades por estudiante entre ofrecidas y solicitadas |
| `src/services/authorization.test.ts` | Unitaria | Rechazo de edición/eliminación de habilidades ajenas y de respuestas a propuestas no recibidas o ya respondidas |
| `src/utils/sessionValidation.test.ts` | Unitaria | Validaciones RNF04 de sesión (fecha, hora, duración 1–480, modalidad) y de evaluación (rating entero 1–5, comentario ≤ 300) |
| `src/services/sessionReviewAuthorization.test.ts` | Unitaria | Autorización de sesiones (propuestas aceptadas, participantes, sesión activa única) y de evaluaciones (sesión completada, participante, doble evaluación) |
| `src/services/adminAuthorization.test.ts` | Unitaria | RF12: rechazo de acciones administrativas a actores no admin, suspensión/reactivación de cuentas, bloqueo de auto-suspensión, login de cuentas suspendidas y moderación con limpieza de propuestas |
| `src/components/skills/SkillCard.test.tsx` | Componente | Renderizado en modo `explore` y `manage`, datos visibles y callbacks `onPropose`, `onEdit`, `onDelete` |
| `src/components/skills/SkillFormModal.test.tsx` | Interacción UI | Envío inválido muestra errores visibles y no ejecuta `onSave`; envío válido dispara el guardado con los datos limpios |
| `src/components/proposals/ProposalFormModal.test.tsx` | Interacción UI | Selección bidireccional de habilidades según tipo ofrecida/solicitada, validaciones y envío de propuesta |
| `src/components/sessions/ReviewFormModal.test.tsx` | Interacción UI | Error visible sin estrellas, selección accesible de 1–5 estrellas y envío de la evaluación con comentario |
| `src/pages/LoginPage.test.tsx` | Interacción UI | Formulario y cuentas rápidas demo, credenciales inválidas, login válido, acceso rápido, registro exitoso y rechazo por correo duplicado |
| `src/pages/AdminPage.test.tsx` | Interacción UI | RF12: renderizado de la gestión de usuarios, suspensión con confirmación, búsqueda y eliminación de publicaciones desde la moderación |

#### Cómo ejecutar las pruebas

```bash
cd skillswap-spa
npm run test
```

Para modo observador durante el desarrollo:

```bash
npm run test:watch
```

#### Mejoras de accesibilidad aplicadas

- **Semántica HTML:** uso consistente de `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>` y jerarquía lógica de encabezados `<h1>`–`<h3>`.
- **Navegación y controles:** `aria-label` en controles con ícono, `aria-expanded` y `aria-controls` en el menú hamburguesa, y `aria-label` en la navegación principal.
- **Modales:** `Modal` implementa `role="dialog"`, `aria-modal="true"`, `aria-labelledby` y `aria-describedby`.
- **Formularios:** asociación correcta `label htmlFor`/`id`, `aria-invalid` y `aria-describedby` en campos con error.
- **Mensajes de estado:** errores de campo con `role="alert"`, banner global con `role="alert"` y notificaciones `Toast` con `aria-live="polite"`.

### Parte E – Despliegue automatizado

La aplicación se despliega automáticamente en **GitHub Pages** mediante un flujo de CI/CD definido en `.github/workflows/deploy.yml`.

#### Flujo de GitHub Actions

- **Disparadores:** `push` a `main` y ejecución manual con `workflow_dispatch`.
- **Job `build-and-test`:** ejecuta en `./skillswap-spa` con Node 20 y caché de npm; corre `npm ci`, `npm run lint`, `npm run test`, `npm run build`; configura Pages y sube `skillswap-spa/dist` con `actions/upload-pages-artifact@v3`.
- **Job `deploy`:** depende de `build-and-test`, usa permisos `pages: write` e `id-token: write`, y publica con `actions/deploy-pages@v4`.

#### Configuración para producción

- Vite usa `base: process.env.GITHUB_ACTIONS ? '/U2Proyecto_ProInteCompWeb_G4/' : '/'`.
- La SPA usa `HashRouter` para evitar errores 404 al recargar rutas en GitHub Pages.

**Enlace de producción:** [https://elian-zmb.github.io/U2Proyecto_ProInteCompWeb_G4/](https://elian-zmb.github.io/U2Proyecto_ProInteCompWeb_G4/)

---

## Instalación y ejecución local

### Requisitos previos

- Node.js instalado.
- npm disponible.
- Git para clonar el repositorio.

### Clonar el repositorio

```bash
git clone https://github.com/Elian-Zmb/U2Proyecto_ProInteCompWeb_G4.git
cd U2Proyecto_ProInteCompWeb_G4/skillswap-spa
```

### Instalar dependencias

```bash
npm install
```

### Ejecutar en modo desarrollo

```bash
npm run dev
```

Vite mostrará la URL local de la aplicación, normalmente `http://localhost:5173`.

### Compilar para producción

```bash
npm run build
```

### Ejecutar el linter

```bash
npm run lint
```

### Ejecutar pruebas automatizadas

```bash
npm run test
```

### Vista previa de la compilación (opcional)

```bash
npm run preview
```

---

## Verificación del proyecto

- La aplicación compila correctamente con `npm run build`.
- El análisis estático finaliza sin errores ni advertencias con `npm run lint`.
- Las pruebas automatizadas pasan con `npm run test` (**14 archivos y 86 pruebas automatizadas** con Vitest).
- Las siete vistas (`/login`, `/explorar`, `/mis-habilidades`, `/propuestas`, `/sesiones`, `/perfil` y `/admin`) fueron verificadas en navegador sin errores de consola.
- La autenticación simulada, el cambio de contraseña en `/perfil`, el cierre de sesión en el `Navbar`, el CRUD, las propuestas, la agenda de sesiones (RF10), las evaluaciones (RF11), la administración de usuarios y la moderación de publicaciones (RF12) y el perfil funcionan a través de la capa de servicios, con persistencia por dominio en `localStorage`.
- El restablecimiento de datos de ejemplo limpia las claves persistidas y recupera los datos simulados iniciales.
- Se aplicaron mejoras de semántica HTML y accesibilidad (ARIA, labels, roles y estados de error).
- El diseño responsive fue comprobado en 360 px, 768 px y 1366 px.
- El flujo de GitHub Actions compila, ejecuta lint, ejecuta pruebas y despliega la SPA en GitHub Pages.

---

## Equipo de desarrollo

- Elian Zambrano
- Kelvin Quezada
- Gabriel Paredes

**Universidad de las Fuerzas Armadas ESPE — ITIN**  
**Programación Integrativa de Componentes Web**
