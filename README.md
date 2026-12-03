# SkillSwap — Plataforma de Intercambio de Conocimientos entre Estudiantes

Aplicación web SPA desarrollada como proyecto académico para facilitar el intercambio de conocimientos entre estudiantes universitarios. Permite publicar habilidades ofrecidas y solicitadas, explorar la comunidad, enviar propuestas de intercambio y gestionar el estado de cada solicitud.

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

El estado de la aplicación se administra con **Context API** y se persiste en **localStorage**, lo que permite conservar habilidades, propuestas y datos del perfil entre sesiones del navegador.

### Stack tecnológico

| Tecnología | Uso |
|---|---|
| React | Construcción de la interfaz mediante componentes |
| TypeScript | Tipado estático de modelos, props y estado |
| Vite | Entorno de desarrollo y compilación |
| React Router | Navegación entre las vistas de la SPA |
| Lucide React | Iconografía de la interfaz |
| Context API + localStorage | Estado global y persistencia local |
| Oxlint | Análisis estático del código |

---

## Avance implementado — Unidad 2

### Parte A — Aplicación SPA funcional

La aplicación cuenta con cuatro vistas principales conectadas mediante navegación SPA:

| Ruta | Vista | Propósito |
|---|---|---|
| `/explorar` | Explorar habilidades | Buscar y filtrar habilidades de la comunidad |
| `/mis-habilidades` | Mis habilidades | Crear, editar y eliminar habilidades propias |
| `/propuestas` | Propuestas | Enviar, revisar y cambiar el estado de propuestas |
| `/perfil` | Mi perfil | Consultar y actualizar los datos personales |

**Requerimientos funcionales implementados:** **RF03, RF04, RF05, RF06, RF08 y RF09**.

La Parte A incluye:

- Navegación funcional entre las cuatro vistas de la SPA.
- Publicación, edición y eliminación de habilidades ofrecidas y solicitadas.
- Búsqueda y filtrado por texto, tipo, categoría y nivel.
- Envío de propuestas de intercambio con selección de la habilidad ofrecida.
- Aceptación o rechazo de propuestas recibidas y consulta de propuestas enviadas.
- Actualización de los datos del perfil y visualización de la actividad del estudiante.
- Validaciones en formularios: campos obligatorios, longitudes mínimas, formato de correo y selección de opciones.
- Interacciones CRUD, filtros, cambio de estado de propuestas, notificaciones y confirmaciones.
- Restablecimiento de los datos de ejemplo.
- Diseño responsive adaptado a **360 px, 768 px y 1366 px**, sin desbordamiento horizontal.

### Parte B — Arquitectura basada en componentes reutilizables

El código de la aplicación se organiza por responsabilidades dentro de `skillswap-spa/src/`:

```text
skillswap-spa/
├── src/
│   ├── types/                 # Modelos e interfaces TypeScript
│   ├── data/                  # Datos iniciales simulados
│   ├── context/               # Estado global, store y persistencia
│   ├── components/
│   │   ├── ui/                # Componentes base reutilizables
│   │   ├── layout/            # Navbar, PageHeader, Toast y Footer
│   │   ├── skills/            # SkillCard y formulario de habilidades
│   │   └── proposals/         # Componentes del dominio de propuestas
│   ├── pages/                 # ExplorePage, MySkillsPage, ProposalsPage y ProfilePage
│   ├── App.tsx                # Composición de rutas y layout
│   └── App.css                # Estilos globales y responsive
└── package.json
```

#### Componentes reutilizables principales

| Componente | Ubicación | Dónde se reutiliza |
|---|---|---|
| `Button` | `components/ui/Button.tsx` | Todas las páginas, tarjetas, formularios, navbar y modales |
| `Badge` | `components/ui/Badge.tsx` | `SkillCard`, estados de propuestas e intereses del perfil |
| `Modal` | `components/ui/Modal.tsx` | Crear/editar habilidad, enviar propuesta y confirmaciones |
| `EmptyState` | `components/ui/EmptyState.tsx` | `ExplorePage`, `MySkillsPage` y `ProposalsPage` |
| `SkillCard` | `components/skills/SkillCard.tsx` | `ExplorePage` (proponer) y `MySkillsPage` (editar/eliminar) |
| `FormField` | `components/ui/FormField.tsx` | Formularios de habilidades, propuestas y perfil |

También se incorporaron componentes de apoyo como `Avatar`, `Tabs`, `ConfirmDialog`, `StatCard`, `Navbar`, `PageHeader`, `Toast`, `Footer`, `ProposalTableRow`, `ProposalCard`, `ProposalActions` y `StatusBadge`.

#### Flujo unidireccional de datos

Las páginas actúan como contenedores y son responsables de la lógica y del estado. Los componentes hijos reciben la información mediante **props** y notifican las acciones del usuario mediante **callbacks**, sin modificar directamente el estado del padre:

- `SkillCard` recibe `skill`, `owner`, `mode` y callbacks como `onPropose`, `onEdit` y `onDelete`.
- `Modal` recibe `isOpen`, `title`, `onClose` y su contenido mediante `children`.
- `EmptyState` recibe `title`, `description`, `actionLabel` y `onAction`.
- `Button`, `Badge` y `FormField` reciben datos y eventos mediante props tipadas.

De esta forma, el flujo se mantiene claro y predecible: **el padre pasa datos y recibe eventos; el hijo renderiza y emite acciones** (`onEdit`, `onDelete`, `onPropose`, `onClose`, `onAction`, `onStatusChange`).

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

### Vista previa de la compilación (opcional)

```bash
npm run preview
```

---

## Verificación del proyecto

- La aplicación compila correctamente con `npm run build`.
- El análisis estático finaliza sin errores ni advertencias con `npm run lint`.
- Las cuatro vistas fueron verificadas en navegador sin errores de consola.
- El diseño responsive fue comprobado en 360 px, 768 px y 1366 px.

---

## Equipo de desarrollo

- Elian Zambrano
- Kelvin Quezada
- Gabriel Paredes

**Universidad de las Fuerzas Armadas ESPE — ITIN**  
**Programación Integrativa de Componentes Web**
