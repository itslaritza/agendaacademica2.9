/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  AgendaEntry,
  ClassSlot,
  Course,
  EventItem,
  Exam,
  Grade,
  GradeCategory,
  NavId,
  Note,
  PomodoroState,
  Profile,
  QuickCreateTarget,
  Rotation,
  Task,
  TaskPriority,
  TaskStatus,
  Term,
  VkStore,
} from './types/vk';
import {
  createDemoStore,
  createId,
  loadStore,
  removeDemoRecordsOnly,
  saveStore,
} from './utils/storage';
import { deleteAttachmentBlob } from './utils/attachments';
import { CoverScreen } from './components/CoverScreen';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { SearchModal } from './components/SearchModal';
import { QuickCreateModal } from './components/QuickCreateModal';
import { ActiveModal, EntityModals } from './components/EntityModals';
import { Toast, ToastMessage } from './components/ui/Toast';
import { DashboardView } from './components/views/DashboardView';
import { TermsView } from './components/views/TermsView';
import { CoursesView } from './components/views/CoursesView';
import { CalendarView } from './components/views/CalendarView';
import { ScheduleView } from './components/views/ScheduleView';
import { ExamsView } from './components/views/ExamsView';
import { TasksView } from './components/views/TasksView';
import { NotesView } from './components/views/NotesView';
import { EventsView } from './components/views/EventsView';
import { RotationsView } from './components/views/RotationsView';
import { StatsView } from './components/views/StatsView';
import { SettingsView } from './components/views/SettingsView';

export default function App() {
  const [store, setStore] = useState<VkStore>(() => loadStore());
  const [activeNav, setActiveNav] = useState<NavId>('inicio');
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coverExiting, setCoverExiting] = useState(false);
  const [coverMounted, setCoverMounted] = useState(true);

  const [searchOpen, setSearchOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [modal, setModal] = useState<ActiveModal>(null);

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    () => store.notes[0]?.id ?? null,
  );
  const [noteDefaultCourseId, setNoteDefaultCourseId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Temporizador Pomodoro persistente basado en hora real de finalización
  const [timer, setTimer] = useState<PomodoroState>(() => ({
    durationMinutes: store.profile.pomodoroMinutes || 25,
    remainingSeconds: (store.profile.pomodoroMinutes || 25) * 60,
    running: false,
    endTimeMs: null,
    finished: false,
  }));

  const notify = useCallback((text: string, tone: 'ok' | 'warn' = 'ok') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Guardar automáticamente cada cambio en localStorage clave "vk1"
  useEffect(() => {
    saveStore(store);
  }, [store]);

  // Atajo global Ctrl + K / Cmd + K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Tick real del Pomodoro basado en Date.now()
  useEffect(() => {
    if (!timer.running || !timer.endTimeMs) return;
    const interval = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((timer.endTimeMs! - Date.now()) / 1000));
      if (left <= 0) {
        setTimer((prev) => ({
          ...prev,
          remainingSeconds: 0,
          running: false,
          endTimeMs: null,
          finished: true,
        }));
        notify('Sesión de estudio finalizada. Puedes tomar un descanso.');
      } else {
        setTimer((prev) => ({ ...prev, remainingSeconds: left }));
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, [timer.running, timer.endTimeMs, notify]);

  const handleTimerStart = () => {
    setTimer((prev) => {
      const baseSeconds =
        prev.finished || prev.remainingSeconds <= 0
          ? prev.durationMinutes * 60
          : prev.remainingSeconds;
      return {
        ...prev,
        remainingSeconds: baseSeconds,
        running: true,
        endTimeMs: Date.now() + baseSeconds * 1000,
        finished: false,
      };
    });
  };

  const handleTimerPause = () => {
    setTimer((prev) => ({
      ...prev,
      running: false,
      endTimeMs: null,
      remainingSeconds: prev.endTimeMs
        ? Math.max(0, Math.ceil((prev.endTimeMs - Date.now()) / 1000))
        : prev.remainingSeconds,
    }));
  };

  const handleTimerReset = () => {
    setTimer((prev) => ({
      ...prev,
      remainingSeconds: prev.durationMinutes * 60,
      running: false,
      endTimeMs: null,
      finished: false,
    }));
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((v) => !v);
    } else {
      setSidebarVisible((v) => !v);
    }
  };

  // Bloquea el scroll e interacción con la agenda mientras no se presione el botón de entrada
  useEffect(() => {
    if (coverMounted && !coverExiting) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [coverMounted, coverExiting]);

  const handleEnterWorkspace = () => {
    if (coverExiting) return;
    setCoverExiting(true);
    window.setTimeout(() => {
      setCoverMounted(false);
    }, 720);
  };

  const handleLockNow = () => {
    setSearchOpen(false);
    setQuickCreateOpen(false);
    setModal(null);
    setMobileMenuOpen(false);
    setCoverExiting(false);
    setCoverMounted(true);
  };

  const handleNavigate = (id: NavId) => {
    setActiveNav(id);
    if (id !== 'materias') setSelectedCourseId(null);
  };

  const handleQuickCreate = (target: QuickCreateTarget, defaultDate?: string) => {
    if (target === 'materia') setModal({ kind: 'course' });
    else if (target === 'cuatrimestre') setModal({ kind: 'term' });
    else if (target === 'clase') setModal({ kind: 'class', defaultDate });
    else if (target === 'examen') setModal({ kind: 'exam', defaultDate });
    else if (target === 'pendiente') setModal({ kind: 'task', defaultDate });
    else if (target === 'evento') setModal({ kind: 'event', defaultDate });
    else if (target === 'rotacion') setModal({ kind: 'rotation', defaultDate });
    else if (target === 'apunte') {
      setNoteDefaultCourseId(null);
      setSelectedNoteId(null);
      setActiveNav('apuntes');
    }
  };

  const handleOpenAgendaEntry = (entry: AgendaEntry) => {
    if (entry.category === 'Clase') {
      const found = store.classes.find((x) => x.id === entry.sourceId);
      if (found) setModal({ kind: 'class', editing: found });
    } else if (entry.category === 'Examen') {
      const found = store.exams.find((x) => x.id === entry.sourceId);
      if (found) setModal({ kind: 'exam', editing: found });
    } else if (entry.category === 'Pendiente') {
      const found = store.tasks.find((x) => x.id === entry.sourceId);
      if (found) setModal({ kind: 'task', editing: found });
    } else if (entry.category === 'Evento') {
      const found = store.events.find((x) => x.id === entry.sourceId);
      if (found) setModal({ kind: 'event', editing: found });
    } else if (entry.category === 'Horas prácticas') {
      const found = store.rotations.find((x) => x.id === entry.sourceId);
      if (found) setModal({ kind: 'rotation', editing: found });
    }
  };

  /* ---------- CRUD: CUATRIMESTRES ---------- */
  const handleSaveTerm = (term: Term, selectedCourseIds: string[]) => {
    setStore((prev) => {
      const exists = prev.terms.some((t) => t.id === term.id);
      const nextTerms = exists
        ? prev.terms.map((t) => (t.id === term.id ? term : t))
        : [...prev.terms, term];
      const selSet = new Set(selectedCourseIds);
      const nextCourses = prev.courses.map((c) => {
        if (selSet.has(c.id)) return { ...c, termId: term.id, isDemo: false };
        if (c.termId === term.id && !selSet.has(c.id)) return { ...c, termId: null, isDemo: false };
        return c;
      });
      return { ...prev, terms: nextTerms, courses: nextCourses };
    });
    notify('Cuatrimestre guardado correctamente.');
  };

  const confirmDeleteTerm = (term: Term) => {
    setModal({
      kind: 'confirm',
      title: 'Eliminar cuatrimestre',
      message: `¿Deseas eliminar «${term.name}»? Las materias asociadas se conservarán y pasarán automáticamente a «Sin asignar».`,
      confirmLabel: 'Eliminar',
      onConfirm: () => {
        setStore((prev) => ({
          ...prev,
          terms: prev.terms.filter((t) => t.id !== term.id),
          courses: prev.courses.map((c) => (c.termId === term.id ? { ...c, termId: null } : c)),
        }));
        notify('Cuatrimestre eliminado. Las materias pasaron a Sin asignar.');
      },
    });
  };

  /* ---------- CRUD: MATERIAS ---------- */
  const handleSaveCourse = (course: Course, newTermName?: string) => {
    setStore((prev) => {
      let nextTerms = prev.terms;
      let targetTermId = course.termId;
      if (newTermName) {
        const existing = prev.terms.find(
          (t) => t.name.toLowerCase() === newTermName.toLowerCase(),
        );
        if (existing) {
          targetTermId = existing.id;
        } else {
          const createdTerm: Term = {
            id: createId('term'),
            name: newTermName,
            createdAt: new Date().toISOString(),
            isDemo: false,
          };
          nextTerms = [...prev.terms, createdTerm];
          targetTermId = createdTerm.id;
        }
      }
      const finalCourse: Course = { ...course, termId: targetTermId };
      const exists = prev.courses.some((c) => c.id === finalCourse.id);
      const nextCourses = exists
        ? prev.courses.map((c) => (c.id === finalCourse.id ? finalCourse : c))
        : [...prev.courses, finalCourse];
      return { ...prev, terms: nextTerms, courses: nextCourses };
    });
    notify('Materia guardada correctamente.');
  };

  const handleMoveCourseToTerm = (courseId: string, termId: string | null) => {
    setStore((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, termId, isDemo: false } : c,
      ),
    }));
    notify('Materia trasladada conservando todos sus registros.');
  };

  const confirmDeleteCourse = (course: Course) => {
    setModal({
      kind: 'confirm',
      title: 'Eliminar materia',
      message: `¿Deseas eliminar «${course.name}»? Los apuntes, exámenes, pendientes, eventos, clases y horas prácticas se conservarán sin asignar.`,
      confirmLabel: 'Eliminar',
      onConfirm: () => {
        setStore((prev) => ({
          ...prev,
          courses: prev.courses.filter((c) => c.id !== course.id),
          classes: prev.classes.map((x) => (x.courseId === course.id ? { ...x, courseId: null } : x)),
          exams: prev.exams.map((x) => (x.courseId === course.id ? { ...x, courseId: null } : x)),
          tasks: prev.tasks.map((x) => (x.courseId === course.id ? { ...x, courseId: null } : x)),
          notes: prev.notes.map((x) => (x.courseId === course.id ? { ...x, courseId: null } : x)),
          events: prev.events.map((x) => (x.courseId === course.id ? { ...x, courseId: null } : x)),
          rotations: prev.rotations.map((x) => (x.courseId === course.id ? { ...x, courseId: null } : x)),
        }));
        if (selectedCourseId === course.id) setSelectedCourseId(null);
        notify('Materia eliminada. Los registros relacionados siguen disponibles.');
      },
    });
  };

  /* ---------- CRUD: OTRAS ENTIDADES ---------- */
  const upsertById = <T extends { id: string }>(list: T[], item: T): T[] =>
    list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];

  const handleSaveClass = (cls: ClassSlot) => {
    setStore((prev) => ({ ...prev, classes: upsertById(prev.classes, cls) }));
    notify('Clase guardada en el horario.');
  };
  const handleDeleteClass = (id: string) => {
    setStore((prev) => ({ ...prev, classes: prev.classes.filter((x) => x.id !== id) }));
    notify('Clase eliminada.');
  };

  const handleSaveExam = (exam: Exam) => {
    setStore((prev) => ({ ...prev, exams: upsertById(prev.exams, exam) }));
    notify('Examen guardado correctamente.');
  };
  const handleDeleteExam = (id: string) => {
    setStore((prev) => ({ ...prev, exams: prev.exams.filter((x) => x.id !== id) }));
    notify('Examen eliminado.');
  };
  const handleToggleExamTopic = (examId: string, topicId: string) => {
    setStore((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id === examId
          ? {
              ...ex,
              isDemo: false,
              topics: ex.topics.map((t) => (t.id === topicId ? { ...t, done: !t.done } : t)),
            }
          : ex,
      ),
    }));
  };

  const handleSaveTask = (task: Task) => {
    setStore((prev) => ({ ...prev, tasks: upsertById(prev.tasks, task) }));
    notify('Pendiente guardado.');
  };
  const handleDeleteTask = (id: string) => {
    setStore((prev) => ({ ...prev, tasks: prev.tasks.filter((x) => x.id !== id) }));
    notify('Pendiente eliminado.');
  };
  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status, isDemo: false } : t)),
    }));
    if (status === 'completado') notify('Tarea completada.');
  };
  const handleUpdateTaskPriority = (taskId: string, priority: TaskPriority) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, priority, isDemo: false } : t)),
    }));
    const label = priority === 'alta' ? 'Alta' : priority === 'media' ? 'Media' : 'Baja';
    notify(`Prioridad actualizada a ${label}.`);
  };
  const handleSaveCourseWeights = (
    courseId: string,
    gradeWeights: Partial<Record<GradeCategory, number>>,
  ) => {
    setStore((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, gradeWeights, isDemo: false } : c,
      ),
    }));
    notify('Valores de calificación guardados.');
  };

  const handleSaveNote = (note: Note) => {
    setStore((prev) => ({ ...prev, notes: upsertById(prev.notes, note) }));
    notify('Apunte guardado correctamente.');
  };
  const confirmDeleteNote = (note: Note) => {
    setModal({
      kind: 'confirm',
      title: 'Eliminar apunte',
      message: `¿Deseas eliminar «${note.title}»? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      onConfirm: () => {
        setStore((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== note.id) }));
        if (selectedNoteId === note.id) setSelectedNoteId(null);
        notify('Apunte eliminado.');
      },
    });
  };

  const handleSaveEvent = (ev: EventItem) => {
    setStore((prev) => ({ ...prev, events: upsertById(prev.events, ev) }));
    notify('Evento guardado.');
  };
  const handleDeleteEvent = (id: string) => {
    setStore((prev) => ({ ...prev, events: prev.events.filter((x) => x.id !== id) }));
    notify('Evento eliminado.');
  };

  const handleSaveRotation = (rot: Rotation) => {
    setStore((prev) => ({ ...prev, rotations: upsertById(prev.rotations, rot) }));
    notify('Horas prácticas guardadas.');
  };
  const handleDeleteRotation = (id: string) => {
    setStore((prev) => ({ ...prev, rotations: prev.rotations.filter((x) => x.id !== id) }));
    notify('Registro de horas prácticas eliminado.');
  };

  const handleSaveGrade = (grade: Grade) => {
    setStore((prev) => ({ ...prev, grades: upsertById(prev.grades, grade) }));
    notify('Calificación registrada.');
  };
  const handleDeleteGrade = (id: string) => {
    const target = store.grades.find((x) => x.id === id);
    if (target?.attachments && target.attachments.length > 0) {
      void Promise.allSettled(target.attachments.map((att) => deleteAttachmentBlob(att.id)));
    }
    setStore((prev) => ({ ...prev, grades: prev.grades.filter((x) => x.id !== id) }));
    notify('Calificación eliminada.');
  };

  const handleUpdateProfile = (profile: Profile) => {
    setStore((prev) => ({ ...prev, profile }));
    setTimer((prev) =>
      prev.running
        ? { ...prev, durationMinutes: profile.pomodoroMinutes }
        : {
            durationMinutes: profile.pomodoroMinutes,
            remainingSeconds: profile.pomodoroMinutes * 60,
            running: false,
            endTimeMs: null,
            finished: false,
          },
    );
    notify('Perfil y preferencias actualizados.');
  };

  const handleSearchSelect = (section: NavId, itemId?: string) => {
    setActiveNav(section);
    if (section === 'materias' && itemId) setSelectedCourseId(itemId);
    if (section === 'apuntes' && itemId) setSelectedNoteId(itemId);
  };

  const coverActive = coverMounted && !coverExiting;

  return (
    <div className="min-h-screen bg-[#122C4F] text-[#FBF9E4] overflow-x-hidden">
      {coverMounted && (
        <CoverScreen
          profile={store.profile}
          exiting={coverExiting}
          onEnter={handleEnterWorkspace}
        />
      )}

      <div
        id="vk-workspace"
        aria-hidden={coverActive}
        className={`relative min-h-screen ${coverActive ? 'pointer-events-none select-none' : ''}`}
      >
        <div
          className={`transition-opacity duration-300 ${
            coverActive ? 'lg:opacity-0 lg:pointer-events-none' : 'lg:opacity-100'
          }`}
        >
          <Sidebar
            active={activeNav}
            onSelect={handleNavigate}
            visible={sidebarVisible}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            initials={store.profile.initials}
          />
        </div>

        <div
          className={`min-h-screen flex flex-col transition-all duration-300 ${
            sidebarVisible ? 'lg:pl-[108px]' : 'lg:pl-0'
          }`}
        >
        <TopBar
          store={store}
          onToggleSidebar={handleToggleSidebar}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenQuickCreate={() => setQuickCreateOpen(true)}
          onLockNow={handleLockNow}
          onNavigate={handleNavigate}
        />

        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pb-14 pt-2">
          {activeNav === 'inicio' && (
            <DashboardView
              store={store}
              timer={timer}
              onTimerStart={handleTimerStart}
              onTimerPause={handleTimerPause}
              onTimerReset={handleTimerReset}
              onNavigate={handleNavigate}
              onOpenAgendaEntry={handleOpenAgendaEntry}
              onAddActivityOnDate={(dateISO) => setModal({ kind: 'task', defaultDate: dateISO })}
              onAddTask={() => setModal({ kind: 'task' })}
              onToggleTask={(t) =>
                handleUpdateTaskStatus(t.id, t.status === 'completado' ? 'por_hacer' : 'completado')
              }
              onUpdateTaskPriority={handleUpdateTaskPriority}
              onOpenExam={(exam) => setModal({ kind: 'exam', editing: exam })}
              onOpenNote={(note) => {
                setSelectedNoteId(note.id);
                setActiveNav('apuntes');
              }}
            />
          )}

          {activeNav === 'cuatrimestres' && (
            <TermsView
              store={store}
              onNewTerm={() => setModal({ kind: 'term' })}
              onEditTerm={(term) => setModal({ kind: 'term', editing: term })}
              onDeleteTerm={confirmDeleteTerm}
              onNewCourseInTerm={(termId) => setModal({ kind: 'course', defaultTermId: termId })}
              onOpenCourse={(courseId) => {
                setSelectedCourseId(courseId);
                setActiveNav('materias');
              }}
              onMoveCourseToTerm={handleMoveCourseToTerm}
            />
          )}

          {activeNav === 'materias' && (
            <CoursesView
              store={store}
              selectedCourseId={selectedCourseId}
              onSelectCourse={setSelectedCourseId}
              onNewCourse={() => setModal({ kind: 'course' })}
              onEditCourse={(course) => setModal({ kind: 'course', editing: course })}
              onDeleteCourse={confirmDeleteCourse}
              onNewTask={(cid) => setModal({ kind: 'task', defaultCourseId: cid })}
              onEditTask={(t) => setModal({ kind: 'task', editing: t })}
              onToggleTask={(t) =>
                handleUpdateTaskStatus(t.id, t.status === 'completado' ? 'por_hacer' : 'completado')
              }
              onUpdateTaskPriority={handleUpdateTaskPriority}
              onSaveCourseWeights={handleSaveCourseWeights}
              onNewNote={(cid) => {
                setNoteDefaultCourseId(cid);
                setSelectedNoteId(null);
                setActiveNav('apuntes');
              }}
              onOpenNote={(note) => {
                setSelectedNoteId(note.id);
                setActiveNav('apuntes');
              }}
              onNewExam={(cid) => setModal({ kind: 'exam', defaultCourseId: cid })}
              onEditExam={(ex) => setModal({ kind: 'exam', editing: ex })}
              onNewClass={(cid) => setModal({ kind: 'class', defaultCourseId: cid })}
              onEditClass={(cl) => setModal({ kind: 'class', editing: cl })}
              onNewEvent={(cid) => setModal({ kind: 'event', defaultCourseId: cid })}
              onEditEvent={(ev) => setModal({ kind: 'event', editing: ev })}
              onNewGrade={(cid, defaultCategory) =>
                setModal({ kind: 'grade', defaultCourseId: cid, defaultCategory })
              }
              onEditGrade={(g) => setModal({ kind: 'grade', editing: g, defaultCourseId: g.courseId })}
              onNewRotation={(cid) => setModal({ kind: 'rotation', defaultCourseId: cid })}
              onEditRotation={(r) => setModal({ kind: 'rotation', editing: r })}
            />
          )}

          {activeNav === 'calendario' && (
            <CalendarView
              store={store}
              onOpenAgendaEntry={handleOpenAgendaEntry}
              onAddActivityOnDate={(dateISO) => setModal({ kind: 'task', defaultDate: dateISO })}
            />
          )}

          {activeNav === 'horario' && (
            <ScheduleView
              store={store}
              onNewClass={(dateISO) => setModal({ kind: 'class', defaultDate: dateISO })}
              onEditClass={(cl) => setModal({ kind: 'class', editing: cl })}
            />
          )}

          {activeNav === 'examenes' && (
            <ExamsView
              store={store}
              onNewExam={() => setModal({ kind: 'exam' })}
              onEditExam={(ex) => setModal({ kind: 'exam', editing: ex })}
              onToggleTopic={handleToggleExamTopic}
            />
          )}

          {activeNav === 'pendientes' && (
            <TasksView
              store={store}
              onNewTask={() => setModal({ kind: 'task' })}
              onEditTask={(t) => setModal({ kind: 'task', editing: t })}
              onUpdateStatus={handleUpdateTaskStatus}
              onUpdatePriority={handleUpdateTaskPriority}
            />
          )}

          {activeNav === 'apuntes' && (
            <NotesView
              store={store}
              selectedNoteId={selectedNoteId}
              defaultCourseId={noteDefaultCourseId}
              onSelectNote={setSelectedNoteId}
              onSaveNote={handleSaveNote}
              onDeleteNote={confirmDeleteNote}
            />
          )}

          {activeNav === 'eventos' && (
            <EventsView
              store={store}
              onNewEvent={() => setModal({ kind: 'event' })}
              onEditEvent={(ev) => setModal({ kind: 'event', editing: ev })}
            />
          )}

          {activeNav === 'rotaciones' && (
            <RotationsView
              store={store}
              onNewRotation={() => setModal({ kind: 'rotation' })}
              onEditRotation={(r) => setModal({ kind: 'rotation', editing: r })}
            />
          )}

          {activeNav === 'estadisticas' && <StatsView store={store} />}

          {activeNav === 'configuracion' && (
            <SettingsView
              store={store}
              onUpdateProfile={handleUpdateProfile}
              onImportStore={(next) => {
                setStore(next);
                setSelectedNoteId(next.notes[0]?.id ?? null);
                notify('Copia de seguridad importada correctamente.');
              }}
              onRestoreDemo={() => {
                const demo = createDemoStore();
                setStore(demo);
                setSelectedNoteId(demo.notes[0]?.id ?? null);
                notify('Datos de demostración restaurados.');
              }}
              onRemoveDemoOnly={() => {
                setStore((prev) => removeDemoRecordsOnly(prev));
                notify('Datos de demostración eliminados. Tus registros propios se conservaron.');
              }}
              onLockNow={handleLockNow}
              onNotify={notify}
              onConfirmAction={(title, message, confirmLabel, onConfirm) =>
                setModal({ kind: 'confirm', title, message, confirmLabel, onConfirm })
              }
            />
          )}
        </main>
        </div>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        store={store}
        onSelectResult={handleSearchSelect}
      />

      <QuickCreateModal
        open={quickCreateOpen}
        onClose={() => setQuickCreateOpen(false)}
        onPick={(target) => handleQuickCreate(target)}
      />

      <EntityModals
        modal={modal}
        store={store}
        onClose={() => setModal(null)}
        onSaveTerm={handleSaveTerm}
        onDeleteTerm={(id) => {
          const t = store.terms.find((x) => x.id === id);
          if (t) confirmDeleteTerm(t);
        }}
        onSaveCourse={handleSaveCourse}
        onDeleteCourse={(id) => {
          const c = store.courses.find((x) => x.id === id);
          if (c) confirmDeleteCourse(c);
        }}
        onSaveClass={handleSaveClass}
        onDeleteClass={handleDeleteClass}
        onSaveExam={handleSaveExam}
        onDeleteExam={handleDeleteExam}
        onSaveTask={handleSaveTask}
        onDeleteTask={handleDeleteTask}
        onSaveEvent={handleSaveEvent}
        onDeleteEvent={handleDeleteEvent}
        onSaveRotation={handleSaveRotation}
        onDeleteRotation={handleDeleteRotation}
        onSaveGrade={handleSaveGrade}
        onDeleteGrade={handleDeleteGrade}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
