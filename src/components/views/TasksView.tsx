import React, { useMemo, useState } from 'react';
import { Check, CheckSquare, Flag, Plus } from 'lucide-react';
import { Task, TaskPriority, TaskStatus, VkStore } from '../../types/vk';
import { formatShortDateES } from '../../utils/dates';

interface TasksViewProps {
  store: VkStore;
  onNewTask: () => void;
  onEditTask: (task: Task) => void;
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onUpdatePriority: (taskId: string, priority: TaskPriority) => void;
}

const STATUS_COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'por_hacer', label: 'Por hacer' },
  { id: 'en_progreso', label: 'En progreso' },
  { id: 'completado', label: 'Completado' },
];

const PRIORITY_RANK: Record<TaskPriority, number> = {
  alta: 0,
  media: 1,
  baja: 2,
};

function priorityPillClass(p: TaskPriority): string {
  if (p === 'alta') return 'bg-[#FBF9E4] text-[#122C4F] border-[#FBF9E4]';
  if (p === 'media') return 'bg-[#5B88B2]/34 text-[#FBF9E4] border-[#FBF9E4]/38';
  return 'bg-[#122C4F]/50 text-[#FBF9E4]/82 border-[#5B88B2]/65';
}

export function TasksView({
  store,
  onNewTask,
  onEditTask,
  onUpdateStatus,
  onUpdatePriority,
}: TasksViewProps) {
  const [mode, setMode] = useState<'lista' | 'kanban'>('lista');
  const [courseFilter, setCourseFilter] = useState('');
  const [prioFilter, setPrioFilter] = useState<'' | TaskPriority>('');
  const [sortBy, setSortBy] = useState<'fecha' | 'prioridad'>('fecha');

  const filtered = useMemo(() => {
    return store.tasks
      .filter((t) => {
        if (courseFilter && t.courseId !== courseFilter) return false;
        if (prioFilter && t.priority !== prioFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'completado' && b.status !== 'completado') return 1;
        if (a.status !== 'completado' && b.status === 'completado') return -1;
        if (sortBy === 'prioridad') {
          const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
          if (diff !== 0) return diff;
        }
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [store.tasks, courseFilter, prioFilter, sortBy]);

  const courseNameOf = (id: string | null) =>
    (id ? store.courses.find((c) => c.id === id)?.name : '') || 'General';

  const completedTotal = store.tasks.filter((t) => t.status === 'completado').length;
  const pct = store.tasks.length > 0 ? Math.round((completedTotal / store.tasks.length) * 100) : 0;

  return (
    <div className="space-y-6 vk-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Pendientes
          </h1>
          <p className="text-[14px] italic text-[#FBF9E4]/68 mt-1 tabular-nums">
            {completedTotal} de {store.tasks.length} completados ({pct}%)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filtrar por materia"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="vk-input vk-input-pill px-4 py-2 text-[13px] cursor-pointer"
          >
            <option value="">Todas las materias</option>
            {store.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por prioridad"
            value={prioFilter}
            onChange={(e) => setPrioFilter(e.target.value as '' | TaskPriority)}
            className="vk-input vk-input-pill px-4 py-2 text-[13px] cursor-pointer"
          >
            <option value="">Todas las prioridades</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>

          <select
            aria-label="Ordenar tareas"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'fecha' | 'prioridad')}
            className="vk-input vk-input-pill px-4 py-2 text-[13px] cursor-pointer"
          >
            <option value="fecha">Ordenar: Fecha</option>
            <option value="prioridad">Ordenar: Prioridad</option>
          </select>

          <div className="flex items-center p-1 rounded-full bg-[#5B88B2]/16 border border-[#FBF9E4]/16">
            <button
              type="button"
              onClick={() => setMode('lista')}
              className={`px-3.5 py-1 rounded-full text-[13px] cursor-pointer transition-all ${
                mode === 'lista' ? 'bg-[#FBF9E4] text-[#122C4F]' : 'text-[#FBF9E4]/78'
              }`}
            >
              Lista
            </button>
            <button
              type="button"
              onClick={() => setMode('kanban')}
              className={`px-3.5 py-1 rounded-full text-[13px] cursor-pointer transition-all ${
                mode === 'kanban' ? 'bg-[#FBF9E4] text-[#122C4F]' : 'text-[#FBF9E4]/78'
              }`}
            >
              Kanban
            </button>
          </div>

          <button
            type="button"
            onClick={onNewTask}
            className="vk-btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Nuevo pendiente
          </button>
        </div>
      </div>

      {/* Progreso global */}
      <div className="h-[5px] w-full rounded-full bg-[#5B88B2]/25 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="vk-card text-center py-14">
          <CheckSquare className="w-8 h-8 text-[#FBF9E4]/55 mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-[18px] text-[#FBF9E4] mb-1">Estás al día con tus tareas</p>
          <p className="text-[14px] italic text-[#FBF9E4]/62 mb-6">
            No hay pendientes que coincidan con el filtro actual.
          </p>
          <button
            type="button"
            onClick={onNewTask}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Añadir pendiente
          </button>
        </div>
      ) : mode === 'lista' ? (
        <section className="vk-card">
          <ul className="divide-y vk-divider">
            {filtered.map((task) => {
              const done = task.status === 'completado';
              return (
                <li
                  key={task.id}
                  className={`py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 ${
                    done ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(task.id, done ? 'por_hacer' : 'completado')}
                      aria-label={done ? `Reactivar ${task.title}` : `Completar ${task.title}`}
                      className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        done
                          ? 'bg-[#FBF9E4] border-[#FBF9E4] text-[#122C4F]'
                          : 'border-[#FBF9E4]/45 hover:border-[#FBF9E4]'
                      }`}
                    >
                      {done && <Check className="w-3 h-3" strokeWidth={2} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className={`text-[16px] ${done ? 'line-through text-[#FBF9E4]/65' : 'text-[#FBF9E4]'}`}>
                        {task.title}
                      </p>
                      <p className="text-[13px] italic text-[#FBF9E4]/62 mt-0.5 tabular-nums">
                        {courseNameOf(task.courseId)} · {formatShortDateES(task.dueDate)}
                        {task.dueTime ? ` · ${task.dueTime}` : ''}
                      </p>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pl-8 sm:pl-0 shrink-0">
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <Flag
                        className={`w-3.5 h-3.5 shrink-0 ${
                          task.priority === 'alta'
                            ? 'text-[#FBF9E4]'
                            : task.priority === 'media'
                              ? 'text-[#FBF9E4]/72'
                              : 'text-[#5B88B2]'
                        }`}
                        strokeWidth={1.6}
                      />
                      <select
                        aria-label={`Asignar prioridad a ${task.title}`}
                        value={task.priority}
                        onChange={(e) => onUpdatePriority(task.id, e.target.value as TaskPriority)}
                        className={`rounded-full px-3 py-1 text-[12px] border cursor-pointer outline-none transition-colors ${priorityPillClass(task.priority)}`}
                      >
                        <option value="alta" className="bg-[#122C4F] text-[#FBF9E4]">Alta</option>
                        <option value="media" className="bg-[#122C4F] text-[#FBF9E4]">Media</option>
                        <option value="baja" className="bg-[#122C4F] text-[#FBF9E4]">Baja</option>
                      </select>
                    </label>
                    <select
                      aria-label={`Cambiar estado de ${task.title}`}
                      value={task.status}
                      onChange={(e) => onUpdateStatus(task.id, e.target.value as TaskStatus)}
                      className="vk-input vk-input-pill px-3 py-1 text-[12px] cursor-pointer"
                    >
                      <option value="por_hacer">Por hacer</option>
                      <option value="en_progreso">En progreso</option>
                      <option value="completado">Completado</option>
                    </select>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.id);
            return (
              <section key={col.id} className="vk-card p-5 rounded-[30px]">
                <div className="flex items-center justify-between pb-4 mb-4 border-b vk-divider">
                  <h2 className="text-[20px] font-normal text-[#FBF9E4]">{col.label}</h2>
                  <span className="vk-tag px-2.5 py-0.5 text-[12px] tabular-nums">
                    {colTasks.length}
                  </span>
                </div>
                {colTasks.length === 0 ? (
                  <p className="text-[13px] italic text-[#FBF9E4]/50 py-6 text-center">
                    Sin tareas en esta columna.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {colTasks.map((task) => {
                      const done = task.status === 'completado';
                      return (
                        <article
                          key={task.id}
                          className={`p-4 rounded-[22px] bg-[#122C4F]/55 border border-[#FBF9E4]/16 space-y-3 ${
                            done ? 'opacity-65' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            className="w-full text-left cursor-pointer"
                          >
                            <p className={`text-[15px] leading-snug ${done ? 'line-through text-[#FBF9E4]/65' : 'text-[#FBF9E4]'}`}>
                              {task.title}
                            </p>
                            <p className="text-[12px] italic text-[#FBF9E4]/60 mt-1 tabular-nums">
                              {courseNameOf(task.courseId)} · {formatShortDateES(task.dueDate)}
                            </p>
                          </button>
                          <div className="flex items-center justify-between gap-2 pt-2 border-t vk-divider">
                            <select
                              aria-label={`Asignar prioridad a ${task.title}`}
                              value={task.priority}
                              onChange={(e) => onUpdatePriority(task.id, e.target.value as TaskPriority)}
                              className={`rounded-full px-2.5 py-1 text-[11px] border cursor-pointer outline-none ${priorityPillClass(task.priority)}`}
                            >
                              <option value="alta" className="bg-[#122C4F] text-[#FBF9E4]">Alta</option>
                              <option value="media" className="bg-[#122C4F] text-[#FBF9E4]">Media</option>
                              <option value="baja" className="bg-[#122C4F] text-[#FBF9E4]">Baja</option>
                            </select>
                            <select
                              aria-label={`Mover ${task.title}`}
                              value={task.status}
                              onChange={(e) => onUpdateStatus(task.id, e.target.value as TaskStatus)}
                              className="vk-input vk-input-pill px-2.5 py-1 text-[11px] cursor-pointer"
                            >
                              <option value="por_hacer">Por hacer</option>
                              <option value="en_progreso">En progreso</option>
                              <option value="completado">Completado</option>
                            </select>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
