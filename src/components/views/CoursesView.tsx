import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Download,
  Edit2,
  Eye,
  FileText,
  Paperclip,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  ClassSlot,
  Course,
  EventItem,
  Exam,
  GRADE_CATEGORIES,
  Grade,
  GradeAttachment,
  GradeCategory,
  Note,
  Rotation,
  Task,
  TaskPriority,
  VkStore,
} from '../../types/vk';
import { formatFileSize, getAttachmentBlob } from '../../utils/attachments';
import {
  calculateWeightedAverage,
  formatShortDateES,
  getExamCountdown,
} from '../../utils/dates';
import { Modal } from '../ui/Modal';

interface CoursesViewProps {
  store: VkStore;
  selectedCourseId: string | null;
  onSelectCourse: (id: string | null) => void;
  onNewCourse: () => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (course: Course) => void;
  onNewTask: (courseId: string) => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (task: Task) => void;
  onUpdateTaskPriority: (taskId: string, priority: TaskPriority) => void;
  onSaveCourseWeights: (courseId: string, weights: Partial<Record<GradeCategory, number>>) => void;
  onNewNote: (courseId: string) => void;
  onOpenNote: (note: Note) => void;
  onNewExam: (courseId: string) => void;
  onEditExam: (exam: Exam) => void;
  onNewClass: (courseId: string) => void;
  onEditClass: (cls: ClassSlot) => void;
  onNewEvent: (courseId: string) => void;
  onEditEvent: (ev: EventItem) => void;
  onNewGrade: (courseId: string, category?: GradeCategory) => void;
  onEditGrade: (grade: Grade) => void;
  onNewRotation: (courseId: string) => void;
  onEditRotation: (rot: Rotation) => void;
}

type DetailTab =
  | 'general'
  | 'apuntes'
  | 'pendientes'
  | 'examenes'
  | 'clases'
  | 'eventos'
  | 'calificaciones'
  | 'rotaciones';

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'apuntes', label: 'Apuntes' },
  { id: 'pendientes', label: 'Pendientes' },
  { id: 'examenes', label: 'Exámenes' },
  { id: 'clases', label: 'Clases' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'calificaciones', label: 'Calificaciones' },
  { id: 'rotaciones', label: 'Horas prácticas' },
];

function priorityPillClass(p: TaskPriority): string {
  if (p === 'alta') return 'bg-[#FBF9E4] text-[#122C4F] border-[#FBF9E4]';
  if (p === 'media') return 'bg-[#5B88B2]/32 text-[#FBF9E4] border-[#FBF9E4]/36';
  return 'bg-[#122C4F]/50 text-[#FBF9E4]/80 border-[#5B88B2]/60';
}

interface AttachmentPreviewState {
  meta: GradeAttachment;
  url: string | null;
  loading: boolean;
  error: string;
}

export function CoursesView(props: CoursesViewProps) {
  const { store, selectedCourseId, onSelectCourse } = props;
  const [viewMode, setViewMode] = useState<'todas' | 'cuatrimestre'>('todas');
  const [tab, setTab] = useState<DetailTab>('general');
  const [editingWeights, setEditingWeights] = useState(false);
  const [draftWeights, setDraftWeights] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<AttachmentPreviewState | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const revokePreviewUrl = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => revokePreviewUrl();
  }, []);

  const closePreview = () => {
    revokePreviewUrl();
    setPreview(null);
  };

  const openAttachmentPreview = async (meta: GradeAttachment) => {
    revokePreviewUrl();
    setPreview({ meta, url: null, loading: true, error: '' });
    try {
      const blob = await getAttachmentBlob(meta.id);
      if (!blob) {
        setPreview({
          meta,
          url: null,
          loading: false,
          error: 'No se encontró el archivo adjunto en este dispositivo.',
        });
        return;
      }
      const url = URL.createObjectURL(blob);
      previewUrlRef.current = url;
      setPreview({ meta, url, loading: false, error: '' });
    } catch {
      setPreview({
        meta,
        url: null,
        loading: false,
        error: 'No se pudo abrir el archivo adjunto.',
      });
    }
  };

  const downloadAttachment = async (meta: GradeAttachment, existingUrl?: string | null) => {
    try {
      let url = existingUrl || null;
      let temp = false;
      if (!url) {
        const blob = await getAttachmentBlob(meta.id);
        if (!blob) return;
        url = URL.createObjectURL(blob);
        temp = true;
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = meta.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (temp) {
        setTimeout(() => URL.revokeObjectURL(url!), 1500);
      }
    } catch {
      // ignore download error gracefully
    }
  };

  const termNameOf = (termId: string | null) =>
    store.terms.find((t) => t.id === termId)?.name || 'Sin asignar';

  const selectedCourse = selectedCourseId
    ? store.courses.find((c) => c.id === selectedCourseId) || null
    : null;

  /* ---------- ESPACIO INDIVIDUAL DE LA MATERIA ---------- */
  if (selectedCourse) {
    const cNotes = store.notes.filter((n) => n.courseId === selectedCourse.id);
    const cTasks = store.tasks.filter((t) => t.courseId === selectedCourse.id);
    const cExams = store.exams.filter((e) => e.courseId === selectedCourse.id);
    const cClasses = store.classes.filter((c) => c.courseId === selectedCourse.id);
    const cEvents = store.events.filter((e) => e.courseId === selectedCourse.id);
    const cGrades = store.grades.filter((g) => g.courseId === selectedCourse.id);
    const cRots = store.rotations.filter((r) => r.courseId === selectedCourse.id);
    const avg = calculateWeightedAverage(cGrades, cExams);

    return (
      <div className="space-y-6 vk-fade-in">
        <button
          type="button"
          onClick={() => onSelectCourse(null)}
          className="vk-btn-ghost inline-flex items-center gap-2 px-3.5 py-1.5 text-[14px] cursor-pointer -ml-2"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Volver a materias
        </button>

        <section className="vk-card">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b vk-divider">
            <div>
              <p className="text-[13px] italic text-[#FBF9E4]/65 mb-1">
                {termNameOf(selectedCourse.termId)}
                {selectedCourse.code ? ` · ${selectedCourse.code}` : ''}
                {selectedCourse.section ? ` · Sección ${selectedCourse.section}` : ''}
              </p>
              <h1 className="text-[30px] sm:text-[34px] font-normal text-[#FBF9E4] leading-tight">
                {selectedCourse.name}
              </h1>
              {selectedCourse.professor && (
                <p className="text-[15px] italic text-[#FBF9E4]/75 mt-1">
                  {selectedCourse.professor}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => props.onNewNote(selectedCourse.id)}
                className="vk-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                Apunte
              </button>
              <button
                type="button"
                onClick={() => props.onNewTask(selectedCourse.id)}
                className="vk-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                Pendiente
              </button>
              <button
                type="button"
                onClick={() => props.onEditCourse(selectedCourse)}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                Editar
              </button>
              <button
                type="button"
                onClick={() => props.onDeleteCourse(selectedCourse)}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                Eliminar
              </button>
            </div>
          </div>

          {/* Pestañas */}
          <div className="flex items-center gap-2 py-4 overflow-x-auto border-b vk-divider">
            {DETAIL_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-1.5 rounded-full text-[13px] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#FBF9E4] text-[#122C4F]'
                    : 'bg-[#5B88B2]/12 text-[#FBF9E4]/78 hover:bg-[#5B88B2]/24'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="pt-6">
            {tab === 'general' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-[24px] bg-[#122C4F]/45 border border-[#FBF9E4]/14">
                    <p className="text-[12px] italic text-[#FBF9E4]/62">Pendientes activos</p>
                    <p className="text-[28px] text-[#FBF9E4] tabular-nums mt-1">
                      {cTasks.filter((t) => t.status !== 'completado').length}
                    </p>
                  </div>
                  <div className="p-4 rounded-[24px] bg-[#122C4F]/45 border border-[#FBF9E4]/14">
                    <p className="text-[12px] italic text-[#FBF9E4]/62">Apuntes</p>
                    <p className="text-[28px] text-[#FBF9E4] tabular-nums mt-1">{cNotes.length}</p>
                  </div>
                  <div className="p-4 rounded-[24px] bg-[#122C4F]/45 border border-[#FBF9E4]/14">
                    <p className="text-[12px] italic text-[#FBF9E4]/62">Exámenes</p>
                    <p className="text-[28px] text-[#FBF9E4] tabular-nums mt-1">{cExams.length}</p>
                  </div>
                  <div className="p-4 rounded-[24px] bg-[#122C4F]/45 border border-[#FBF9E4]/14">
                    <p className="text-[12px] italic text-[#FBF9E4]/62">Promedio</p>
                    <p className="text-[28px] text-[#FBF9E4] tabular-nums mt-1">
                      {avg.average !== null ? avg.average.toFixed(1) : '—'}
                    </p>
                  </div>
                </div>
                {selectedCourse.notes && (
                  <div className="p-5 rounded-[24px] bg-[#122C4F]/35 border border-[#FBF9E4]/12">
                    <p className="text-[13px] italic text-[#FBF9E4]/65 mb-2">Notas de la materia</p>
                    <p className="text-[15px] text-[#FBF9E4]/88 leading-relaxed whitespace-pre-wrap">
                      {selectedCourse.notes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {tab === 'apuntes' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => props.onNewNote(selectedCourse.id)}
                    className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    Nuevo apunte
                  </button>
                </div>
                {cNotes.length === 0 ? (
                  <p className="text-[14px] italic text-[#FBF9E4]/62 py-6 text-center">
                    No hay apuntes para esta materia.
                  </p>
                ) : (
                  <ul className="divide-y vk-divider">
                    {cNotes.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => props.onOpenNote(n)}
                          className="w-full py-3.5 flex items-center gap-3 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-[#FBF9E4]/75 shrink-0" strokeWidth={1.5} />
                          <div className="min-w-0 flex-1">
                            <p className="text-[16px] text-[#FBF9E4] truncate">{n.title}</p>
                            <p className="text-[13px] italic text-[#FBF9E4]/60 truncate">
                              {n.content.replace(/\s+/g, ' ').slice(0, 80)}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'pendientes' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => props.onNewTask(selectedCourse.id)}
                    className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    Nuevo pendiente
                  </button>
                </div>
                {cTasks.length === 0 ? (
                  <p className="text-[14px] italic text-[#FBF9E4]/62 py-6 text-center">
                    Sin pendientes asignados a esta materia.
                  </p>
                ) : (
                  <ul className="divide-y vk-divider">
                    {cTasks.map((tk) => (
                      <li key={tk.id} className="py-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => props.onToggleTask(tk)}
                          aria-label={`Completar ${tk.title}`}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                            tk.status === 'completado'
                              ? 'bg-[#FBF9E4] border-[#FBF9E4] text-[#122C4F]'
                              : 'border-[#FBF9E4]/45'
                          }`}
                        >
                          {tk.status === 'completado' && <Check className="w-3 h-3" strokeWidth={2} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => props.onEditTask(tk)}
                          className="flex-1 text-left cursor-pointer"
                        >
                          <p
                            className={`text-[15px] ${
                              tk.status === 'completado'
                                ? 'line-through text-[#FBF9E4]/50'
                                : 'text-[#FBF9E4]'
                            }`}
                          >
                            {tk.title}
                          </p>
                          <p className="text-[12px] italic text-[#FBF9E4]/60 tabular-nums">
                            {formatShortDateES(tk.dueDate)}
                          </p>
                        </button>
                        <select
                          aria-label={`Asignar prioridad a ${tk.title}`}
                          value={tk.priority}
                          onChange={(e) =>
                            props.onUpdateTaskPriority(tk.id, e.target.value as TaskPriority)
                          }
                          className={`rounded-full px-2.5 py-1 text-[11px] border cursor-pointer outline-none shrink-0 ${priorityPillClass(tk.priority)}`}
                        >
                          <option value="alta" className="bg-[#122C4F] text-[#FBF9E4]">Alta</option>
                          <option value="media" className="bg-[#122C4F] text-[#FBF9E4]">Media</option>
                          <option value="baja" className="bg-[#122C4F] text-[#FBF9E4]">Baja</option>
                        </select>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'examenes' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => props.onNewExam(selectedCourse.id)}
                    className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    Nuevo examen
                  </button>
                </div>
                {cExams.length === 0 ? (
                  <p className="text-[14px] italic text-[#FBF9E4]/62 py-6 text-center">
                    No hay exámenes registrados en esta materia.
                  </p>
                ) : (
                  <ul className="divide-y vk-divider">
                    {cExams.map((ex) => (
                      <li key={ex.id}>
                        <button
                          type="button"
                          onClick={() => props.onEditExam(ex)}
                          className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 cursor-pointer"
                        >
                          <div>
                            <p className="text-[16px] text-[#FBF9E4]">{ex.title}</p>
                            <p className="text-[13px] italic text-[#FBF9E4]/62 tabular-nums">
                              {formatShortDateES(ex.date)} {ex.time && `· ${ex.time}`} · {ex.weight}%
                            </p>
                          </div>
                          <span className="vk-tag px-3 py-1 text-[12px] italic tabular-nums">
                            {ex.grade !== null ? `${ex.grade}/100` : getExamCountdown(ex.date).label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'clases' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => props.onNewClass(selectedCourse.id)}
                    className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    Nueva clase
                  </button>
                </div>
                {cClasses.length === 0 ? (
                  <p className="text-[14px] italic text-[#FBF9E4]/62 py-6 text-center">
                    No hay clases registradas en esta materia.
                  </p>
                ) : (
                  <ul className="divide-y vk-divider">
                    {cClasses.map((cl) => (
                      <li key={cl.id}>
                        <button
                          type="button"
                          onClick={() => props.onEditClass(cl)}
                          className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 cursor-pointer"
                        >
                          <div>
                            <p className="text-[16px] text-[#FBF9E4]">{cl.title}</p>
                            <p className="text-[13px] italic text-[#FBF9E4]/62">
                              {[cl.room, cl.repeatWeekly ? 'Semanal' : formatShortDateES(cl.startDate)]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                          <span className="text-[14px] italic text-[#FBF9E4]/80 tabular-nums">
                            {cl.startTime}–{cl.endTime}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'eventos' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => props.onNewEvent(selectedCourse.id)}
                    className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    Nuevo evento
                  </button>
                </div>
                {cEvents.length === 0 ? (
                  <p className="text-[14px] italic text-[#FBF9E4]/62 py-6 text-center">
                    No hay eventos asociados.
                  </p>
                ) : (
                  <ul className="divide-y vk-divider">
                    {cEvents.map((ev) => (
                      <li key={ev.id}>
                        <button
                          type="button"
                          onClick={() => props.onEditEvent(ev)}
                          className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 cursor-pointer"
                        >
                          <div>
                            <p className="text-[16px] text-[#FBF9E4]">{ev.title}</p>
                            <p className="text-[13px] italic text-[#FBF9E4]/62">
                              {[formatShortDateES(ev.date), ev.location].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                          <span className="text-[13px] italic text-[#FBF9E4]/75 tabular-nums">
                            {ev.startTime}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'calificaciones' && (() => {
              const knownCategoryIds = new Set(GRADE_CATEGORIES.map((c) => c.id));
              const otherGrades = cGrades.filter(
                (g) => !g.category || g.category === 'otro' || !knownCategoryIds.has(g.category),
              );
              const gradedExams = cExams.filter((e) => e.grade !== null);
              const totalAttachments = cGrades.reduce(
                (sum, g) => sum + (g.attachments?.length || 0),
                0,
              );

              const configuredWeights = selectedCourse.gradeWeights || {};
              const configuredTotal = GRADE_CATEGORIES.reduce((sum, cat) => {
                const v = configuredWeights[cat.id];
                return sum + (typeof v === 'number' && !Number.isNaN(v) ? v : 0);
              }, 0);
              const draftTotal = GRADE_CATEGORIES.reduce((sum, cat) => {
                const raw = draftWeights[cat.id] ?? '';
                const v = Number(raw);
                return sum + (raw.trim() !== '' && !Number.isNaN(v) ? Math.max(0, v) : 0);
              }, 0);

              const openWeightsEditor = () => {
                const next: Record<string, string> = {};
                for (const cat of GRADE_CATEGORIES) {
                  const v = configuredWeights[cat.id];
                  next[cat.id] = typeof v === 'number' && !Number.isNaN(v) ? String(v) : '';
                }
                setDraftWeights(next);
                setEditingWeights(true);
              };

              const saveWeights = () => {
                const next: Partial<Record<GradeCategory, number>> = {};
                for (const cat of GRADE_CATEGORIES) {
                  const raw = (draftWeights[cat.id] ?? '').trim();
                  if (raw !== '') {
                    const num = Number(raw);
                    if (!Number.isNaN(num) && num >= 0 && num <= 100) {
                      next[cat.id] = num;
                    }
                  }
                }
                props.onSaveCourseWeights(selectedCourse.id, next);
                setEditingWeights(false);
              };

              const renderGradeEntry = (g: Grade) => {
                const attachments = g.attachments || [];
                const isPendingScore = g.score === null || typeof g.score !== 'number';
                return (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-[#122C4F]/48 border border-[#FBF9E4]/12 px-4 py-3 space-y-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => props.onEditGrade(g)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <p className="text-[15px] text-[#FBF9E4] group-hover:underline truncate">
                          {g.title}
                        </p>
                        <p className="text-[12px] italic text-[#FBF9E4]/62 tabular-nums">
                          {formatShortDateES(g.date)}
                          {g.weight > 0 ? ` · Valor ${g.weight}%` : ' · Sin valor %'}
                          {g.notes ? ` · ${g.notes}` : ''}
                        </p>
                      </div>
                      {isPendingScore ? (
                        <span className="vk-tag px-3 py-1 text-[12px] italic shrink-0">
                          Pendiente de nota
                        </span>
                      ) : (
                        <span className="text-[18px] text-[#FBF9E4] tabular-nums shrink-0">
                          {g.score} / 100
                        </span>
                      )}
                    </button>

                    {attachments.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t vk-divider">
                        {attachments.map((att) => (
                          <button
                            key={att.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void openAttachmentPreview(att);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5B88B2]/18 border border-[#FBF9E4]/18 text-[12px] text-[#FBF9E4]/90 hover:bg-[#5B88B2]/30 transition-colors cursor-pointer max-w-full"
                          >
                            <Paperclip className="w-3 h-3 shrink-0" strokeWidth={1.6} />
                            <span className="truncate max-w-[180px]">{att.name}</span>
                            <span className="italic text-[#FBF9E4]/60 tabular-nums shrink-0">
                              ({formatFileSize(att.size)})
                            </span>
                            <Eye className="w-3 h-3 shrink-0 text-[#FBF9E4]/70" strokeWidth={1.6} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              };

              return (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-[15px] italic text-[#FBF9E4]/82 tabular-nums">
                        Media ponderada actual:{' '}
                        {avg.average !== null ? `${avg.average.toFixed(1)} / 100` : 'Sin calificaciones'}
                      </p>
                      <p className="text-[12px] italic text-[#FBF9E4]/58 tabular-nums">
                        {cGrades.length}{' '}
                        {cGrades.length === 1 ? 'evaluación registrada' : 'evaluaciones registradas'}
                        {configuredTotal > 0 ? ` · Valores asignados: ${configuredTotal}%` : ''}
                        {totalAttachments > 0
                          ? ` · ${totalAttachments} ${totalAttachments === 1 ? 'prueba adjunta' : 'pruebas adjuntas'}`
                          : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => (editingWeights ? setEditingWeights(false) : openWeightsEditor())}
                        className="vk-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {editingWeights ? 'Cerrar valores' : 'Definir valores (%)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onNewGrade(selectedCourse.id)}
                        className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" strokeWidth={1.5} />
                        Registrar calificación
                      </button>
                    </div>
                  </div>

                  {/* Panel editable para que la estudiante asigne el valor (%) de cada categoría */}
                  {editingWeights && (
                    <div className="rounded-[24px] bg-[#122C4F]/62 border border-[#FBF9E4]/22 p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-[17px] font-normal text-[#FBF9E4]">
                            Valores de evaluación de esta materia
                          </h3>
                          <p className="text-[12px] italic text-[#FBF9E4]/65">
                            Asigna el porcentaje que vale cada rubro; podrás registrar las notas después.
                          </p>
                        </div>
                        <span className="vk-tag px-3 py-1 text-[12px] tabular-nums">
                          Total: {draftTotal}% / 100%
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {GRADE_CATEGORIES.map((cat) => (
                          <label
                            key={cat.id}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#5B88B2]/12 border border-[#FBF9E4]/14"
                          >
                            <span className="text-[13px] text-[#FBF9E4]/90 truncate">{cat.label}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                placeholder="—"
                                value={draftWeights[cat.id] ?? ''}
                                onChange={(e) =>
                                  setDraftWeights((prev) => ({ ...prev, [cat.id]: e.target.value }))
                                }
                                className="vk-input w-16 px-2 py-1 text-[13px] text-right tabular-nums"
                              />
                              <span className="text-[12px] italic text-[#FBF9E4]/65">%</span>
                            </div>
                          </label>
                        ))}
                      </div>
                      <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingWeights(false)}
                          className="vk-btn-secondary px-4 py-1.5 text-[13px] cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={saveWeights}
                          className="vk-btn-primary px-4 py-1.5 text-[13px] cursor-pointer"
                        >
                          Guardar valores
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 7 categorías estructuradas */}
                  <div className="space-y-3">
                    {GRADE_CATEGORIES.map((cat) => {
                      const items = cGrades.filter((g) => g.category === cat.id);
                      const hasItems = items.length > 0;
                      const weightSum = items.reduce((s, g) => s + g.weight, 0);
                      const assignedValue = configuredWeights[cat.id];
                      const hasAssignedValue =
                        typeof assignedValue === 'number' && !Number.isNaN(assignedValue);
                      return (
                        <div
                          key={cat.id}
                          className="rounded-[24px] bg-[#5B88B2]/10 border border-[#FBF9E4]/14 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-[17px] font-normal text-[#FBF9E4]">{cat.label}</h3>
                                {hasAssignedValue && (
                                  <span className="vk-tag px-2.5 py-0.5 text-[11px] tabular-nums">
                                    Valor: {assignedValue}%
                                  </span>
                                )}
                              </div>
                              <p className="text-[12px] italic text-[#FBF9E4]/60 tabular-nums mt-0.5">
                                {hasItems
                                  ? `${items.length} ${items.length === 1 ? 'registro' : 'registros'}${weightSum > 0 ? ` · Acumulado ${weightSum}%` : ''}`
                                  : hasAssignedValue
                                    ? 'Valor definido · Pendiente de registrar calificación'
                                    : 'Sin valor ni calificación registrados'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => props.onNewGrade(selectedCourse.id, cat.id)}
                              className="vk-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] whitespace-nowrap cursor-pointer shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                              {hasItems ? 'Añadir otra' : 'Registrar'}
                            </button>
                          </div>

                          {hasItems && (
                            <div className="space-y-2">{items.map(renderGradeEntry)}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Otras evaluaciones (categoría 'otro' o registros previos) */}
                  {otherGrades.length > 0 && (
                    <div className="rounded-[24px] bg-[#5B88B2]/10 border border-[#FBF9E4]/14 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-[17px] font-normal text-[#FBF9E4]">Otras evaluaciones</h3>
                          <p className="text-[12px] italic text-[#FBF9E4]/60 tabular-nums">
                            {otherGrades.length}{' '}
                            {otherGrades.length === 1 ? 'registro adicional' : 'registros adicionales'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => props.onNewGrade(selectedCourse.id, 'otro')}
                          className="vk-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] whitespace-nowrap cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Añadir otra
                        </button>
                      </div>
                      <div className="space-y-2">{otherGrades.map(renderGradeEntry)}</div>
                    </div>
                  )}

                  {/* Calificaciones provenientes de la sección Exámenes */}
                  {gradedExams.length > 0 && (
                    <div className="rounded-[24px] bg-[#122C4F]/40 border border-[#FBF9E4]/12 p-4 space-y-3">
                      <h3 className="text-[16px] font-normal italic text-[#FBF9E4]/82">
                        Calificaciones desde Exámenes
                      </h3>
                      <ul className="divide-y vk-divider">
                        {gradedExams.map((ex) => (
                          <li key={`exg_${ex.id}`}>
                            <button
                              type="button"
                              onClick={() => props.onEditExam(ex)}
                              className="w-full py-2.5 flex items-center justify-between gap-4 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 cursor-pointer"
                            >
                              <div>
                                <p className="text-[15px] text-[#FBF9E4]">{ex.title}</p>
                                <p className="text-[12px] italic text-[#FBF9E4]/60 tabular-nums">
                                  Examen · Peso {ex.weight}%
                                </p>
                              </div>
                              <span className="text-[17px] text-[#FBF9E4] tabular-nums">
                                {ex.grade} / 100
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })()}

            {tab === 'rotaciones' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => props.onNewRotation(selectedCourse.id)}
                    className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    Registrar horas prácticas
                  </button>
                </div>
                {cRots.length === 0 ? (
                  <p className="text-[14px] italic text-[#FBF9E4]/62 py-6 text-center">
                    No hay horas prácticas vinculadas a esta materia.
                  </p>
                ) : (
                  <ul className="divide-y vk-divider">
                    {cRots.map((r) => (
                      <li key={r.id}>
                        <button
                          type="button"
                          onClick={() => props.onEditRotation(r)}
                          className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 cursor-pointer"
                        >
                          <div>
                            <p className="text-[16px] text-[#FBF9E4]">{r.name}</p>
                            <p className="text-[13px] italic text-[#FBF9E4]/62">
                              {[r.hospital, r.service, formatShortDateES(r.date)]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                          <span className="vk-tag px-3 py-1 text-[12px] tabular-nums">{r.hours} h</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Modal de vista previa de pruebas adjuntas */}
        {preview && (
          <Modal
            open
            onClose={closePreview}
            title={preview.meta.name}
            maxWidth="max-w-3xl"
          >
            <div className="space-y-4">
              {preview.loading ? (
                <p className="text-[15px] italic text-[#FBF9E4]/72 py-10 text-center">
                  Cargando archivo...
                </p>
              ) : preview.error ? (
                <p className="text-[15px] italic text-[#FBF9E4]/78 py-10 text-center">
                  {preview.error}
                </p>
              ) : preview.url && preview.meta.type.startsWith('image/') ? (
                <img
                  src={preview.url}
                  alt={preview.meta.name}
                  className="max-h-[65vh] w-auto mx-auto rounded-[20px] border border-[#FBF9E4]/16 object-contain"
                />
              ) : preview.url &&
                (preview.meta.type === 'application/pdf' ||
                  preview.meta.name.toLowerCase().endsWith('.pdf')) ? (
                <iframe
                  src={preview.url}
                  title={preview.meta.name}
                  className="w-full h-[65vh] rounded-[20px] border border-[#FBF9E4]/16 bg-[#FBF9E4]"
                />
              ) : (
                <div className="py-10 text-center space-y-2">
                  <FileText className="w-9 h-9 text-[#FBF9E4]/65 mx-auto" strokeWidth={1.4} />
                  <p className="text-[15px] text-[#FBF9E4]">
                    Este tipo de documento no tiene vista previa directa.
                  </p>
                  <p className="text-[13px] italic text-[#FBF9E4]/65">
                    Puedes descargarlo para abrirlo en tu dispositivo.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-4 border-t vk-divider">
                <p className="text-[13px] italic text-[#FBF9E4]/65 tabular-nums truncate">
                  {formatFileSize(preview.meta.size)}
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closePreview}
                    className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer"
                  >
                    Cerrar
                  </button>
                  {!preview.loading && !preview.error && (
                    <button
                      type="button"
                      onClick={() => void downloadAttachment(preview.meta, preview.url)}
                      className="vk-btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-[14px] cursor-pointer"
                    >
                      <Download className="w-4 h-4" strokeWidth={1.5} />
                      Descargar
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  }

  /* ---------- LISTA DE MATERIAS ---------- */
  const renderCard = (c: Course) => {
    const pendingCount = store.tasks.filter(
      (t) => t.courseId === c.id && t.status !== 'completado',
    ).length;
    return (
      <button
        key={c.id}
        type="button"
        onClick={() => {
          setTab('general');
          onSelectCourse(c.id);
        }}
        className="vk-card vk-card-interactive text-left flex flex-col justify-between gap-5 cursor-pointer"
      >
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="w-11 h-11 rounded-full bg-[#5B88B2]/22 border border-[#FBF9E4]/16 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-[#FBF9E4]" strokeWidth={1.5} />
            </span>
            {c.code && <span className="vk-tag px-3 py-1 text-[12px] italic">{c.code}</span>}
          </div>
          <h2 className="text-[22px] font-normal text-[#FBF9E4] leading-snug">{c.name}</h2>
          <p className="text-[14px] italic text-[#FBF9E4]/65 mt-1">{termNameOf(c.termId)}</p>
        </div>
        <div className="pt-4 border-t vk-divider flex items-center justify-between text-[13px] text-[#FBF9E4]/72 tabular-nums">
          <span>
            {pendingCount === 0
              ? 'Al día'
              : `${pendingCount} ${pendingCount === 1 ? 'pendiente' : 'pendientes'}`}
          </span>
          <span className="italic">Abrir espacio →</span>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-7 vk-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Mis materias
          </h1>
          <p className="text-[15px] italic text-[#FBF9E4]/68 mt-1 tabular-nums">
            {store.courses.length} {store.courses.length === 1 ? 'asignatura registrada' : 'asignaturas registradas'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center p-1 rounded-full bg-[#5B88B2]/16 border border-[#FBF9E4]/16">
            <button
              type="button"
              onClick={() => setViewMode('todas')}
              className={`px-4 py-1.5 rounded-full text-[13px] transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'todas' ? 'bg-[#FBF9E4] text-[#122C4F]' : 'text-[#FBF9E4]/78'
              }`}
            >
              Todas las materias
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cuatrimestre')}
              className={`px-4 py-1.5 rounded-full text-[13px] transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'cuatrimestre' ? 'bg-[#FBF9E4] text-[#122C4F]' : 'text-[#FBF9E4]/78'
              }`}
            >
              Por cuatrimestre
            </button>
          </div>
          <button
            type="button"
            onClick={props.onNewCourse}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2 text-[14px] whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Nueva materia
          </button>
        </div>
      </div>

      {store.courses.length === 0 ? (
        <div className="vk-card text-center py-14">
          <BookOpen className="w-8 h-8 text-[#FBF9E4]/55 mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-[18px] text-[#FBF9E4] mb-1">Aún no hay materias registradas</p>
          <p className="text-[14px] italic text-[#FBF9E4]/62 mb-6">
            Agrega tu primera materia para comenzar a organizar apuntes, exámenes y horarios.
          </p>
          <button
            type="button"
            onClick={props.onNewCourse}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Nueva materia
          </button>
        </div>
      ) : viewMode === 'todas' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {store.courses.map(renderCard)}
        </div>
      ) : (
        <div className="space-y-8">
          {store.terms.map((term) => {
            const list = store.courses.filter((c) => c.termId === term.id);
            if (list.length === 0) return null;
            return (
              <section key={term.id} className="space-y-4">
                <h2 className="text-[22px] font-normal italic text-[#FBF9E4]/88 pl-1">
                  {term.name}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {list.map(renderCard)}
                </div>
              </section>
            );
          })}
          {store.courses.some((c) => !c.termId || !store.terms.some((t) => t.id === c.termId)) && (
            <section className="space-y-4">
              <h2 className="text-[22px] font-normal italic text-[#FBF9E4]/88 pl-1">
                Sin asignar
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {store.courses
                  .filter((c) => !c.termId || !store.terms.some((t) => t.id === c.termId))
                  .map(renderCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
