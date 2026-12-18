import React, { useMemo, useState } from 'react';
import { addDays } from 'date-fns';
import {
  Calendar,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
  MapPin,
  Plus,
  Stethoscope,
} from 'lucide-react';
import {
  ActivityCategory,
  AgendaEntry,
  Exam,
  NavId,
  Note,
  PomodoroState,
  Task,
  TaskPriority,
  VkStore,
} from '../../types/vk';
import {
  formatHeaderDateES,
  formatShortDateES,
  getExamCountdown,
  getGreetingByHour,
  getWeekDaysMonday,
  todayISO,
} from '../../utils/dates';
import { buildAgendaForDate } from '../../utils/agenda';
import { BotanicalSvg } from '../BotanicalSvg';
import { PomodoroCard } from '../PomodoroCard';

interface DashboardViewProps {
  store: VkStore;
  timer: PomodoroState;
  onTimerStart: () => void;
  onTimerPause: () => void;
  onTimerReset: () => void;
  onNavigate: (id: NavId) => void;
  onOpenAgendaEntry: (entry: AgendaEntry) => void;
  onAddActivityOnDate: (dateISO: string) => void;
  onAddTask: () => void;
  onToggleTask: (task: Task) => void;
  onUpdateTaskPriority: (taskId: string, priority: TaskPriority) => void;
  onOpenExam: (exam: Exam) => void;
  onOpenNote: (note: Note) => void;
}

const CATEGORY_ICON: Record<ActivityCategory, React.FC<{ className?: string; strokeWidth?: number }>> = {
  Clase: Clock,
  Examen: GraduationCap,
  Pendiente: CheckSquare,
  Evento: CalendarDays,
  'Horas prácticas': Stethoscope,
};

function priorityPillClass(priority: TaskPriority): string {
  if (priority === 'alta') return 'bg-[#FBF9E4] text-[#122C4F] border-[#FBF9E4]';
  if (priority === 'media') return 'bg-[#5B88B2]/32 text-[#FBF9E4] border-[#FBF9E4]/36';
  return 'bg-[#122C4F]/50 text-[#FBF9E4]/80 border-[#5B88B2]/60';
}

export function DashboardView({
  store,
  timer,
  onTimerStart,
  onTimerPause,
  onTimerReset,
  onNavigate,
  onOpenAgendaEntry,
  onAddActivityOnDate,
  onAddTask,
  onToggleTask,
  onUpdateTaskPriority,
  onOpenExam,
  onOpenNote,
}: DashboardViewProps) {
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => new Date());
  const [selectedISO, setSelectedISO] = useState<string>(() => todayISO());

  const now = new Date();
  const firstName = (store.profile.name || 'Vielka').split(' ')[0];
  const greeting = getGreetingByHour(now);

  const pendingTasks = store.tasks.filter((t) => t.status !== 'completado');
  const completedCount = store.tasks.length - pendingTasks.length;
  const totalTasks = store.tasks.length;
  const completionPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const upcomingExams = useMemo(() => {
    return store.exams
      .map((exam) => ({ exam, cd: getExamCountdown(exam.date) }))
      .filter((x) => !x.cd.finished)
      .sort((a, b) => a.cd.days - b.cd.days);
  }, [store.exams]);

  const weekDays = useMemo(() => getWeekDaysMonday(weekAnchor), [weekAnchor]);

  const dayEntries = useMemo(
    () => buildAgendaForDate(store, selectedISO, { includeCompletedTasks: false }),
    [store, selectedISO],
  );

  const recentNotes = useMemo(() => {
    return [...store.notes]
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
      .slice(0, 3);
  }, [store.notes]);

  const courseNameOf = (id: string | null) =>
    (id ? store.courses.find((c) => c.id === id)?.name : '') || '';

  const summaryLine =
    pendingTasks.length === 0 && upcomingExams.length === 0
      ? 'Estás al día con tus tareas y no tienes exámenes próximos.'
      : pendingTasks.length === 0
        ? `Estás al día con tus tareas y tienes ${upcomingExams.length} ${upcomingExams.length === 1 ? 'examen próximo' : 'exámenes próximos'}.`
        : upcomingExams.length === 0
          ? `Tienes ${pendingTasks.length} ${pendingTasks.length === 1 ? 'tarea pendiente' : 'tareas pendientes'}.`
          : `Tienes ${pendingTasks.length} ${pendingTasks.length === 1 ? 'tarea pendiente' : 'tareas pendientes'} y ${upcomingExams.length} ${upcomingExams.length === 1 ? 'examen próximo' : 'exámenes próximos'}.`;

  return (
    <div className="space-y-8 vk-fade-in">
      {/* Saludo editorial libre sobre el fondo Midnight + ilustración botánica */}
      <section className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 pb-1">
        <div className="max-w-2xl z-10">
          <div className="inline-flex items-center gap-2 text-[14px] italic text-[#FBF9E4]/72 mb-3">
            <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>{formatHeaderDateES(now)}</span>
          </div>
          <h1 className="text-[clamp(2rem,4.5vw,3.85rem)] font-normal leading-[1.08] tracking-[-0.025em] text-[#FBF9E4]">
            {greeting}, <em className="italic">{firstName}</em>
          </h1>
          <p className="text-[16px] sm:text-[18px] text-[#FBF9E4]/74 mt-3 leading-relaxed">
            {summaryLine}
          </p>
          {/* Barra de progreso general de pendientes */}
          <div className="mt-5 max-w-md">
            <div className="flex items-center justify-between text-[13px] italic text-[#FBF9E4]/70 tabular-nums mb-2">
              <span>
                Progreso académico · {completedCount} de {totalTasks}{' '}
                {totalTasks === 1 ? 'tarea completada' : 'tareas completadas'}
              </span>
              <span className="not-italic text-[#FBF9E4]">{completionPct}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={completionPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progreso de tareas completadas"
              className="h-[6px] w-full rounded-full bg-[#5B88B2]/26 border border-[#FBF9E4]/10 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>

        <BotanicalSvg className="w-[140px] sm:w-[175px] lg:w-[215px] h-auto self-end md:self-center shrink-0 -mt-12 md:mt-0 pointer-events-none select-none" />
      </section>

      {/* Cuadrícula asimétrica 58% / 42% */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda (58% -> 7/12) */}
        <div className="xl:col-span-7 space-y-6">
          {/* Agenda de hoy */}
          <section className="vk-card vk-card-interactive">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-[22px] sm:text-[24px] font-normal text-[#FBF9E4] tracking-[-0.01em]">
                Agenda de hoy
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const prev = addDays(weekAnchor, -7);
                    setWeekAnchor(prev);
                    setSelectedISO(getWeekDaysMonday(prev)[0].iso);
                  }}
                  aria-label="Semana anterior"
                  className="w-8 h-8 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4]/85 hover:bg-[#5B88B2]/28 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const today = new Date();
                    setWeekAnchor(today);
                    setSelectedISO(todayISO());
                  }}
                  className="px-3.5 py-1.5 rounded-full text-[13px] bg-[#5B88B2]/16 border border-[#FBF9E4]/18 text-[#FBF9E4] hover:bg-[#5B88B2]/28 cursor-pointer"
                >
                  Hoy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = addDays(weekAnchor, 7);
                    setWeekAnchor(next);
                    setSelectedISO(getWeekDaysMonday(next)[0].iso);
                  }}
                  aria-label="Semana siguiente"
                  className="w-8 h-8 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4]/85 hover:bg-[#5B88B2]/28 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Selector semanal Lun–Dom */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 pb-5 mb-2 border-b vk-divider">
              {weekDays.map((day) => {
                const isSelected = day.iso === selectedISO;
                const hasItems =
                  buildAgendaForDate(store, day.iso, { includeCompletedTasks: false }).length > 0;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => setSelectedISO(day.iso)}
                    className={`flex flex-col items-center justify-center py-2.5 sm:py-3 rounded-full transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FBF9E4] text-[#122C4F] shadow-[0_6px_18px_rgba(0,0,0,0.22)]'
                        : 'text-[#FBF9E4]/78 hover:bg-[#5B88B2]/18'
                    }`}
                  >
                    <span className="text-[11px] sm:text-[12px] italic opacity-85">{day.short}</span>
                    <span className="text-[16px] sm:text-[18px] mt-0.5 tabular-nums">{day.dayNum}</span>
                    <span
                      className={`w-1 h-1 rounded-full mt-1 ${
                        hasItems
                          ? isSelected
                            ? 'bg-[#122C4F]/60'
                            : 'bg-[#FBF9E4]/55'
                          : 'bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Lista cronológica */}
            {dayEntries.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[15px] italic text-[#FBF9E4]/65">
                  No hay actividades programadas para este día.
                </p>
              </div>
            ) : (
              <ul className="divide-y vk-divider">
                {dayEntries.map((entry) => {
                  const Icon = CATEGORY_ICON[entry.category];
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => onOpenAgendaEntry(entry)}
                        className="w-full py-4 flex items-center gap-3.5 sm:gap-4 text-left hover:bg-[#5B88B2]/10 rounded-2xl px-2 -mx-2 transition-colors cursor-pointer"
                      >
                        <div className="w-[56px] sm:w-[64px] shrink-0 text-right tabular-nums">
                          <p className="text-[14px] text-[#FBF9E4]">{entry.startTime}</p>
                          {entry.endTime && (
                            <p className="text-[12px] italic text-[#FBF9E4]/55">{entry.endTime}</p>
                          )}
                        </div>
                        <span
                          className="w-10 h-10 rounded-full bg-[#5B88B2]/20 border border-[#FBF9E4]/16 flex items-center justify-center shrink-0 text-[#FBF9E4]"
                          style={
                            entry.color
                              ? {
                                  backgroundColor: `${entry.color}2A`,
                                  borderColor: `${entry.color}88`,
                                  color: entry.color,
                                }
                              : undefined
                          }
                        >
                          <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[16px] text-[#FBF9E4] truncate">{entry.title}</p>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px] italic text-[#FBF9E4]/62 mt-0.5">
                            {entry.courseName && <span className="truncate">{entry.courseName}</span>}
                            {entry.location && (
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                                {entry.location}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="vk-tag hidden sm:inline-block px-3 py-1 text-[12px] shrink-0 whitespace-nowrap">
                          {entry.category}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="pt-4 mt-2 border-t vk-divider">
              <button
                type="button"
                onClick={() => onAddActivityOnDate(selectedISO)}
                className="vk-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-[14px] cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                Añadir actividad
              </button>
            </div>
          </section>

          {/* Próximos exámenes */}
          <section className="vk-card vk-card-interactive">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-[21px] font-normal text-[#FBF9E4] tracking-[-0.01em]">
                Próximos exámenes
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('examenes')}
                className="text-[14px] italic text-[#FBF9E4]/72 hover:text-[#FBF9E4] transition-colors cursor-pointer whitespace-nowrap"
              >
                Ver todos
              </button>
            </div>

            {upcomingExams.length === 0 ? (
              <p className="text-[14px] italic text-[#FBF9E4]/62 py-4">
                No tienes evaluaciones próximas registradas.
              </p>
            ) : (
              <ul className="divide-y vk-divider">
                {upcomingExams.slice(0, 4).map(({ exam, cd }) => {
                  const doneTopics = exam.topics.filter((t) => t.done).length;
                  const pct = exam.topics.length > 0 ? Math.round((doneTopics / exam.topics.length) * 100) : 0;
                  return (
                    <li key={exam.id}>
                      <button
                        type="button"
                        onClick={() => onOpenExam(exam)}
                        className="w-full py-3.5 text-left hover:bg-[#5B88B2]/10 rounded-2xl px-2 -mx-2 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[16px] text-[#FBF9E4] truncate">{exam.title}</p>
                            <p className="text-[13px] italic text-[#FBF9E4]/62 truncate mt-0.5">
                              {[courseNameOf(exam.courseId), formatShortDateES(exam.date), exam.time]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                          <span className="vk-tag px-3 py-1 text-[12px] italic shrink-0 whitespace-nowrap tabular-nums">
                            {cd.label}
                          </span>
                        </div>
                        {exam.topics.length > 0 && (
                          <div className="mt-2.5 flex items-center gap-3">
                            <div className="flex-1 h-[4px] rounded-full bg-[#5B88B2]/25 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[12px] italic text-[#FBF9E4]/65 tabular-nums shrink-0">
                              {pct}% estudiado
                            </span>
                          </div>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Columna derecha (42% -> 5/12) */}
        <div className="xl:col-span-5 space-y-6">
          {/* Pendientes */}
          <section className="vk-card vk-card-interactive">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="text-[21px] font-normal text-[#FBF9E4] tracking-[-0.01em]">
                Pendientes
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('pendientes')}
                className="text-[14px] italic text-[#FBF9E4]/72 hover:text-[#FBF9E4] transition-colors cursor-pointer whitespace-nowrap"
              >
                Ver todos
              </button>
            </div>

            <div className="flex items-center justify-between text-[13px] text-[#FBF9E4]/72 tabular-nums mb-2">
              <span>
                {completedCount} de {totalTasks} completadas
              </span>
              <span className="italic">{completionPct}%</span>
            </div>
            <div className="h-[5px] w-full rounded-full bg-[#5B88B2]/25 overflow-hidden mb-5">
              <div
                className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            {pendingTasks.length === 0 ? (
              <p className="text-[14px] italic text-[#FBF9E4]/65 py-4">
                Estás al día con tus tareas.
              </p>
            ) : (
              <ul className="divide-y vk-divider">
                {pendingTasks.slice(0, 5).map((task) => (
                  <li key={task.id} className="py-3 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task)}
                      aria-label={`Completar ${task.title}`}
                      className="mt-0.5 w-5 h-5 rounded-full border border-[#FBF9E4]/42 hover:border-[#FBF9E4] hover:bg-[#FBF9E4]/14 flex items-center justify-center shrink-0 transition-all cursor-pointer"
                    >
                      {task.status === 'completado' && (
                        <Check className="w-3 h-3 text-[#FBF9E4]" strokeWidth={2} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('pendientes')}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className="text-[15px] text-[#FBF9E4] truncate">{task.title}</p>
                      <p className="text-[12px] italic text-[#FBF9E4]/60 truncate mt-0.5 tabular-nums">
                        {[courseNameOf(task.courseId), formatShortDateES(task.dueDate)]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </button>
                    <select
                      aria-label={`Asignar prioridad a ${task.title}`}
                      value={task.priority}
                      onChange={(e) => onUpdateTaskPriority(task.id, e.target.value as TaskPriority)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] border cursor-pointer outline-none shrink-0 mt-0.5 ${priorityPillClass(task.priority)}`}
                    >
                      <option value="alta" className="bg-[#122C4F] text-[#FBF9E4]">Alta</option>
                      <option value="media" className="bg-[#122C4F] text-[#FBF9E4]">Media</option>
                      <option value="baja" className="bg-[#122C4F] text-[#FBF9E4]">Baja</option>
                    </select>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-4 mt-2 border-t vk-divider">
              <button
                type="button"
                onClick={onAddTask}
                className="vk-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-[14px] cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                Añadir pendiente
              </button>
            </div>
          </section>

          {/* Modo enfoque Pomodoro */}
          <PomodoroCard
            timer={timer}
            onStart={onTimerStart}
            onPause={onTimerPause}
            onReset={onTimerReset}
          />

          {/* Apuntes recientes */}
          <section className="vk-card vk-card-interactive">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-[21px] font-normal text-[#FBF9E4] tracking-[-0.01em]">
                Apuntes recientes
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('apuntes')}
                className="text-[14px] italic text-[#FBF9E4]/72 hover:text-[#FBF9E4] transition-colors cursor-pointer whitespace-nowrap"
              >
                Abrir
              </button>
            </div>
            {recentNotes.length === 0 ? (
              <p className="text-[14px] italic text-[#FBF9E4]/62 py-3">
                Todavía no tienes apuntes guardados.
              </p>
            ) : (
              <ul className="divide-y vk-divider">
                {recentNotes.map((note) => (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => onOpenNote(note)}
                      className="w-full py-3 flex items-center gap-3 text-left hover:bg-[#5B88B2]/10 rounded-2xl px-2 -mx-2 transition-colors cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#5B88B2]/18 border border-[#FBF9E4]/14 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#FBF9E4]/85" strokeWidth={1.5} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] text-[#FBF9E4] truncate">{note.title}</p>
                        <p className="text-[12px] italic text-[#FBF9E4]/58 truncate">
                          {courseNameOf(note.courseId) || 'General'}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
