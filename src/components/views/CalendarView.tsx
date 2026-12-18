import React, { useMemo, useState } from 'react';
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { AgendaEntry, VkStore } from '../../types/vk';
import { buildAgendaForDate } from '../../utils/agenda';
import { formatFullDateES, getWeekDaysMonday, todayISO } from '../../utils/dates';

interface CalendarViewProps {
  store: VkStore;
  onOpenAgendaEntry: (entry: AgendaEntry) => void;
  onAddActivityOnDate: (dateISO: string) => void;
}

type CalMode = 'mensual' | 'semanal' | 'diaria';
const HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function CalendarView({
  store,
  onOpenAgendaEntry,
  onAddActivityOnDate,
}: CalendarViewProps) {
  const [mode, setMode] = useState<CalMode>('mensual');
  const [anchor, setAnchor] = useState<Date>(() => new Date());
  const [selectedISO, setSelectedISO] = useState<string>(() => todayISO());
  const [courseFilter, setCourseFilter] = useState<string>('');

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(anchor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(anchor), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [anchor]);

  const weekDays = useMemo(() => getWeekDaysMonday(anchor), [anchor]);

  const selectedEntries = useMemo(
    () =>
      buildAgendaForDate(store, selectedISO, {
        includeCompletedTasks: true,
        courseId: courseFilter || null,
      }),
    [store, selectedISO, courseFilter],
  );

  const rawTitle =
    mode === 'mensual'
      ? format(anchor, "MMMM 'de' yyyy", { locale: es })
      : mode === 'semanal'
        ? `Semana del ${format(weekDays[0].date, "d 'de' MMMM", { locale: es })}`
        : formatFullDateES(selectedISO);
  const title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);

  const shift = (dir: -1 | 1) => {
    if (mode === 'mensual') {
      setAnchor((a) => (dir === 1 ? addMonths(a, 1) : subMonths(a, 1)));
    } else if (mode === 'semanal') {
      const next = addDays(anchor, dir * 7);
      setAnchor(next);
      setSelectedISO(format(next, 'yyyy-MM-dd'));
    } else {
      const next = addDays(new Date(`${selectedISO}T12:00:00`), dir);
      setAnchor(next);
      setSelectedISO(format(next, 'yyyy-MM-dd'));
    }
  };

  return (
    <div className="space-y-6 vk-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            {title}
          </h1>
          <p className="text-[14px] italic text-[#FBF9E4]/65 mt-1">
            Sincronizado con clases, exámenes, pendientes, eventos y horas prácticas.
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

          <div className="flex items-center p-1 rounded-full bg-[#5B88B2]/16 border border-[#FBF9E4]/16">
            {(['mensual', 'semanal', 'diaria'] as CalMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3.5 py-1 rounded-full text-[13px] capitalize cursor-pointer transition-all ${
                  mode === m ? 'bg-[#FBF9E4] text-[#122C4F]' : 'text-[#FBF9E4]/78'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shift(-1)}
              aria-label="Anterior"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4] hover:bg-[#5B88B2]/26 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setAnchor(now);
                setSelectedISO(todayISO());
              }}
              className="px-3.5 py-2 rounded-full text-[13px] bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4] hover:bg-[#5B88B2]/26 cursor-pointer"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={() => shift(1)}
              aria-label="Siguiente"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4] hover:bg-[#5B88B2]/26 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {mode === 'mensual' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 vk-card p-4 sm:p-6">
            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3">
              {HEADERS.map((h) => (
                <div key={h} className="text-center text-[12px] italic text-[#FBF9E4]/60 py-1">
                  {h}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {monthDays.map((day) => {
                const iso = format(day, 'yyyy-MM-dd');
                const inMonth = isSameMonth(day, anchor);
                const selected = iso === selectedISO;
                const today = isToday(day);
                const items = buildAgendaForDate(store, iso, {
                  includeCompletedTasks: true,
                  courseId: courseFilter || null,
                });
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedISO(iso)}
                    className={`min-h-[62px] sm:min-h-[88px] p-1.5 sm:p-2 rounded-[18px] sm:rounded-[22px] border text-left flex flex-col transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#FBF9E4] text-[#122C4F] border-[#FBF9E4]'
                        : today
                          ? 'bg-[#5B88B2]/28 text-[#FBF9E4] border-[#FBF9E4]/38'
                          : inMonth
                            ? 'bg-[#122C4F]/40 text-[#FBF9E4] border-[#FBF9E4]/10 hover:bg-[#5B88B2]/18'
                            : 'bg-transparent text-[#FBF9E4]/32 border-transparent'
                    }`}
                  >
                    <span className="text-[13px] sm:text-[14px] tabular-nums">{format(day, 'd')}</span>
                    {/* Indicadores compactos en móvil */}
                    <div className="flex sm:hidden flex-wrap gap-1 mt-auto">
                      {items.slice(0, 3).map((it) => (
                        <span
                          key={it.id}
                          className={`w-1.5 h-1.5 rounded-full ${
                            !it.color ? (selected ? 'bg-[#122C4F]/75' : 'bg-[#FBF9E4]/75') : ''
                          }`}
                          style={it.color ? { backgroundColor: it.color } : undefined}
                        />
                      ))}
                    </div>
                    {/* Etiquetas ovaladas en desktop */}
                    <div className="hidden sm:flex flex-col gap-1 mt-1.5 w-full overflow-hidden">
                      {items.slice(0, 2).map((it) => (
                        <span
                          key={it.id}
                          className={`text-[10px] px-2 py-0.5 rounded-full truncate flex items-center gap-1 ${
                            selected
                              ? 'bg-[#122C4F]/12 text-[#122C4F]'
                              : it.color
                                ? 'text-[#FBF9E4] border'
                                : 'bg-[#5B88B2]/26 text-[#FBF9E4]'
                          }`}
                          style={
                            it.color
                              ? selected
                                ? { borderLeft: `3px solid ${it.color}` }
                                : { backgroundColor: `${it.color}30`, borderColor: `${it.color}88` }
                              : undefined
                          }
                        >
                          {it.color && (
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: it.color }}
                            />
                          )}
                          <span className="truncate">{it.title}</span>
                        </span>
                      ))}
                      {items.length > 2 && (
                        <span className={`text-[10px] italic pl-1 ${selected ? 'text-[#122C4F]/70' : 'text-[#FBF9E4]/55'}`}>
                          +{items.length - 2} más
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="xl:col-span-4 vk-card">
            <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b vk-divider">
              <div>
                <p className="text-[12px] italic text-[#FBF9E4]/62">Día seleccionado</p>
                <h2 className="text-[20px] font-normal text-[#FBF9E4] leading-snug mt-0.5">
                  {formatFullDateES(selectedISO)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onAddActivityOnDate(selectedISO)}
                className="vk-btn-primary inline-flex items-center gap-1 px-3.5 py-1.5 text-[13px] shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                Añadir
              </button>
            </div>
            {selectedEntries.length === 0 ? (
              <p className="text-[14px] italic text-[#FBF9E4]/62 py-6 text-center">
                Sin actividades para esta fecha.
              </p>
            ) : (
              <ul className="divide-y vk-divider">
                {selectedEntries.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => onOpenAgendaEntry(e)}
                      className="w-full py-3 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 -mx-2 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {e.color && (
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: e.color }}
                            />
                          )}
                          <p className="text-[15px] text-[#FBF9E4] truncate">{e.title}</p>
                        </div>
                        <span className="vk-tag px-2.5 py-0.5 text-[11px] shrink-0">{e.category}</span>
                      </div>
                      <p className="text-[12px] italic text-[#FBF9E4]/60 mt-0.5 tabular-nums">
                        {[e.startTime, e.courseName, e.location].filter(Boolean).join(' · ')}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}

      {mode === 'semanal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const items = buildAgendaForDate(store, day.iso, {
              includeCompletedTasks: true,
              courseId: courseFilter || null,
            });
            const isSel = day.iso === selectedISO;
            return (
              <div
                key={day.iso}
                className={`vk-card p-4 rounded-[26px] flex flex-col min-h-[220px] ${
                  isSel ? 'border-[#FBF9E4]/40 bg-[#5B88B2]/24' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedISO(day.iso)}
                  className="text-left pb-3 mb-3 border-b vk-divider cursor-pointer flex items-baseline justify-between"
                >
                  <span className="text-[13px] italic text-[#FBF9E4]/70">{day.short}</span>
                  <span className="text-[20px] text-[#FBF9E4] tabular-nums">{day.dayNum}</span>
                </button>
                <div className="flex-1 space-y-2">
                  {items.length === 0 ? (
                    <p className="text-[12px] italic text-[#FBF9E4]/45">Libre</p>
                  ) : (
                    items.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => onOpenAgendaEntry(e)}
                        className="w-full p-2.5 rounded-[18px] bg-[#122C4F]/55 border border-[#FBF9E4]/14 text-left hover:border-[#FBF9E4]/32 cursor-pointer"
                        style={
                          e.color
                            ? { borderLeftWidth: '3px', borderLeftColor: e.color, backgroundColor: `${e.color}1C` }
                            : undefined
                        }
                      >
                        <p className="text-[12px] text-[#FBF9E4] leading-snug">{e.title}</p>
                        <p className="text-[11px] italic text-[#FBF9E4]/58 tabular-nums mt-0.5">
                          {e.startTime} · {e.category}
                        </p>
                      </button>
                    ))
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onAddActivityOnDate(day.iso)}
                  className="mt-3 text-[12px] italic text-[#FBF9E4]/65 hover:text-[#FBF9E4] text-left cursor-pointer"
                >
                  + Añadir
                </button>
              </div>
            );
          })}
        </div>
      )}

      {mode === 'diaria' && (
        <section className="vk-card max-w-3xl">
          <div className="flex items-center justify-between gap-4 pb-5 mb-4 border-b vk-divider">
            <div>
              <h2 className="text-[22px] font-normal text-[#FBF9E4]">
                {formatFullDateES(selectedISO)}
              </h2>
              <p className="text-[13px] italic text-[#FBF9E4]/62 tabular-nums">
                {selectedEntries.length} {selectedEntries.length === 1 ? 'actividad' : 'actividades'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAddActivityOnDate(selectedISO)}
              className="vk-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-[14px] cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.6} />
              Añadir actividad
            </button>
          </div>
          {selectedEntries.length === 0 ? (
            <p className="text-[15px] italic text-[#FBF9E4]/62 py-10 text-center">
              No hay actividades para este día.
            </p>
          ) : (
            <ul className="divide-y vk-divider">
              {selectedEntries.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => onOpenAgendaEntry(e)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left hover:bg-[#5B88B2]/12 rounded-2xl px-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="text-[14px] text-[#FBF9E4]/85 tabular-nums w-16 shrink-0">
                        {e.startTime}
                      </span>
                      {e.color && (
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: e.color }}
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-[16px] text-[#FBF9E4] truncate">{e.title}</p>
                        <p className="text-[13px] italic text-[#FBF9E4]/62 truncate">
                          {[e.courseName, e.location].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>
                    <span className="vk-tag px-3 py-1 text-[12px] shrink-0">{e.category}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
