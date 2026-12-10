import type {
  LearningSession,
  Proposal,
  SessionReview,
  Skill,
  Student,
} from '../types'

export const CURRENT_STUDENT_ID = 'est-ana'

export const DEFAULT_DEMO_PASSWORD = 'espe2026'

/** Compañeros simulados: cada estudiante cuenta con acceso independiente en la demo. */
export const OTHER_STUDENTS: Student[] = [
  {
    id: 'est-luis',
    name: 'Luis Cañizares',
    email: 'luis.canizares@espe.edu.ec',
    password: DEFAULT_DEMO_PASSWORD,
    career: 'Ingeniería de Sistemas',
    interests: ['Figma', 'UX', 'Prototipado'],
    description: 'Diseñador interfaces y estudiante de sistemas.',
    avatarColor: '#0ea5e9',
    whatsapp: '593987654321',
  },
  {
    id: 'est-maria',
    name: 'María Fernanda Rojas',
    email: 'mf.rojas@espe.edu.ec',
    password: DEFAULT_DEMO_PASSWORD,
    career: 'Diseño Gráfico',
    interests: ['Ilustración', 'Vector', 'Branding'],
    description: 'Me encanta crear identidades visuales.',
    avatarColor: '#ec4899',
    whatsapp: '593998765432',
  },
  {
    id: 'est-diego',
    name: 'Diego Morales',
    email: 'diego.morales@espe.edu.ec',
    password: DEFAULT_DEMO_PASSWORD,
    career: 'Ingeniería Electrónica',
    interests: ['Arduino', 'Sensores', 'Robótica'],
    description: 'Armo prototipos electrónicos en mi tiempo libre.',
    avatarColor: '#f59e0b',
    whatsapp: '593912345678',
  },
  {
    id: 'est-camila',
    name: 'Camila Torres',
    email: 'camila.torres@espe.edu.ec',
    password: DEFAULT_DEMO_PASSWORD,
    career: 'Comunicación Visual',
    interests: ['Video', 'Color', 'Storytelling'],
    description: 'Edición de video y producción audiovisual.',
    avatarColor: '#8b5cf6',
    whatsapp: '593967890123',
  },
  {
    id: 'est-jorge',
    name: 'Jorge Benítez',
    email: 'jorge.benitez@espe.edu.ec',
    password: DEFAULT_DEMO_PASSWORD,
    career: 'Ingeniería de Sistemas',
    interests: ['Inglés', 'APIs', 'Spring Boot'],
    description: 'Backend, inglés técnico y café.',
    avatarColor: '#14b8a6',
    whatsapp: '593984561237',
  },
]

export const initialProfile: Student = {
  id: CURRENT_STUDENT_ID,
  name: 'Ana Valencia',
  email: 'ana.valencia@espe.edu.ec',
  password: DEFAULT_DEMO_PASSWORD,
  career: 'Ingeniería de Sistemas',
  interests: ['React', 'PostgreSQL', 'Fotografía'],
  description:
    'Estudiante de sexto semestre. Me gusta construir interfaces accesibles y aprender de mis compañeros.',
  avatarColor: '#4f46e5',
  whatsapp: '593991234501',
}

/** Cuenta de administración de la demo (RF12). */
export const ADMIN_STUDENT: Student = {
  id: 'est-admin',
  name: 'Administración SkillSwap',
  email: 'admin@espe.edu.ec',
  password: DEFAULT_DEMO_PASSWORD,
  career: 'Coordinación académica',
  interests: ['Moderación', 'Comunidad', 'Buenas prácticas'],
  description:
    'Cuenta administrativa para gestionar usuarios y moderar publicaciones de la comunidad.',
  avatarColor: '#0f172a',
  whatsapp: '',
  role: 'admin',
  status: 'active',
}

export const initialStudents: Student[] = [
  initialProfile,
  ...OTHER_STUDENTS,
  ADMIN_STUDENT,
]

export const initialSkills: Skill[] = [
  {
    id: 'sk-1',
    ownerId: CURRENT_STUDENT_ID,
    name: 'Desarrollo con React y TypeScript',
    category: 'Programación',
    level: 'Intermedio',
    type: 'Ofrecida',
    description:
      'Te ayudo a crear componentes reutilizables, manejar estado y tipar tus aplicaciones con TypeScript.',
    createdAt: '2026-10-12T09:00:00',
  },
  {
    id: 'sk-2',
    ownerId: CURRENT_STUDENT_ID,
    name: 'Modelado y consultas en PostgreSQL',
    category: 'Bases de Datos',
    level: 'Avanzado',
    type: 'Ofrecida',
    description:
      'Diseño de esquemas, normalización, índices y consultas avanzadas para proyectos universitarios.',
    createdAt: '2026-10-18T14:30:00',
  },
  {
    id: 'sk-3',
    ownerId: CURRENT_STUDENT_ID,
    name: 'Diseño de interfaces en Figma',
    category: 'Diseño Gráfico',
    level: 'Básico',
    type: 'Solicitada',
    description:
      'Quiero aprender a usar componentes, auto layout y prototipos para mejorar mis proyectos web.',
    createdAt: '2026-10-20T11:15:00',
  },
  {
    id: 'sk-4',
    ownerId: CURRENT_STUDENT_ID,
    name: 'Edición de video en CapCut',
    category: 'Edición de Video',
    level: 'Básico',
    type: 'Solicitada',
    description:
      'Necesito aprender cortes, transiciones y subtítulos para presentar mis trabajos en clase.',
    createdAt: '2026-11-02T16:40:00',
  },
  {
    id: 'sk-5',
    ownerId: 'est-luis',
    name: 'Diseño UI y prototipado en Figma',
    category: 'Diseño Gráfico',
    level: 'Avanzado',
    type: 'Ofrecida',
    description:
      'Enseño desde cero a diseñar pantallas, usar auto layout y crear prototipos navegables.',
    createdAt: '2026-10-05T10:20:00',
  },
  {
    id: 'sk-6',
    ownerId: 'est-luis',
    name: 'Fundamentos de React',
    category: 'Programación',
    level: 'Intermedio',
    type: 'Solicitada',
    description:
      'Busco una persona que me explique hooks y manejo de estado con ejemplos prácticos.',
    createdAt: '2026-10-09T08:45:00',
  },
  {
    id: 'sk-7',
    ownerId: 'est-maria',
    name: 'Ilustración vectorial en Illustrator',
    category: 'Diseño Gráfico',
    level: 'Intermedio',
    type: 'Ofrecida',
    description:
      'Aprendes a crear logotipos e ilustraciones con formas, paths y buenas prácticas de color.',
    createdAt: '2026-10-14T13:10:00',
  },
  {
    id: 'sk-8',
    ownerId: 'est-maria',
    name: 'Consultas SQL desde cero',
    category: 'Bases de Datos',
    level: 'Básico',
    type: 'Solicitada',
    description:
      'Quiero entender SELECT, JOIN y group by para mis proyectos de la materia de bases de datos.',
    createdAt: '2026-10-22T17:00:00',
  },
  {
    id: 'sk-9',
    ownerId: 'est-diego',
    name: 'Proyectos con Arduino y sensores',
    category: 'Electrónica',
    level: 'Intermedio',
    type: 'Ofrecida',
    description:
      'Te acompaño a montar tu primer circuito, leer sensores y subir el código a la placa.',
    createdAt: '2026-10-27T12:00:00',
  },
  {
    id: 'sk-10',
    ownerId: 'est-diego',
    name: 'Inglés conversacional',
    category: 'Idiomas',
    level: 'Básico',
    type: 'Solicitada',
    description:
      'Busco practicar conversación informal para mejorar mi pronunciación y confianza.',
    createdAt: '2026-11-01T19:20:00',
  },
  {
    id: 'sk-11',
    ownerId: 'est-camila',
    name: 'Edición de video y colorización',
    category: 'Edición de Video',
    level: 'Avanzado',
    type: 'Ofrecida',
    description:
      'Enseño edición narrativa, corrección de color y exportación para redes y presentaciones.',
    createdAt: '2026-10-11T15:35:00',
  },
  {
    id: 'sk-12',
    ownerId: 'est-camila',
    name: 'Diseño de piezas gráficas',
    category: 'Diseño Gráfico',
    level: 'Intermedio',
    type: 'Solicitada',
    description:
      'Quiero mejorar la composición y tipografía de mis posters y publicaciones.',
    createdAt: '2026-10-25T09:50:00',
  },
  {
    id: 'sk-13',
    ownerId: 'est-jorge',
    name: 'Inglés técnico para entrevistas',
    category: 'Idiomas',
    level: 'Avanzado',
    type: 'Ofrecida',
    description:
      'Practicamos vocabulario técnico y simulamos entrevistas con feedback inmediato.',
    createdAt: '2026-10-30T18:05:00',
  },
  {
    id: 'sk-14',
    ownerId: 'est-jorge',
    name: 'Introducción a electrónica digital',
    category: 'Electrónica',
    level: 'Básico',
    type: 'Solicitada',
    description:
      'Quiero comprender compuertas lógicas y Arduino antes de mi proyecto semestral.',
    createdAt: '2026-11-05T10:40:00',
  },
]

export const initialProposals: Proposal[] = [
  {
    id: 'pr-1',
    senderId: CURRENT_STUDENT_ID,
    offeredSkillId: 'sk-1',
    requestedSkillId: 'sk-5',
    message:
      'Hola Luis, puedo ayudarte con hooks de React si me enseñas auto layout en Figma. ¿Te viene bien el jueves?',
    status: 'Pendiente',
    createdAt: '2026-11-20T10:30:00',
  },
  {
    id: 'pr-2',
    senderId: CURRENT_STUDENT_ID,
    offeredSkillId: 'sk-2',
    requestedSkillId: 'sk-9',
    message:
      'Te ayudo con el modelado de tu base de datos a cambio de una sesión de Arduino con sensores.',
    status: 'Aceptada',
    createdAt: '2026-11-14T16:15:00',
  },
  {
    id: 'pr-3',
    senderId: 'est-luis',
    offeredSkillId: 'sk-5',
    requestedSkillId: 'sk-1',
    message:
      'Ana, me encantaría que me explicaras el uso de context y hooks. Yo te enseño prototipado en Figma.',
    status: 'Pendiente',
    createdAt: '2026-11-24T09:10:00',
  },
  {
    id: 'pr-4',
    senderId: 'est-camila',
    offeredSkillId: 'sk-11',
    requestedSkillId: 'sk-2',
    message:
      'Necesito ayuda con índices en PostgreSQL para mi proyecto. Puedo enseñarte edición y colorización a cambio.',
    status: 'Pendiente',
    createdAt: '2026-11-26T15:45:00',
  },
  {
    id: 'pr-5',
    senderId: 'est-jorge',
    offeredSkillId: 'sk-13',
    requestedSkillId: 'sk-1',
    message:
      'Propongo practicar inglés técnico mientras revisamos tu componente de React. Gracias.',
    status: 'Rechazada',
    createdAt: '2026-11-10T11:00:00',
  },
  {
    id: 'pr-6',
    senderId: 'est-maria',
    offeredSkillId: 'sk-7',
    requestedSkillId: 'sk-2',
    message:
      'A cambio de ilustración vectorial, ¿me ayudas a normalizar las tablas de mi base de datos?',
    status: 'Aceptada',
    createdAt: '2026-11-06T13:25:00',
  },
]

/**
 * Sesiones de intercambio iniciales (RF10). Se vinculan únicamente a
 * propuestas aceptadas del seed: pr-2 (Ana ↔ Diego) y pr-6 (María ↔ Ana).
 */
export const initialSessions: LearningSession[] = [
  {
    id: 'ses-1',
    proposalId: 'pr-2',
    date: '2026-12-18',
    time: '18:00',
    durationMinutes: 60,
    modality: 'Virtual',
    locationOrLink: 'https://meet.google.com/skillswap-ana-diego',
    status: 'Programada',
    createdBy: CURRENT_STUDENT_ID,
    updatedAt: '2026-12-01T10:00:00',
  },
  {
    id: 'ses-2',
    proposalId: 'pr-6',
    date: '2026-11-28',
    time: '16:00',
    durationMinutes: 90,
    modality: 'Presencial',
    locationOrLink: 'Biblioteca ESPE, sala 3',
    status: 'Completada',
    createdBy: 'est-maria',
    updatedAt: '2026-11-29T09:00:00',
  },
]

/** Evaluación inicial (RF11) de María hacia Ana por la sesión completada. */
export const initialReviews: SessionReview[] = [
  {
    id: 'rev-1',
    sessionId: 'ses-2',
    proposalId: 'pr-6',
    reviewerId: 'est-maria',
    reviewedStudentId: CURRENT_STUDENT_ID,
    rating: 5,
    comment:
      'Ana explicó las consultas y la normalización con ejemplos claros. Repetiría el intercambio.',
    createdAt: '2026-11-29T09:10:00',
  },
]
