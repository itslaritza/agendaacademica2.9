export type NavId =
  | 'inicio'
  | 'materias'
  | 'cuatrimestres'
  | 'calendario'
  | 'horario'
  | 'examenes'
  | 'pendientes'
  | 'apuntes'
  | 'eventos'
  | 'rotaciones'
  | 'estadisticas'
  | 'configuracion';

export type TaskStatus = 'por_hacer' | 'en_progreso' | 'completado';
export type TaskPriority = 'alta' | 'media' | 'baja';
export type ActivityCategory = 'Clase' | 'Examen' | 'Pendiente' | 'Evento' | 'Horas prácticas';

export interface Profile {
  name: string;
  initials: string;
  career: string;
  university: string;
  pomodoroMinutes: number;
}

export interface Term {
  id: string;
  name: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface Course {
  id: string;
  name: string;
  termId: string | null; // null = "Sin asignar"
  code: string;
  section: string;
  professor: string;
  notes: string;
  gradeWeights?: Partial<Record<GradeCategory, number>>;
  createdAt: string;
  isDemo?: boolean;
}

export interface ClassSlot {
  id: string;
  title: string;
  courseId: string | null;
  startDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  room: string;
  notes: string;
  repeatWeekly: boolean;
  repeatUntil: string; // YYYY-MM-DD o ''
  isDemo?: boolean;
}

export interface StudyTopic {
  id: string;
  text: string;
  done: boolean;
}

export interface Exam {
  id: string;
  title: string;
  courseId: string | null;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm o ''
  location: string;
  topics: StudyTopic[];
  notes: string;
  grade: number | null; // 0..100
  weight: number; // %
  isDemo?: boolean;
}

export interface Task {
  id: string;
  title: string;
  courseId: string | null;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm o ''
  priority: TaskPriority;
  status: TaskStatus;
  description: string;
  notes: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface Note {
  id: string;
  title: string;
  courseId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export const EVENT_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'marfil', label: 'Marfil', hex: '#FBF9E4' },
  { id: 'oceano', label: 'Océano', hex: '#5B88B2' },
  { id: 'salvia', label: 'Salvia', hex: '#7CA192' },
  { id: 'lavanda', label: 'Lavanda', hex: '#9E8FB5' },
  { id: 'terracota', label: 'Terracota', hex: '#C68D7D' },
  { id: 'ambar', label: 'Ámbar', hex: '#CFAF72' },
  { id: 'rosa', label: 'Rosa suave', hex: '#C293A1' },
  { id: 'celeste', label: 'Celeste', hex: '#83A8BD' },
];

export interface EventItem {
  id: string;
  title: string;
  courseId: string | null;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm o ''
  endTime: string; // HH:mm o ''
  location: string;
  description: string;
  notes: string;
  color?: string; // hex de EVENT_COLORS
  isDemo?: boolean;
}

export interface Rotation {
  id: string;
  name: string;
  courseId: string | null;
  hospital: string;
  service: string;
  supervisor: string;
  date: string; // YYYY-MM-DD
  entryTime: string; // HH:mm
  exitTime: string; // HH:mm
  hours: number;
  observedProcedures: string;
  performedProcedures: string;
  caseDiscussions: string;
  learnings: string;
  notes: string;
  isDemo?: boolean;
}

export type GradeCategory =
  | 'primer_parcial'
  | 'segundo_parcial'
  | 'examen_final'
  | 'exposicion'
  | 'tareas'
  | 'trabajo_practico'
  | 'trabajo_investigacion'
  | 'otro';

export const GRADE_CATEGORIES: { id: GradeCategory; label: string }[] = [
  { id: 'primer_parcial', label: 'Primer parcial' },
  { id: 'segundo_parcial', label: 'Segundo parcial' },
  { id: 'examen_final', label: 'Examen final' },
  { id: 'exposicion', label: 'Exposición' },
  { id: 'tareas', label: 'Tareas' },
  { id: 'trabajo_practico', label: 'Trabajo práctico' },
  { id: 'trabajo_investigacion', label: 'Trabajo de investigación' },
];

export interface GradeAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  addedAt: string;
}

export interface Grade {
  id: string;
  courseId: string;
  category?: GradeCategory;
  title: string;
  score: number | null; // 0..100 o null si se registrará después
  weight: number; // %
  date: string; // YYYY-MM-DD
  notes: string;
  attachments?: GradeAttachment[];
  isDemo?: boolean;
}

export interface PomodoroState {
  durationMinutes: number;
  remainingSeconds: number;
  running: boolean;
  endTimeMs: number | null;
  finished: boolean;
}

export interface VkStore {
  version: number;
  profile: Profile;
  terms: Term[];
  courses: Course[];
  classes: ClassSlot[];
  exams: Exam[];
  tasks: Task[];
  notes: Note[];
  events: EventItem[];
  rotations: Rotation[];
  grades: Grade[];
}

export interface AgendaEntry {
  id: string;
  sourceId: string;
  category: ActivityCategory;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  courseId: string | null;
  courseName: string;
  color?: string;
}

export type QuickCreateTarget =
  | 'materia'
  | 'cuatrimestre'
  | 'clase'
  | 'examen'
  | 'pendiente'
  | 'apunte'
  | 'evento'
  | 'rotacion';
