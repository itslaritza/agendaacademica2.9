import React, { useMemo } from 'react';
import { CalendarDays, Edit2, MapPin, Plus } from 'lucide-react';
import { EventItem, VkStore } from '../../types/vk';
import { formatFullDateES } from '../../utils/dates';

interface EventsViewProps {
  store: VkStore;
  onNewEvent: () => void;
  onEditEvent: (ev: EventItem) => void;
}

export function EventsView({ store, onNewEvent, onEditEvent }: EventsViewProps) {
  const sorted = useMemo(
    () => [...store.events].sort((a, b) => a.date.localeCompare(b.date)),
    [store.events],
  );

  const courseNameOf = (id: string | null) =>
    (id ? store.courses.find((c) => c.id === id)?.name : '') || '';

  return (
    <div className="space-y-7 vk-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Eventos
          </h1>
          <p className="text-[15px] italic text-[#FBF9E4]/68 mt-1">
            Congresos médicos, conferencias, grupos de estudio y compromisos personales.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewEvent}
          className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={1.6} />
          Nuevo evento
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="vk-card text-center py-14">
          <CalendarDays className="w-8 h-8 text-[#FBF9E4]/55 mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-[18px] text-[#FBF9E4] mb-1">Sin eventos registrados</p>
          <p className="text-[14px] italic text-[#FBF9E4]/62 mb-6">
            Añade jornadas académicas, reuniones o actividades personales.
          </p>
          <button
            type="button"
            onClick={onNewEvent}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Nuevo evento
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sorted.map((ev) => (
            <article
              key={ev.id}
              className="vk-card vk-card-interactive flex flex-col justify-between gap-4"
              style={
                ev.color
                  ? { borderLeftWidth: '4px', borderLeftColor: ev.color }
                  : undefined
              }
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {ev.color && (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: ev.color }}
                      />
                    )}
                    <p className="text-[13px] italic text-[#FBF9E4]/68 truncate">
                      {formatFullDateES(ev.date)}
                      {ev.startTime ? ` · ${ev.startTime}${ev.endTime ? `–${ev.endTime}` : ''}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditEvent(ev)}
                    aria-label={`Editar ${ev.title}`}
                    className="w-8 h-8 rounded-full bg-[#5B88B2]/16 border border-[#FBF9E4]/16 flex items-center justify-center text-[#FBF9E4]/80 hover:bg-[#5B88B2]/28 shrink-0 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
                <h2 className="text-[22px] font-normal text-[#FBF9E4] leading-snug">{ev.title}</h2>
                {(courseNameOf(ev.courseId) || ev.location) && (
                  <p className="text-[13px] italic text-[#FBF9E4]/65 mt-1.5 flex flex-wrap items-center gap-x-2">
                    {courseNameOf(ev.courseId) && <span>{courseNameOf(ev.courseId)}</span>}
                    {ev.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {ev.location}
                      </span>
                    )}
                  </p>
                )}
                {ev.description && (
                  <p className="text-[15px] text-[#FBF9E4]/82 mt-3 leading-relaxed">
                    {ev.description}
                  </p>
                )}
              </div>
              {ev.notes && (
                <p className="text-[13px] italic text-[#FBF9E4]/60 pt-3 border-t vk-divider">
                  {ev.notes}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
