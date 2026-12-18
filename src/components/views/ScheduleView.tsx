import React, { useMemo, useState } from 'react';
import { addDays, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { AlertCircle, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { ClassSlot, VkStore } from '../../types/vk';
import {
  detectClassConflicts,
  doesClassOccurOnDate,
  getWeekDaysMonday,
  todayISO,
} from '../../utils/dates';

interface ScheduleViewProps {
  store: VkStore;
  onNewClass: (defaultDate?: string) => void;
  onEditClass: (cls: ClassSlot) => void;
}

export function ScheduleView({ store, onNewClass, onEditClass }: ScheduleViewProps) {
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => new Date());
  const weekDays = useMemo(() => getWeekDaysMonday(weekAnchor), [weekAnchor]);
  const conflictIds = useMemo(
    () => detectClassConflicts(store.classes, weekDays.map((d) => d.iso)),
    [store.classes, weekDays],
  );

  const courseNameOf = (id: string | null) =>
    (id ? store.courses.find((c) => c.id === id)?.name : '') || '';

  const weekLabel = `${format(weekDays[0].date, "d 'de' MMM", { locale: es })} – ${format(
    weekDays[6].date,
    "d 'de' MMM yyyy",
    { locale: es },
  )}`;

  return (
    <div className="space-y-6 vk-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Horario
          </h1>
          <p className="text-[14px] italic text-[#FBF9E4]/68 mt-1">{weekLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekAnchor((w) => addDays(w, -7))}
            aria-label="Semana anterior"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4] hover:bg-[#5B88B2]/26 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => setWeekAnchor(new Date())}
            className="px-4 py-2 rounded-full text-[13px] bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4] hover:bg-[#5B88B2]/26 cursor-pointer"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => setWeekAnchor((w) => addDays(w, 7))}
            aria-label="Semana siguiente"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4] hover:bg-[#5B88B2]/26 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => onNewClass(todayISO())}
            className="vk-btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-[14px] cursor-pointer ml-1"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Nueva clase
          </button>
        </div>
      </div>

      {conflictIds.size > 0 && (
        <div
          role="alert"
          className="px-5 py-3.5 rounded-[24px] bg-[#FBF9E4]/12 border border-[#FBF9E4]/34 text-[#FBF9E4] flex items-center gap-3 text-[14px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>
            Advertencia: dos o más clases coinciden en el mismo horario esta semana. Revisa los bloques marcados.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
        {weekDays.map((day) => {
          const dayClasses = store.classes
            .filter((cl) => doesClassOccurOnDate(cl, day.iso))
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isCurrent = day.iso === todayISO();

          return (
            <section
              key={day.iso}
              className={`vk-card p-5 rounded-[28px] flex flex-col min-h-[260px] ${
                isCurrent ? 'border-[#FBF9E4]/38 bg-[#5B88B2]/24' : ''
              }`}
            >
              <div className="pb-3 mb-4 border-b vk-divider flex items-baseline justify-between">
                <span className="text-[14px] italic text-[#FBF9E4]/75">{day.short}</span>
                <span
                  className={`text-[18px] tabular-nums ${
                    isCurrent
                      ? 'px-2.5 py-0.5 rounded-full bg-[#FBF9E4] text-[#122C4F]'
                      : 'text-[#FBF9E4]'
                  }`}
                >
                  {day.dayNum}
                </span>
              </div>

              <div className="flex-1 space-y-3">
                {dayClasses.length === 0 ? (
                  <p className="text-[13px] italic text-[#FBF9E4]/45 py-2">Sin clases</p>
                ) : (
                  dayClasses.map((cl) => {
                    const hasConflict = conflictIds.has(cl.id);
                    return (
                      <button
                        key={cl.id}
                        type="button"
                        onClick={() => onEditClass(cl)}
                        className={`w-full p-3 rounded-[20px] border text-left transition-all cursor-pointer ${
                          hasConflict
                            ? 'bg-[#FBF9E4]/16 border-[#FBF9E4]/55'
                            : 'bg-[#122C4F]/55 border-[#FBF9E4]/16 hover:border-[#FBF9E4]/32'
                        }`}
                      >
                        <p className="text-[13px] italic text-[#FBF9E4]/75 tabular-nums">
                          {cl.startTime}–{cl.endTime}
                        </p>
                        <p className="text-[15px] text-[#FBF9E4] leading-snug mt-1">{cl.title}</p>
                        {courseNameOf(cl.courseId) && (
                          <p className="text-[12px] italic text-[#FBF9E4]/60 mt-1 truncate">
                            {courseNameOf(cl.courseId)}
                          </p>
                        )}
                        {cl.room && (
                          <p className="text-[12px] text-[#FBF9E4]/58 mt-0.5 truncate">{cl.room}</p>
                        )}
                        {hasConflict && (
                          <p className="text-[11px] italic text-[#FBF9E4] mt-1.5 inline-flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" strokeWidth={1.5} />
                            Conflicto de horario
                          </p>
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => onNewClass(day.iso)}
                className="mt-4 pt-3 border-t vk-divider text-[13px] italic text-[#FBF9E4]/68 hover:text-[#FBF9E4] text-left cursor-pointer"
              >
                + Añadir clase
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}
