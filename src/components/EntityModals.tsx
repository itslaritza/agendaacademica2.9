import React, { useEffect, useRef, useState } from 'react';
import { Paperclip, Trash2, Upload, X } from 'lucide-react';
import {
  ClassSlot,
  Course,
  EVENT_COLORS,
  EventItem,
  Exam,
  GRADE_CATEGORIES,
  Grade,
  GradeAttachment,
  GradeCategory,
  Rotation,
  Task,
  TaskPriority,
  TaskStatus,
  Term,
  VkStore,
} from '../types/vk';
import {
  deleteAttachmentBlob,
  formatFileSize,
  saveAttachmentBlob,
} from '../utils/attachments';
import { calculateHoursBetween, todayISO } from '../utils/dates';
import { createId } from '../utils/storage';
import { Modal } from './ui/Modal';

export type ActiveModal =
  | null
  | { kind: 'term'; editing?: Term }
  | { kind: 'course'; editing?: Course; defaultTermId?: string | null }
  | { kind: 'class'; editing?: ClassSlot; defaultDate?: string; defaultCourseId?: string | null }
  | { kind: 'exam'; editing?: Exam; defaultDate?: string; defaultCourseId?: string | null }
  | { kind: 'task'; editing?: Task; defaultDate?: string; defaultCourseId?: string | null }
  | { kind: 'event'; editing?: EventItem; defaultDate?: string; defaultCourseId?: string | null }
  | { kind: 'rotation'; editing?: Rotation; defaultDate?: string; defaultCourseId?: string | null }
  | { kind: 'grade'; editing?: Grade; defaultCourseId: string; defaultCategory?: GradeCategory }
  | {
      kind: 'confirm';
      title: string;
      message: string;
      confirmLabel: string;
      onConfirm: () => void;
    };

interface EntityModalsProps {
  modal: ActiveModal;
  store: VkStore;
  onClose: () => void;
  onSaveTerm: (term: Term, selectedCourseIds: string[]) => void;
  onDeleteTerm: (termId: string) => void;
  onSaveCourse: (course: Course, newTermName?: string) => void;
  onDeleteCourse: (courseId: string) => void;
  onSaveClass: (cls: ClassSlot) => void;
  onDeleteClass: (id: string) => void;
  onSaveExam: (exam: Exam) => void;
  onDeleteExam: (id: string) => void;
  onSaveTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onSaveEvent: (ev: EventItem) => void;
  onDeleteEvent: (id: string) => void;
  onSaveRotation: (rot: Rotation) => void;
  onDeleteRotation: (id: string) => void;
  onSaveGrade: (grade: Grade) => void;
  onDeleteGrade: (id: string) => void;
}

export function EntityModals(props: EntityModalsProps) {
  const { modal, store, onClose } = props;
  if (!modal) return null;

  if (modal.kind === 'confirm') {
    return (
      <Modal open onClose={onClose} title={modal.title} maxWidth="max-w-md">
        <p className="text-[15px] text-[#FBF9E4]/82 leading-relaxed mb-7">{modal.message}</p>
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              modal.onConfirm();
              onClose();
            }}
            className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer"
          >
            {modal.confirmLabel}
          </button>
        </div>
      </Modal>
    );
  }

  if (modal.kind === 'term') {
    return (
      <TermFormModal
        editing={modal.editing}
        courses={store.courses}
        existingTerms={store.terms}
        onClose={onClose}
        onSave={props.onSaveTerm}
        onDelete={props.onDeleteTerm}
      />
    );
  }

  if (modal.kind === 'course') {
    return (
      <CourseFormModal
        editing={modal.editing}
        defaultTermId={modal.defaultTermId}
        terms={store.terms}
        onClose={onClose}
        onSave={props.onSaveCourse}
        onDelete={props.onDeleteCourse}
      />
    );
  }

  if (modal.kind === 'class') {
    return (
      <ClassFormModal
        editing={modal.editing}
        defaultDate={modal.defaultDate}
        defaultCourseId={modal.defaultCourseId}
        courses={store.courses}
        onClose={onClose}
        onSave={props.onSaveClass}
        onDelete={props.onDeleteClass}
      />
    );
  }

  if (modal.kind === 'exam') {
    return (
      <ExamFormModal
        editing={modal.editing}
        defaultDate={modal.defaultDate}
        defaultCourseId={modal.defaultCourseId}
        courses={store.courses}
        onClose={onClose}
        onSave={props.onSaveExam}
        onDelete={props.onDeleteExam}
      />
    );
  }

  if (modal.kind === 'task') {
    return (
      <TaskFormModal
        editing={modal.editing}
        defaultDate={modal.defaultDate}
        defaultCourseId={modal.defaultCourseId}
        courses={store.courses}
        onClose={onClose}
        onSave={props.onSaveTask}
        onDelete={props.onDeleteTask}
      />
    );
  }

  if (modal.kind === 'event') {
    return (
      <EventFormModal
        editing={modal.editing}
        defaultDate={modal.defaultDate}
        defaultCourseId={modal.defaultCourseId}
        courses={store.courses}
        onClose={onClose}
        onSave={props.onSaveEvent}
        onDelete={props.onDeleteEvent}
      />
    );
  }

  if (modal.kind === 'rotation') {
    return (
      <RotationFormModal
        editing={modal.editing}
        defaultDate={modal.defaultDate}
        defaultCourseId={modal.defaultCourseId}
        courses={store.courses}
        onClose={onClose}
        onSave={props.onSaveRotation}
        onDelete={props.onDeleteRotation}
      />
    );
  }

  return (
    <GradeFormModal
      editing={modal.editing}
      defaultCourseId={modal.defaultCourseId}
      defaultCategory={modal.defaultCategory}
      course={store.courses.find((c) => c.id === (modal.editing?.courseId || modal.defaultCourseId))}
      onClose={onClose}
      onSave={props.onSaveGrade}
      onDelete={props.onDeleteGrade}
    />
  );
}

/* ---------- CUATRIMESTRE ---------- */
function TermFormModal({
  editing,
  courses,
  existingTerms,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: Term;
  courses: Course[];
  existingTerms: Term[];
  onClose: () => void;
  onSave: (term: Term, selectedCourseIds: string[]) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState(editing?.name || '');
  const [selected, setSelected] = useState<string[]>(() =>
    editing ? courses.filter((c) => c.termId === editing.id).map((c) => c.id) : [],
  );
  const [error, setError] = useState('');

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError('Escribe un nombre para el cuatrimestre.');
      return;
    }
    const dup = existingTerms.find(
      (t) => t.name.toLowerCase() === clean.toLowerCase() && t.id !== editing?.id,
    );
    if (dup) {
      setError('Ya existe un cuatrimestre con ese nombre.');
      return;
    }
    onSave(
      {
        id: editing?.id || createId('term'),
        name: clean,
        createdAt: editing?.createdAt || new Date().toISOString(),
        isDemo: false,
      },
      selected,
    );
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Editar cuatrimestre' : 'Nuevo cuatrimestre'}
      subtitle="Agrupa tus materias por ciclo académico."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="vk-term-name" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Nombre del cuatrimestre
          </label>
          <input
            id="vk-term-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. 11.º cuatrimestre · 2027"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>

        <div>
          <p className="text-[13px] italic text-[#FBF9E4]/75 mb-2">
            Materias incluidas (selección múltiple)
          </p>
          {courses.length === 0 ? (
            <p className="text-[13px] italic text-[#FBF9E4]/55">Aún no hay materias creadas.</p>
          ) : (
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {courses.map((c) => {
                const checked = selected.includes(c.id);
                return (
                  <label
                    key={c.id}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-full border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#FBF9E4]/14 border-[#FBF9E4]/38'
                        : 'bg-[#5B88B2]/10 border-[#FBF9E4]/14 hover:bg-[#5B88B2]/18'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(c.id)}
                      className="accent-[#FBF9E4] w-4 h-4"
                    />
                    <span className="text-[15px] text-[#FBF9E4] flex-1 truncate">{c.name}</span>
                    {c.code && <span className="text-[12px] italic text-[#FBF9E4]/58">{c.code}</span>}
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}

        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editing.id);
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- MATERIA ---------- */
function CourseFormModal({
  editing,
  defaultTermId,
  terms,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: Course;
  defaultTermId?: string | null;
  terms: Term[];
  onClose: () => void;
  onSave: (course: Course, newTermName?: string) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState(editing?.name || '');
  const [termId, setTermId] = useState<string>(editing?.termId ?? defaultTermId ?? '');
  const [creatingTerm, setCreatingTerm] = useState(false);
  const [newTermName, setNewTermName] = useState('');
  const [code, setCode] = useState(editing?.code || '');
  const [section, setSection] = useState(editing?.section || '');
  const [professor, setProfessor] = useState(editing?.professor || '');
  const [notes, setNotes] = useState(editing?.notes || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Escribe el nombre de la materia.');
      return;
    }
    const inlineTerm = creatingTerm && newTermName.trim() ? newTermName.trim() : undefined;
    onSave(
      {
        id: editing?.id || createId('course'),
        name: name.trim(),
        termId: inlineTerm ? null : termId || null,
        code: code.trim(),
        section: section.trim(),
        professor: professor.trim(),
        notes: notes.trim(),
        createdAt: editing?.createdAt || new Date().toISOString(),
        isDemo: false,
      },
      inlineTerm,
    );
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={editing ? 'Editar materia' : 'Nueva materia'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="vk-c-name" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Nombre de la materia
          </label>
          <input
            id="vk-c-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Neurología"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="vk-c-term" className="text-[13px] italic text-[#FBF9E4]/75">
              Cuatrimestre
            </label>
            <button
              type="button"
              onClick={() => setCreatingTerm((v) => !v)}
              className="text-[12px] italic text-[#FBF9E4]/80 hover:text-[#FBF9E4] underline cursor-pointer"
            >
              {creatingTerm ? 'Elegir existente' : '+ Crear nuevo'}
            </button>
          </div>
          {creatingTerm ? (
            <input
              type="text"
              value={newTermName}
              onChange={(e) => setNewTermName(e.target.value)}
              placeholder="Ej. Internado rotatorio"
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          ) : (
            <select
              id="vk-c-term"
              value={termId}
              onChange={(e) => setTermId(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            >
              <option value="">Sin asignar</option>
              {terms.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-c-code" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Código
            </label>
            <input
              id="vk-c-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="MED-412"
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          </div>
          <div>
            <label htmlFor="vk-c-sec" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Sección
            </label>
            <input
              id="vk-c-sec"
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="01"
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="vk-c-prof" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Docente
          </label>
          <input
            id="vk-c-prof"
            type="text"
            value={professor}
            onChange={(e) => setProfessor(e.target.value)}
            placeholder="Nombre del profesor o profesora"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>

        <div>
          <label htmlFor="vk-c-notes" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Notas adicionales
          </label>
          <textarea
            id="vk-c-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Bibliografía, criterios de evaluación..."
            className="vk-input w-full px-4 py-2.5 text-[15px] resize-y"
          />
        </div>

        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}

        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editing.id);
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- CLASE ---------- */
function ClassFormModal({
  editing,
  defaultDate,
  defaultCourseId,
  courses,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: ClassSlot;
  defaultDate?: string;
  defaultCourseId?: string | null;
  courses: Course[];
  onClose: () => void;
  onSave: (cls: ClassSlot) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState(editing?.title || '');
  const [courseId, setCourseId] = useState(editing?.courseId ?? defaultCourseId ?? courses[0]?.id ?? '');
  const [startDate, setStartDate] = useState(editing?.startDate || defaultDate || todayISO());
  const [startTime, setStartTime] = useState(editing?.startTime || '08:00');
  const [endTime, setEndTime] = useState(editing?.endTime || '10:00');
  const [room, setRoom] = useState(editing?.room || '');
  const [repeatWeekly, setRepeatWeekly] = useState(editing?.repeatWeekly ?? true);
  const [repeatUntil, setRepeatUntil] = useState(editing?.repeatUntil || '');
  const [notes, setNotes] = useState(editing?.notes || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Escribe el nombre de la clase.');
      return;
    }
    if (startTime >= endTime) {
      setError('La hora de finalización debe ser posterior a la de inicio.');
      return;
    }
    onSave({
      id: editing?.id || createId('cls'),
      title: title.trim(),
      courseId: courseId || null,
      startDate,
      startTime,
      endTime,
      room: room.trim(),
      notes: notes.trim(),
      repeatWeekly,
      repeatUntil: repeatWeekly ? repeatUntil : '',
      isDemo: false,
    });
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={editing ? 'Editar clase' : 'Nueva clase'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="vk-cl-title" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Nombre de la clase
          </label>
          <input
            id="vk-cl-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Clase de Cardiología"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-cl-course" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Materia
            </label>
            <select
              id="vk-cl-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            >
              <option value="">Sin asignar</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="vk-cl-room" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Aula
            </label>
            <input
              id="vk-cl-room"
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Ej. Aula C-204"
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="vk-cl-date" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Fecha de inicio
            </label>
            <input
              id="vk-cl-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-cl-start" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Hora inicio
            </label>
            <input
              id="vk-cl-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-cl-end" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Hora fin
            </label>
            <input
              id="vk-cl-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="inline-flex items-center gap-2.5 text-[14px] text-[#FBF9E4]/88 cursor-pointer">
            <input
              type="checkbox"
              checked={repeatWeekly}
              onChange={(e) => setRepeatWeekly(e.target.checked)}
              className="accent-[#FBF9E4] w-4 h-4"
            />
            Repetir semanalmente
          </label>
          {repeatWeekly && (
            <div className="flex items-center gap-2">
              <span className="text-[13px] italic text-[#FBF9E4]/65">Hasta:</span>
              <input
                type="date"
                value={repeatUntil}
                onChange={(e) => setRepeatUntil(e.target.value)}
                className="vk-input px-3 py-1.5 text-[13px] tabular-nums"
              />
            </div>
          )}
        </div>
        <div>
          <label htmlFor="vk-cl-notes" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Notas
          </label>
          <textarea
            id="vk-cl-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="vk-input w-full px-4 py-2.5 text-[15px] resize-y"
          />
        </div>
        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}
        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editing.id);
                  onClose();
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- EXAMEN ---------- */
function ExamFormModal({
  editing,
  defaultDate,
  defaultCourseId,
  courses,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: Exam;
  defaultDate?: string;
  defaultCourseId?: string | null;
  courses: Course[];
  onClose: () => void;
  onSave: (exam: Exam) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState(editing?.title || '');
  const [courseId, setCourseId] = useState(editing?.courseId ?? defaultCourseId ?? courses[0]?.id ?? '');
  const [date, setDate] = useState(editing?.date || defaultDate || todayISO());
  const [time, setTime] = useState(editing?.time || '09:00');
  const [location, setLocation] = useState(editing?.location || '');
  const [topicsText, setTopicsText] = useState(editing ? editing.topics.map((t) => t.text).join('\n') : '');
  const [grade, setGrade] = useState(editing?.grade !== null && editing?.grade !== undefined ? String(editing.grade) : '');
  const [weight, setWeight] = useState(String(editing?.weight ?? 25));
  const [notes, setNotes] = useState(editing?.notes || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) {
      setError('Indica el nombre de la evaluación y la fecha.');
      return;
    }
    const prevDone = new Map((editing?.topics || []).map((t) => [t.text.trim(), t.done]));
    const parsedTopics = topicsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text) => ({
        id: createId('top'),
        text,
        done: prevDone.get(text) ?? false,
      }));
    const parsedGrade = grade.trim() === '' ? null : Math.min(100, Math.max(0, Number(grade)));
    onSave({
      id: editing?.id || createId('ex'),
      title: title.trim(),
      courseId: courseId || null,
      date,
      time,
      location: location.trim(),
      topics: parsedTopics,
      notes: notes.trim(),
      grade: parsedGrade !== null && Number.isNaN(parsedGrade) ? null : parsedGrade,
      weight: Math.min(100, Math.max(0, Number(weight) || 0)),
      isDemo: false,
    });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Editar examen' : 'Nuevo examen'}
      subtitle="Escribe los temas por estudiar en líneas separadas."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="vk-ex-title" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Nombre de la evaluación
          </label>
          <input
            id="vk-ex-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Parcial de Cardiología"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-ex-course" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Materia
            </label>
            <select
              id="vk-ex-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            >
              <option value="">Sin asignar</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="vk-ex-loc" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Lugar
            </label>
            <input
              id="vk-ex-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej. Aula C-204"
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="col-span-2 sm:col-span-2">
            <label htmlFor="vk-ex-date" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Fecha
            </label>
            <input
              id="vk-ex-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-ex-time" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Hora
            </label>
            <input
              id="vk-ex-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-ex-weight" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Peso (%)
            </label>
            <input
              id="vk-ex-weight"
              type="number"
              min="0"
              max="100"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="vk-ex-topics" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Temas por estudiar (uno por línea)
            </label>
            <textarea
              id="vk-ex-topics"
              rows={4}
              value={topicsText}
              onChange={(e) => setTopicsText(e.target.value)}
              placeholder={'Electrocardiograma normal\nArritmias supraventriculares\nInsuficiencia cardíaca'}
              className="vk-input w-full px-4 py-2.5 text-[14px] resize-y"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-ex-grade" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Calificación obtenida (0–100, opcional)
            </label>
            <input
              id="vk-ex-grade"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="Aún sin nota"
              className="vk-input w-full px-4 py-2.5 text-[15px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-ex-notes" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Notas
            </label>
            <input
              id="vk-ex-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observaciones..."
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          </div>
        </div>
        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}
        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editing.id);
                  onClose();
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- PENDIENTE ---------- */
function TaskFormModal({
  editing,
  defaultDate,
  defaultCourseId,
  courses,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: Task;
  defaultDate?: string;
  defaultCourseId?: string | null;
  courses: Course[];
  onClose: () => void;
  onSave: (task: Task) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState(editing?.title || '');
  const [courseId, setCourseId] = useState(editing?.courseId ?? defaultCourseId ?? courses[0]?.id ?? '');
  const [dueDate, setDueDate] = useState(editing?.dueDate || defaultDate || todayISO());
  const [dueTime, setDueTime] = useState(editing?.dueTime || '');
  const [priority, setPriority] = useState<TaskPriority>(editing?.priority || 'media');
  const [status, setStatus] = useState<TaskStatus>(editing?.status || 'por_hacer');
  const [description, setDescription] = useState(editing?.description || '');
  const [notes, setNotes] = useState(editing?.notes || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Escribe el título del pendiente.');
      return;
    }
    onSave({
      id: editing?.id || createId('tsk'),
      title: title.trim(),
      courseId: courseId || null,
      dueDate,
      dueTime,
      priority,
      status,
      description: description.trim(),
      notes: notes.trim(),
      createdAt: editing?.createdAt || new Date().toISOString(),
      isDemo: false,
    });
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={editing ? 'Editar pendiente' : 'Nuevo pendiente'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="vk-tk-title" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Título
          </label>
          <input
            id="vk-tk-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Entrega de caso clínico"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-tk-course" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Materia
            </label>
            <select
              id="vk-tk-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            >
              <option value="">General</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Prioridad
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['alta', 'media', 'baja'] as TaskPriority[]).map((p) => {
                const active = priority === p;
                const label = p === 'alta' ? 'Alta' : p === 'media' ? 'Media' : 'Baja';
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    aria-pressed={active}
                    className={`py-2.5 rounded-full text-[13px] transition-all cursor-pointer border ${
                      active
                        ? p === 'alta'
                          ? 'bg-[#FBF9E4] text-[#122C4F] border-[#FBF9E4]'
                          : p === 'media'
                            ? 'bg-[#5B88B2]/45 text-[#FBF9E4] border-[#FBF9E4]/55'
                            : 'bg-[#5B88B2]/20 text-[#FBF9E4] border-[#5B88B2]'
                        : 'bg-[#122C4F]/40 text-[#FBF9E4]/72 border-[#FBF9E4]/16 hover:border-[#FBF9E4]/35'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="vk-tk-date" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Fecha límite
            </label>
            <input
              id="vk-tk-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-tk-time" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Hora
            </label>
            <input
              id="vk-tk-time"
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-tk-status" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Estado
            </label>
            <select
              id="vk-tk-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="vk-input w-full px-3 py-2.5 text-[14px]"
            >
              <option value="por_hacer">Por hacer</option>
              <option value="en_progreso">En progreso</option>
              <option value="completado">Completado</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="vk-tk-desc" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Descripción
          </label>
          <textarea
            id="vk-tk-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="vk-input w-full px-4 py-2.5 text-[15px] resize-y"
          />
        </div>
        <div>
          <label htmlFor="vk-tk-notes" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Notas adicionales
          </label>
          <input
            id="vk-tk-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>
        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}
        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editing.id);
                  onClose();
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- EVENTO ---------- */
function EventFormModal({
  editing,
  defaultDate,
  defaultCourseId,
  courses,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: EventItem;
  defaultDate?: string;
  defaultCourseId?: string | null;
  courses: Course[];
  onClose: () => void;
  onSave: (ev: EventItem) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState(editing?.title || '');
  const [courseId, setCourseId] = useState(editing?.courseId ?? defaultCourseId ?? '');
  const [date, setDate] = useState(editing?.date || defaultDate || todayISO());
  const [startTime, setStartTime] = useState(editing?.startTime || '17:00');
  const [endTime, setEndTime] = useState(editing?.endTime || '19:00');
  const [location, setLocation] = useState(editing?.location || '');
  const [description, setDescription] = useState(editing?.description || '');
  const [notes, setNotes] = useState(editing?.notes || '');
  const [color, setColor] = useState(editing?.color || EVENT_COLORS[0].hex);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Escribe el nombre del evento.');
      return;
    }
    onSave({
      id: editing?.id || createId('ev'),
      title: title.trim(),
      courseId: courseId || null,
      date,
      startTime,
      endTime,
      location: location.trim(),
      description: description.trim(),
      notes: notes.trim(),
      color,
      isDemo: false,
    });
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={editing ? 'Editar evento' : 'Nuevo evento'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="vk-ev-title" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Nombre del evento
          </label>
          <input
            id="vk-ev-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Congreso médico o grupo de estudio"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-ev-course" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Materia (opcional)
            </label>
            <select
              id="vk-ev-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            >
              <option value="">General / Personal</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="vk-ev-loc" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Lugar
            </label>
            <input
              id="vk-ev-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej. Auditorio UCATECI"
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="vk-ev-date" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Fecha
            </label>
            <input
              id="vk-ev-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-ev-start" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Inicio
            </label>
            <input
              id="vk-ev-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-ev-end" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Fin
            </label>
            <input
              id="vk-ev-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
        </div>
        <div>
          <label htmlFor="vk-ev-desc" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Descripción
          </label>
          <textarea
            id="vk-ev-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="vk-input w-full px-4 py-2.5 text-[15px] resize-y"
          />
        </div>
        <div>
          <span className="block text-[13px] italic text-[#FBF9E4]/75 mb-2">
            Color en el calendario{' '}
            <span className="text-[#FBF9E4]/55">
              — {EVENT_COLORS.find((c) => c.hex === color)?.label || 'Personalizado'}
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            {EVENT_COLORS.map((swatch) => {
              const selected = color.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={swatch.label}
                  aria-label={`Color ${swatch.label}`}
                  aria-pressed={selected}
                  onClick={() => setColor(swatch.hex)}
                  className={`w-8 h-8 rounded-full transition-all cursor-pointer flex items-center justify-center ${
                    selected
                      ? 'ring-2 ring-[#FBF9E4] ring-offset-2 ring-offset-[#122C4F] scale-110'
                      : 'opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>
        </div>
        <div>
          <label htmlFor="vk-ev-notes" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Notas
          </label>
          <input
            id="vk-ev-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>
        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}
        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editing.id);
                  onClose();
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- ROTACIÓN HOSPITALARIA ---------- */
function RotationFormModal({
  editing,
  defaultDate,
  defaultCourseId,
  courses,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: Rotation;
  defaultDate?: string;
  defaultCourseId?: string | null;
  courses: Course[];
  onClose: () => void;
  onSave: (rot: Rotation) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState(editing?.name || '');
  const [courseId, setCourseId] = useState(editing?.courseId ?? defaultCourseId ?? courses[0]?.id ?? '');
  const [hospital, setHospital] = useState(editing?.hospital || '');
  const [service, setService] = useState(editing?.service || '');
  const [supervisor, setSupervisor] = useState(editing?.supervisor || '');
  const [date, setDate] = useState(editing?.date || defaultDate || todayISO());
  const [entryTime, setEntryTime] = useState(editing?.entryTime || '07:00');
  const [exitTime, setExitTime] = useState(editing?.exitTime || '12:00');
  const [observed, setObserved] = useState(editing?.observedProcedures || '');
  const [performed, setPerformed] = useState(editing?.performedProcedures || '');
  const [discussions, setDiscussions] = useState(editing?.caseDiscussions || '');
  const [learnings, setLearnings] = useState(editing?.learnings || '');
  const [notes, setNotes] = useState(editing?.notes || '');
  const [error, setError] = useState('');

  const computedHours = calculateHoursBetween(entryTime, exitTime);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Indica el nombre de la práctica.');
      return;
    }
    onSave({
      id: editing?.id || createId('rot'),
      name: name.trim(),
      courseId: courseId || null,
      hospital: hospital.trim(),
      service: service.trim(),
      supervisor: supervisor.trim(),
      date,
      entryTime,
      exitTime,
      hours: computedHours,
      observedProcedures: observed.trim(),
      performedProcedures: performed.trim(),
      caseDiscussions: discussions.trim(),
      learnings: learnings.trim(),
      notes: notes.trim(),
      isDemo: false,
    });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Editar horas prácticas' : 'Registrar horas prácticas'}
      subtitle="No registres datos identificativos de pacientes (nombre, cédula, expediente)."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-r-name" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Nombre de la práctica
            </label>
            <input
              id="vk-r-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Práctica de Pediatría"
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            />
          </div>
          <div>
            <label htmlFor="vk-r-course" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Materia
            </label>
            <select
              id="vk-r-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px]"
            >
              <option value="">Sin asignar</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="vk-r-hosp" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Hospital
            </label>
            <input
              id="vk-r-hosp"
              type="text"
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[14px]"
            />
          </div>
          <div>
            <label htmlFor="vk-r-serv" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Servicio
            </label>
            <input
              id="vk-r-serv"
              type="text"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[14px]"
            />
          </div>
          <div>
            <label htmlFor="vk-r-sup" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Médico supervisor
            </label>
            <input
              id="vk-r-sup"
              type="text"
              value={supervisor}
              onChange={(e) => setSupervisor(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[14px]"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="vk-r-date" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Fecha
            </label>
            <input
              id="vk-r-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-r-in" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Entrada
            </label>
            <input
              id="vk-r-in"
              type="time"
              value={entryTime}
              onChange={(e) => setEntryTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-r-out" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Salida
            </label>
            <input
              id="vk-r-out"
              type="time"
              value={exitTime}
              onChange={(e) => setExitTime(e.target.value)}
              className="vk-input w-full px-3 py-2.5 text-[14px] tabular-nums"
            />
          </div>
          <div className="px-4 py-2.5 rounded-full bg-[#5B88B2]/18 border border-[#FBF9E4]/16 text-center tabular-nums">
            <span className="text-[12px] italic text-[#FBF9E4]/65">Horas: </span>
            <span className="text-[15px] text-[#FBF9E4]">{computedHours} h</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-r-obs" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Procedimientos observados
            </label>
            <textarea
              id="vk-r-obs"
              rows={2}
              value={observed}
              onChange={(e) => setObserved(e.target.value)}
              className="vk-input w-full px-4 py-2 text-[14px] resize-y"
            />
          </div>
          <div>
            <label htmlFor="vk-r-perf" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Procedimientos realizados
            </label>
            <textarea
              id="vk-r-perf"
              rows={2}
              value={performed}
              onChange={(e) => setPerformed(e.target.value)}
              className="vk-input w-full px-4 py-2 text-[14px] resize-y"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-r-disc" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Discusiones de casos
            </label>
            <textarea
              id="vk-r-disc"
              rows={2}
              value={discussions}
              onChange={(e) => setDiscussions(e.target.value)}
              className="vk-input w-full px-4 py-2 text-[14px] resize-y"
            />
          </div>
          <div>
            <label htmlFor="vk-r-learn" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Aprendizajes adquiridos
            </label>
            <textarea
              id="vk-r-learn"
              rows={2}
              value={learnings}
              onChange={(e) => setLearnings(e.target.value)}
              className="vk-input w-full px-4 py-2 text-[14px] resize-y"
            />
          </div>
        </div>
        <div>
          <label htmlFor="vk-r-notes" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Notas del servicio
          </label>
          <input
            id="vk-r-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="vk-input w-full px-4 py-2.5 text-[14px]"
          />
        </div>
        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}
        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editing.id);
                  onClose();
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- CALIFICACIÓN ---------- */
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

interface PendingAttachment {
  id: string;
  file: File;
  meta: GradeAttachment;
}

function GradeFormModal({
  editing,
  defaultCourseId,
  defaultCategory,
  course,
  onClose,
  onSave,
  onDelete,
}: {
  editing?: Grade;
  defaultCourseId: string;
  defaultCategory?: GradeCategory;
  course?: Course;
  onClose: () => void;
  onSave: (g: Grade) => void;
  onDelete: (id: string) => void;
}) {
  const initialCategory: GradeCategory =
    editing?.category || defaultCategory || 'primer_parcial';
  const initialCatDef = GRADE_CATEGORIES.find((c) => c.id === initialCategory);
  const configuredWeightFor = (cat: GradeCategory): string => {
    const val = course?.gradeWeights?.[cat];
    return typeof val === 'number' && !Number.isNaN(val) ? String(val) : '';
  };

  const [category, setCategory] = useState<GradeCategory>(initialCategory);
  const [title, setTitle] = useState(editing?.title || initialCatDef?.label || '');
  const [score, setScore] = useState(
    editing && editing.score !== null ? String(editing.score) : '',
  );
  const [weight, setWeight] = useState(
    editing ? String(editing.weight) : configuredWeightFor(initialCategory),
  );
  const [date, setDate] = useState(editing?.date || todayISO());
  const [notes, setNotes] = useState(editing?.notes || '');
  const [existingAttachments, setExistingAttachments] = useState<GradeAttachment[]>(
    editing?.attachments || [],
  );
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<PendingAttachment[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCategoryChange = (next: GradeCategory) => {
    const prevDef = GRADE_CATEGORIES.find((c) => c.id === category);
    const nextDef = GRADE_CATEGORIES.find((c) => c.id === next);
    setCategory(next);
    if (!editing) {
      if (!title.trim() || (prevDef && title.trim() === prevDef.label)) {
        setTitle(nextDef ? nextDef.label : '');
      }
      setWeight(configuredWeightFor(next));
    }
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const oversized = files.find((f) => f.size > MAX_ATTACHMENT_BYTES);
    if (oversized) {
      setError(`"${oversized.name}" supera el límite de 10 MB por archivo.`);
      e.target.value = '';
      return;
    }

    const nextItems: PendingAttachment[] = files.map((file) => {
      const id = createId('att');
      return {
        id,
        file,
        meta: {
          id,
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          addedAt: new Date().toISOString(),
        },
      };
    });
    setPendingFiles((prev) => [...prev, ...nextItems]);
    setError('');
    e.target.value = '';
  };

  const removeExistingAttachment = (id: string) => {
    setExistingAttachments((prev) => prev.filter((a) => a.id !== id));
    setRemovedIds((prev) => [...prev, id]);
  };

  const removePendingAttachment = (id: string) => {
    setPendingFiles((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Indica el nombre de la evaluación.');
      return;
    }

    let parsedScore: number | null = null;
    if (score.trim() !== '') {
      const numScore = Number(score);
      if (Number.isNaN(numScore) || numScore < 0 || numScore > 100) {
        setError('La calificación debe estar entre 0 y 100 (o déjala vacía para registrarla después).');
        return;
      }
      parsedScore = numScore;
    }

    setSaving(true);
    setError('');
    try {
      if (pendingFiles.length > 0) {
        await Promise.all(pendingFiles.map((p) => saveAttachmentBlob(p.id, p.file)));
      }
      if (removedIds.length > 0) {
        await Promise.allSettled(removedIds.map((id) => deleteAttachmentBlob(id)));
      }
      onSave({
        id: editing?.id || createId('grd'),
        courseId: editing?.courseId || defaultCourseId,
        category,
        title: title.trim(),
        score: parsedScore,
        weight: weight.trim() === '' ? 0 : Math.min(100, Math.max(0, Number(weight) || 0)),
        date,
        notes: notes.trim(),
        attachments: [...existingAttachments, ...pendingFiles.map((p) => p.meta)],
        isDemo: false,
      });
      onClose();
    } catch {
      setError('No se pudieron guardar los archivos adjuntos. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const totalAttachments = existingAttachments.length + pendingFiles.length;

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Editar calificación' : 'Registrar calificación'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="vk-g-category" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Categoría de evaluación
          </label>
          <select
            id="vk-g-category"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value as GradeCategory)}
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          >
            {GRADE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id} className="bg-[#122C4F] text-[#FBF9E4]">
                {cat.label}
              </option>
            ))}
            <option value="otro" className="bg-[#122C4F] text-[#FBF9E4]">
              Otra evaluación
            </option>
          </select>
        </div>
        <div>
          <label htmlFor="vk-g-title" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Evaluación
          </label>
          <input
            id="vk-g-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Primer parcial de Anatomía"
            className="vk-input w-full px-4 py-2.5 text-[15px]"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="vk-g-score" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Nota (opcional, 0–100)
            </label>
            <input
              id="vk-g-score"
              type="number"
              min="0"
              max="100"
              step="0.1"
              placeholder="Registrar después"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="vk-g-weight" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Valor (%)
            </label>
            <input
              id="vk-g-weight"
              type="number"
              min="0"
              max="100"
              step="0.5"
              placeholder="Ej. 20"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px] tabular-nums"
            />
          </div>
        </div>
        <p className="text-[12px] italic text-[#FBF9E4]/55 -mt-2">
          Puedes asignar el valor ahora y dejar la nota vacía para registrarla más adelante.
        </p>
        <div>
          <label htmlFor="vk-g-date" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Fecha
          </label>
          <input
            id="vk-g-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="vk-input w-full px-4 py-2.5 text-[14px] tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="vk-g-notes" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
            Observaciones
          </label>
          <input
            id="vk-g-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Temas evaluados, retroalimentación, etc."
            className="vk-input w-full px-4 py-2.5 text-[14px]"
          />
        </div>

        {/* Pruebas / evidencias adjuntas */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-[13px] italic text-[#FBF9E4]/75">
              Pruebas adjuntas {totalAttachments > 0 ? `(${totalAttachments})` : ''}
            </label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="vk-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
              Adjuntar archivo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,application/pdf,.doc,.docx"
              onChange={handleFilePick}
              className="hidden"
            />
          </div>
          <p className="text-[12px] italic text-[#FBF9E4]/55">
            Imágenes, PDF o documentos Word (máx. 10 MB por archivo). Se guardan en este navegador.
          </p>

          {totalAttachments > 0 && (
            <ul className="space-y-2 pt-1">
              {existingAttachments.map((att) => (
                <li
                  key={att.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-2xl bg-[#122C4F]/55 border border-[#FBF9E4]/16"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Paperclip className="w-3.5 h-3.5 text-[#5B88B2] shrink-0" strokeWidth={1.6} />
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#FBF9E4] truncate">{att.name}</p>
                      <p className="text-[11px] italic text-[#FBF9E4]/58 tabular-nums">
                        {formatFileSize(att.size)} · Guardado
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExistingAttachment(att.id)}
                    aria-label={`Quitar ${att.name}`}
                    className="p-1 rounded-full text-[#FBF9E4]/65 hover:text-[#FBF9E4] hover:bg-[#5B88B2]/20 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </li>
              ))}
              {pendingFiles.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-2xl bg-[#5B88B2]/16 border border-[#FBF9E4]/22"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Paperclip className="w-3.5 h-3.5 text-[#FBF9E4]/80 shrink-0" strokeWidth={1.6} />
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#FBF9E4] truncate">{item.meta.name}</p>
                      <p className="text-[11px] italic text-[#FBF9E4]/68 tabular-nums">
                        {formatFileSize(item.meta.size)} · Por guardar
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePendingAttachment(item.id)}
                    aria-label={`Quitar ${item.meta.name}`}
                    className="p-1 rounded-full text-[#FBF9E4]/65 hover:text-[#FBF9E4] hover:bg-[#5B88B2]/20 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {error && <p className="text-[13px] italic text-[#FBF9E4]">{error}</p>}
        <div className="flex items-center justify-between pt-4 border-t vk-divider">
          <div>
            {editing && (
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  onDelete(editing.id);
                  onClose();
                }}
                className="vk-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-[13px] cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="vk-btn-secondary px-5 py-2 text-[14px] cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="vk-btn-primary px-5 py-2 text-[14px] cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
