import { addDays, format, startOfWeek } from 'date-fns';
import { Profile, VkStore } from '../types/vk';

export const STORAGE_KEY = 'vk1';
const CURRENT_VERSION = 2;

export function createId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export const DEFAULT_PROFILE: Profile = {
  name: 'Vielka García Valdez',
  initials: 'VK',
  career: 'Medicina',
  university: 'UCATECI',
  pomodoroMinutes: 25,
};

function fmt(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function createDemoStore(): VkStore {
  const today = new Date();
  const monday = startOfWeek(today, { weekStartsOn: 1 });
  const dayISO = (offsetFromToday: number) => fmt(addDays(today, offsetFromToday));
  const weekDayISO = (monIndex: number) => fmt(addDays(monday, monIndex));
  const nowISO = new Date().toISOString();

  const term10 = 'term_demo_10';
  const termPre = 'term_demo_pre';

  const cCardio = 'course_demo_cardio';
  const cPed = 'course_demo_ped';
  const cNeumo = 'course_demo_neumo';
  const cCirugia = 'course_demo_cirugia';
  const cGineco = 'course_demo_gineco';

  return {
    version: CURRENT_VERSION,
    profile: { ...DEFAULT_PROFILE },
    terms: [
      { id: term10, name: '10.º cuatrimestre · 2026', createdAt: nowISO, isDemo: true },
      { id: termPre, name: 'Preinternado', createdAt: nowISO, isDemo: true },
    ],
    courses: [
      {
        id: cCardio,
        name: 'Cardiología',
        termId: term10,
        code: 'MED-412',
        section: '01',
        professor: 'Dr. Alejandro Martínez',
        notes: 'Énfasis en electrocardiografía, insuficiencia cardíaca y síndromes coronarios.',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: cPed,
        name: 'Pediatría II',
        termId: term10,
        code: 'MED-418',
        section: '02',
        professor: 'Dra. Carmen Rodríguez',
        notes: 'Desarrollo infantil, esquema de vacunación y urgencias pediátricas.',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: cNeumo,
        name: 'Neumología',
        termId: term10,
        code: 'MED-421',
        section: '01',
        professor: 'Dr. Rafael Gómez',
        notes: 'Patología pulmonar obstructiva, neumonías adquiridas en comunidad y espirometría.',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: cCirugia,
        name: 'Cirugía',
        termId: termPre,
        code: 'MED-430',
        section: '01',
        professor: 'Dr. Luis Peña',
        notes: 'Abdomen agudo, manejo perioperatorio y principios de sutura.',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: cGineco,
        name: 'Ginecología',
        termId: termPre,
        code: 'MED-435',
        section: '01',
        professor: 'Dra. Laura Jiménez',
        notes: 'Salud reproductiva, control ginecológico y patología benigna.',
        createdAt: nowISO,
        isDemo: true,
      },
    ],
    classes: [
      {
        id: 'cls_demo_cardio',
        title: 'Clase de Cardiología',
        courseId: cCardio,
        startDate: weekDayISO(0),
        startTime: '08:00',
        endTime: '10:00',
        room: 'Aula C-204',
        notes: 'Llevar regla de ECG y guía de arritmias.',
        repeatWeekly: true,
        repeatUntil: dayISO(120),
        isDemo: true,
      },
      {
        id: 'cls_demo_neumo',
        title: 'Seminario de Neumología',
        courseId: cNeumo,
        startDate: weekDayISO(1),
        startTime: '10:30',
        endTime: '12:30',
        room: 'Aula B-108',
        notes: 'Revisión de radiografías de tórax.',
        repeatWeekly: true,
        repeatUntil: dayISO(120),
        isDemo: true,
      },
      {
        id: 'cls_demo_cardio_wed',
        title: 'Clase de Cardiología',
        courseId: cCardio,
        startDate: dayISO(0),
        startTime: '09:00',
        endTime: '10:30',
        room: 'Aula C-204',
        notes: 'Discusión de trazados normales y bloqueos AV.',
        repeatWeekly: true,
        repeatUntil: dayISO(120),
        isDemo: true,
      },
      {
        id: 'cls_demo_cirugia',
        title: 'Clase magistral de Cirugía',
        courseId: cCirugia,
        startDate: weekDayISO(3),
        startTime: '14:00',
        endTime: '16:00',
        room: 'Anfiteatro 1',
        notes: 'Casos clínicos de abdomen agudo.',
        repeatWeekly: true,
        repeatUntil: dayISO(120),
        isDemo: true,
      },
    ],
    rotations: [
      {
        id: 'rot_demo_ped',
        name: 'Práctica de Pediatría',
        courseId: cPed,
        hospital: 'Hospital Regional Universitario',
        service: 'Pediatría — Consulta y Sala',
        supervisor: 'Dra. Carmen Rodríguez',
        date: dayISO(0),
        entryTime: '07:00',
        exitTime: '12:00',
        hours: 5,
        observedProcedures: 'Evaluación de reflejos del recién nacido, otoscopia pediátrica.',
        performedProcedures: 'Toma de signos vitales pediátricos y somatometría.',
        caseDiscussions: 'Manejo inicial de bronquiolitis y criterios de hospitalización.',
        learnings: 'Cálculo rápido de líquidos de mantenimiento por regla de Holliday-Segar.',
        notes: 'Recordar llevar estetoscopio pediátrico y tabla de percentiles.',
        isDemo: true,
      },
      {
        id: 'rot_demo_gine',
        name: 'Horas prácticas de Ginecología',
        courseId: cGineco,
        hospital: 'Hospital Regional Universitario',
        service: 'Ginecología y Obstetricia',
        supervisor: 'Dra. Laura Jiménez',
        date: dayISO(-2),
        entryTime: '08:00',
        exitTime: '14:00',
        hours: 6,
        observedProcedures: 'Ultrasonido pélvico y toma de citología cervical.',
        performedProcedures: 'Elaboración de historia clínica ginecológica bajo supervisión.',
        caseDiscussions: 'Enfoque diagnóstico del sangrado uterino anormal.',
        learnings: 'Importancia de la anamnesis ordenada y el trato empático en consulta.',
        notes: 'Sin datos identificativos de pacientes.',
        isDemo: true,
      },
    ],
    events: [
      {
        id: 'ev_demo_grupo',
        title: 'Grupo de estudio',
        courseId: cCardio,
        date: dayISO(0),
        startTime: '17:00',
        endTime: '19:00',
        location: 'Biblioteca Central · Sala 3',
        description: 'Práctica de interpretación rápida de electrocardiogramas.',
        notes: 'Llevar casos del parcial anterior.',
        color: '#7CA192',
        isDemo: true,
      },
      {
        id: 'ev_demo_congreso',
        title: 'Jornada de Medicina Interna',
        courseId: cNeumo,
        date: dayISO(9),
        startTime: '09:00',
        endTime: '13:00',
        location: 'Auditorio UCATECI',
        description: 'Ponencias sobre actualización en neumonía nosocomial.',
        notes: 'Confirmar asistencia.',
        color: '#C68D7D',
        isDemo: true,
      },
    ],
    exams: [
      {
        id: 'ex_demo_cardio',
        title: 'Parcial de Cardiología',
        courseId: cCardio,
        date: dayISO(4),
        time: '09:00',
        location: 'Aula C-204',
        topics: [
          { id: 'top_1', text: 'Electrocardiograma normal y cálculo de frecuencia', done: true },
          { id: 'top_2', text: 'Arritmias supraventriculares y fibrilación auricular', done: true },
          { id: 'top_3', text: 'Síndrome coronario agudo', done: false },
          { id: 'top_4', text: 'Insuficiencia cardíaca aguda y crónica', done: false },
        ],
        notes: 'Enfocarse en criterios diagnósticos y manejo inicial.',
        grade: null,
        weight: 30,
        isDemo: true,
      },
      {
        id: 'ex_demo_neumo',
        title: 'Examen de Neumología',
        courseId: cNeumo,
        date: dayISO(10),
        time: '11:00',
        location: 'Aula B-108',
        topics: [
          { id: 'top_5', text: 'Neumonía adquirida en la comunidad', done: true },
          { id: 'top_6', text: 'Interpretación de espirometría', done: false },
          { id: 'top_7', text: 'EPOC y exacerbaciones', done: false },
        ],
        notes: 'Repasar escalas CURB-65 y tratamiento empírico.',
        grade: null,
        weight: 25,
        isDemo: true,
      },
    ],
    tasks: [
      {
        id: 'tsk_demo_caso',
        title: 'Entrega de caso clínico',
        courseId: cPed,
        dueDate: dayISO(1),
        dueTime: '23:59',
        priority: 'alta',
        status: 'en_progreso',
        description: 'Redactar evolución y plan terapéutico en formato SOAP.',
        notes: 'Usar datos anonimizados.',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: 'tsk_demo_ecg',
        title: 'Repasar electrocardiogramas',
        courseId: cCardio,
        dueDate: dayISO(2),
        dueTime: '18:00',
        priority: 'alta',
        status: 'por_hacer',
        description: 'Resolver 15 trazados de práctica identificando ritmo, eje e intervalos.',
        notes: '',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: 'tsk_demo_neumo',
        title: 'Resumen de neumonía',
        courseId: cNeumo,
        dueDate: dayISO(5),
        dueTime: '20:00',
        priority: 'media',
        status: 'por_hacer',
        description: 'Cuadro comparativo de agentes etiológicos y esquemas antibióticos.',
        notes: '',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: 'tsk_demo_ped',
        title: 'Leer capítulo de Pediatría',
        courseId: cPed,
        dueDate: dayISO(6),
        dueTime: '16:00',
        priority: 'baja',
        status: 'por_hacer',
        description: 'Lectura sobre crecimiento y hitos del desarrollo del primer año.',
        notes: '',
        createdAt: nowISO,
        isDemo: true,
      },
      {
        id: 'tsk_demo_done',
        title: 'Fichas de anatomía cardíaca',
        courseId: cCardio,
        dueDate: dayISO(-1),
        dueTime: '19:00',
        priority: 'media',
        status: 'completado',
        description: 'Repaso de válvulas, irrigación coronaria y sistema de conducción.',
        notes: '',
        createdAt: nowISO,
        isDemo: true,
      },
    ],
    notes: [
      {
        id: 'note_demo_ecg',
        title: 'Interpretación del ECG',
        courseId: cCardio,
        content:
          'Secuencia sistemática de lectura\n\n' +
          '1. Frecuencia cardíaca\n' +
          'Si el ritmo es regular: 300 dividido entre el número de cuadros grandes entre dos ondas R sucesivas (o 1500 entre cuadros pequeños).\n\n' +
          '2. Ritmo\n' +
          'Confirmar presencia de onda P antes de cada complejo QRS, morfología constante y positiva en DI, DII y aVF, y negativa en aVR.\n\n' +
          '3. Eje eléctrico\n' +
          'Evaluar la polaridad del QRS en DI y aVF:\n' +
          '• Positivo / positivo: eje normal (0° a +90°).\n' +
          '• Positivo en DI y negativo en aVF: desviación izquierda.\n' +
          '• Negativo en DI y positivo en aVF: desviación derecha.\n\n' +
          '4. Intervalos clave\n' +
          '• PR: 0.12 a 0.20 s (3 a 5 cuadros pequeños).\n' +
          '• QRS: menor de 0.12 s.\n' +
          '• QTc: idealmente menor de 450 ms en hombres y 460 ms en mujeres.\n\n' +
          '5. Segmento ST y onda T\n' +
          'Buscar elevaciones o descensos del ST respecto al punto J, correlacionando siempre con la clínica del paciente.',
        createdAt: nowISO,
        updatedAt: nowISO,
        isDemo: true,
      },
    ],
    grades: [
      {
        id: 'grd_demo_1',
        courseId: cCardio,
        category: 'primer_parcial',
        title: 'Primer parcial de Cardiología',
        score: 92,
        weight: 20,
        date: dayISO(-6),
        notes: 'Buen dominio del ciclo cardíaco y ECG normal.',
        attachments: [],
        isDemo: true,
      },
      {
        id: 'grd_demo_2',
        courseId: cPed,
        category: 'trabajo_practico',
        title: 'Trabajo práctico de historia clínica',
        score: 89,
        weight: 10,
        date: dayISO(-3),
        notes: 'Mejorar precisión en esquemas de vacunación.',
        attachments: [],
        isDemo: true,
      },
    ],
  };
}

export function createEmptyStore(profile?: Profile): VkStore {
  return {
    version: CURRENT_VERSION,
    profile: profile ? { ...DEFAULT_PROFILE, ...profile } : { ...DEFAULT_PROFILE },
    terms: [],
    courses: [],
    classes: [],
    exams: [],
    tasks: [],
    notes: [],
    events: [],
    rotations: [],
    grades: [],
  };
}

/**
 * Carga compatible con versiones previas guardadas bajo la clave localStorage "vk1".
 * Nunca sobrescribe ni elimina datos existentes durante la migración.
 */
export function loadStore(): VkStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createDemoStore();
      saveStore(demo);
      return demo;
    }
    const parsed = JSON.parse(raw) as Partial<VkStore>;
    return migrateStore(parsed);
  } catch {
    return createDemoStore();
  }
}

export function migrateStore(raw: Partial<VkStore>): VkStore {
  const safeArray = <T,>(val: unknown): T[] => (Array.isArray(val) ? (val as T[]) : []);
  const prof: Partial<Profile> =
    raw.profile && typeof raw.profile === 'object' ? (raw.profile as Partial<Profile>) : {};
  const mergedProfile: Profile = {
    name: typeof prof.name === 'string' && prof.name.trim() ? prof.name : DEFAULT_PROFILE.name,
    initials:
      typeof prof.initials === 'string' && prof.initials.trim()
        ? prof.initials.slice(0, 4).toUpperCase()
        : DEFAULT_PROFILE.initials,
    career: typeof prof.career === 'string' ? prof.career : DEFAULT_PROFILE.career,
    university: typeof prof.university === 'string' ? prof.university : DEFAULT_PROFILE.university,
    pomodoroMinutes:
      typeof prof.pomodoroMinutes === 'number' && prof.pomodoroMinutes >= 1 && prof.pomodoroMinutes <= 180
        ? prof.pomodoroMinutes
        : DEFAULT_PROFILE.pomodoroMinutes,
  };

  const courses = safeArray<Record<string, unknown>>(raw.courses).map((c) => ({
    id: String(c.id || createId('course')),
    name: String(c.name || 'Materia sin nombre'),
    termId: typeof c.termId === 'string' && c.termId ? c.termId : null,
    code: String(c.code || ''),
    section: String(c.section || ''),
    professor: String(c.professor || ''),
    notes: String(c.notes || ''),
    createdAt: String(c.createdAt || new Date().toISOString()),
    isDemo: Boolean(c.isDemo),
  }));

  return {
    version: CURRENT_VERSION,
    profile: mergedProfile,
    terms: safeArray(raw.terms),
    courses,
    classes: safeArray(raw.classes),
    exams: safeArray(raw.exams),
    tasks: safeArray(raw.tasks),
    notes: safeArray(raw.notes),
    events: safeArray(raw.events),
    rotations: safeArray(raw.rotations),
    grades: safeArray(raw.grades),
  };
}

export function saveStore(store: VkStore): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.error('No se pudo guardar en localStorage:', err);
  }
}

export function validateBackupJson(text: string): { ok: true; store: VkStore } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(text) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'El archivo no tiene el formato JSON esperado de Vk Studio.' };
    }
    const obj = parsed as Partial<VkStore>;
    const hasAnyKey =
      'profile' in obj ||
      'courses' in obj ||
      'tasks' in obj ||
      'exams' in obj ||
      'notes' in obj ||
      'terms' in obj;
    if (!hasAnyKey) {
      return { ok: false, error: 'El archivo no contiene secciones válidas de Vk Studio.' };
    }
    return { ok: true, store: migrateStore(obj) };
  } catch {
    return { ok: false, error: 'El archivo JSON está dañado o mal formateado.' };
  }
}

export function removeDemoRecordsOnly(store: VkStore): VkStore {
  const keptTerms = store.terms.filter((t) => !t.isDemo);
  const keptTermIds = new Set(keptTerms.map((t) => t.id));
  const keptCourses = store.courses
    .filter((c) => !c.isDemo)
    .map((c) => ({ ...c, termId: c.termId && keptTermIds.has(c.termId) ? c.termId : null }));
  const keptCourseIds = new Set(keptCourses.map((c) => c.id));
  const fixCourse = (id: string | null) => (id && keptCourseIds.has(id) ? id : null);

  return {
    ...store,
    terms: keptTerms,
    courses: keptCourses,
    classes: store.classes.filter((x) => !x.isDemo).map((x) => ({ ...x, courseId: fixCourse(x.courseId) })),
    exams: store.exams.filter((x) => !x.isDemo).map((x) => ({ ...x, courseId: fixCourse(x.courseId) })),
    tasks: store.tasks.filter((x) => !x.isDemo).map((x) => ({ ...x, courseId: fixCourse(x.courseId) })),
    notes: store.notes.filter((x) => !x.isDemo).map((x) => ({ ...x, courseId: fixCourse(x.courseId) })),
    events: store.events.filter((x) => !x.isDemo).map((x) => ({ ...x, courseId: fixCourse(x.courseId) })),
    rotations: store.rotations.filter((x) => !x.isDemo).map((x) => ({ ...x, courseId: fixCourse(x.courseId) })),
    grades: store.grades.filter((x) => !x.isDemo && keptCourseIds.has(x.courseId)),
  };
}
