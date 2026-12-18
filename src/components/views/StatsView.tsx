import React from 'react';
import { BarChart3 } from 'lucide-react';
import { VkStore } from '../../types/vk';
import { calculateWeightedAverage } from '../../utils/dates';

interface StatsViewProps {
  store: VkStore;
}

export function StatsView({ store }: StatsViewProps) {
  const hasData =
    store.courses.length > 0 ||
    store.tasks.length > 0 ||
    store.rotations.length > 0 ||
    store.grades.length > 0 ||
    store.exams.length > 0;

  const avg = calculateWeightedAverage(store.grades, store.exams);
  const completedTasks = store.tasks.filter((t) => t.status === 'completado').length;
  const pendingTasks = store.tasks.length - completedTasks;
  const overallPct =
    store.tasks.length > 0 ? Math.round((completedTasks / store.tasks.length) * 100) : 0;
  const totalRotationHours =
    Math.round(store.rotations.reduce((s, r) => s + (Number(r.hours) || 0), 0) * 10) / 10;

  return (
    <div className="space-y-7 vk-fade-in">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
          Estadísticas
        </h1>
        <p className="text-[15px] italic text-[#FBF9E4]/68 mt-1">
          Indicadores calculados exclusivamente a partir de tus registros almacenados.
        </p>
      </div>

      {!hasData ? (
        <div className="vk-card text-center py-14">
          <BarChart3 className="w-8 h-8 text-[#FBF9E4]/55 mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-[18px] text-[#FBF9E4] mb-1">Todavía no hay datos suficientes</p>
          <p className="text-[14px] italic text-[#FBF9E4]/62">
            Registra materias, tareas, horas prácticas o calificaciones para ver tu progreso.
          </p>
        </div>
      ) : (
        <>
          {/* Indicadores principales */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="vk-card">
              <p className="text-[13px] italic text-[#FBF9E4]/68 mb-2">Media académica ponderada</p>
              <p className="text-[40px] font-normal text-[#FBF9E4] leading-none tabular-nums">
                {avg.average !== null ? avg.average.toFixed(1) : '—'}
              </p>
              <p className="text-[12px] italic text-[#FBF9E4]/58 mt-2 tabular-nums">
                {avg.count > 0 ? `Sobre 100 pts · ${avg.count} evaluaciones` : 'Sin calificaciones'}
              </p>
            </div>

            <div className="vk-card">
              <p className="text-[13px] italic text-[#FBF9E4]/68 mb-2">Horas prácticas</p>
              <p className="text-[40px] font-normal text-[#FBF9E4] leading-none tabular-nums">
                {totalRotationHours}
              </p>
              <p className="text-[12px] italic text-[#FBF9E4]/58 mt-2 tabular-nums">
                {store.rotations.length} {store.rotations.length === 1 ? 'turno registrado' : 'turnos registrados'}
              </p>
            </div>

            <div className="vk-card">
              <p className="text-[13px] italic text-[#FBF9E4]/68 mb-2">Tareas completadas</p>
              <p className="text-[40px] font-normal text-[#FBF9E4] leading-none tabular-nums">
                {completedTasks}
              </p>
              <p className="text-[12px] italic text-[#FBF9E4]/58 mt-2 tabular-nums">
                {pendingTasks} {pendingTasks === 1 ? 'pendiente' : 'pendientes'}
              </p>
            </div>

            <div className="vk-card">
              <p className="text-[13px] italic text-[#FBF9E4]/68 mb-2">Cumplimiento general</p>
              <p className="text-[40px] font-normal text-[#FBF9E4] leading-none tabular-nums">
                {overallPct}%
              </p>
              <div className="h-[5px] w-full rounded-full bg-[#5B88B2]/25 overflow-hidden mt-3">
                <div
                  className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Progreso por materia */}
          <section className="vk-card">
            <h2 className="text-[22px] font-normal text-[#FBF9E4] mb-5">
              Progreso de tareas y promedio por materia
            </h2>
            {store.courses.length === 0 ? (
              <p className="text-[14px] italic text-[#FBF9E4]/62">Sin materias registradas.</p>
            ) : (
              <div className="divide-y vk-divider">
                {store.courses.map((course) => {
                  const cTasks = store.tasks.filter((t) => t.courseId === course.id);
                  const cDone = cTasks.filter((t) => t.status === 'completado').length;
                  const cPct = cTasks.length > 0 ? Math.round((cDone / cTasks.length) * 100) : 0;
                  const cAvg = calculateWeightedAverage(
                    store.grades.filter((g) => g.courseId === course.id),
                    store.exams.filter((e) => e.courseId === course.id),
                  );
                  return (
                    <div key={course.id} className="py-4 space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="text-[17px] text-[#FBF9E4]">{course.name}</span>
                          {course.code && (
                            <span className="text-[12px] italic text-[#FBF9E4]/58 ml-2">
                              {course.code}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-[13px] italic text-[#FBF9E4]/75 tabular-nums">
                          <span>
                            {cTasks.length > 0
                              ? `${cDone}/${cTasks.length} tareas (${cPct}%)`
                              : 'Sin tareas'}
                          </span>
                          <span className="not-italic text-[#FBF9E4]">
                            {cAvg.average !== null ? `${cAvg.average.toFixed(1)}/100` : '—'}
                          </span>
                        </div>
                      </div>
                      <div className="h-[5px] w-full rounded-full bg-[#5B88B2]/22 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
                          style={{ width: `${cPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
