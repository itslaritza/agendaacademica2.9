import React, { useMemo } from 'react';
import { Edit2, Plus, ShieldAlert, Stethoscope } from 'lucide-react';
import { Rotation, VkStore } from '../../types/vk';
import { formatFullDateES } from '../../utils/dates';

interface RotationsViewProps {
  store: VkStore;
  onNewRotation: () => void;
  onEditRotation: (rot: Rotation) => void;
}

export function RotationsView({ store, onNewRotation, onEditRotation }: RotationsViewProps) {
  const sorted = useMemo(
    () => [...store.rotations].sort((a, b) => b.date.localeCompare(a.date)),
    [store.rotations],
  );

  const totalHours = Math.round(
    store.rotations.reduce((sum, r) => sum + (Number(r.hours) || 0), 0) * 10,
  ) / 10;

  const courseNameOf = (id: string | null) =>
    (id ? store.courses.find((c) => c.id === id)?.name : '') || 'General';

  return (
    <div className="space-y-6 vk-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Horas prácticas
          </h1>
          <p className="text-[15px] italic text-[#FBF9E4]/68 mt-1">
            Registro de horas prácticas clínicas, guardias y preinternado.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-5 py-2 rounded-full bg-[#5B88B2]/18 border border-[#FBF9E4]/20 text-[14px] tabular-nums">
            <span className="italic text-[#FBF9E4]/70">Total acumulado: </span>
            <span className="text-[#FBF9E4]">{totalHours} h</span>
          </div>
          <button
            type="button"
            onClick={onNewRotation}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Registrar horas prácticas
          </button>
        </div>
      </div>

      {/* Advertencia de privacidad clínica */}
      <div className="px-5 py-3.5 rounded-[24px] bg-[#5B88B2]/14 border border-[#FBF9E4]/20 flex items-start gap-3 text-[13px] italic text-[#FBF9E4]/82">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#FBF9E4]" strokeWidth={1.5} />
        <p>
          Recordatorio de confidencialidad: no registres nombres, iniciales, cédulas, números de expediente ni ningún otro dato identificativo de pacientes.
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="vk-card text-center py-14">
          <Stethoscope className="w-8 h-8 text-[#FBF9E4]/55 mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-[18px] text-[#FBF9E4] mb-1">Sin horas prácticas registradas</p>
          <p className="text-[14px] italic text-[#FBF9E4]/62 mb-6">
            Registra tus turnos clínicos para contabilizar horas y aprendizajes.
          </p>
          <button
            type="button"
            onClick={onNewRotation}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Registrar horas prácticas
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {sorted.map((r) => (
            <article key={r.id} className="vk-card space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b vk-divider">
                <div>
                  <p className="text-[13px] italic text-[#FBF9E4]/65">
                    {formatFullDateES(r.date)} · {r.entryTime}–{r.exitTime} · {courseNameOf(r.courseId)}
                  </p>
                  <h2 className="text-[22px] font-normal text-[#FBF9E4] mt-1">{r.name}</h2>
                  <p className="text-[14px] text-[#FBF9E4]/76 mt-0.5">
                    {[r.hospital, r.service, r.supervisor].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="vk-tag px-3.5 py-1 text-[13px] tabular-nums">{r.hours} h</span>
                  <button
                    type="button"
                    onClick={() => onEditRotation(r)}
                    aria-label={`Editar ${r.name}`}
                    className="w-9 h-9 rounded-full bg-[#5B88B2]/16 border border-[#FBF9E4]/16 flex items-center justify-center text-[#FBF9E4]/80 hover:bg-[#5B88B2]/28 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[14px]">
                {r.observedProcedures && (
                  <div className="p-4 rounded-[22px] bg-[#122C4F]/45 border border-[#FBF9E4]/12">
                    <p className="text-[12px] italic text-[#FBF9E4]/60 mb-1">Procedimientos observados</p>
                    <p className="text-[#FBF9E4]/88 leading-relaxed">{r.observedProcedures}</p>
                  </div>
                )}
                {r.performedProcedures && (
                  <div className="p-4 rounded-[22px] bg-[#122C4F]/45 border border-[#FBF9E4]/12">
                    <p className="text-[12px] italic text-[#FBF9E4]/60 mb-1">Procedimientos realizados</p>
                    <p className="text-[#FBF9E4]/88 leading-relaxed">{r.performedProcedures}</p>
                  </div>
                )}
                {r.caseDiscussions && (
                  <div className="p-4 rounded-[22px] bg-[#122C4F]/45 border border-[#FBF9E4]/12">
                    <p className="text-[12px] italic text-[#FBF9E4]/60 mb-1">Discusiones de casos</p>
                    <p className="text-[#FBF9E4]/88 leading-relaxed">{r.caseDiscussions}</p>
                  </div>
                )}
                {r.learnings && (
                  <div className="p-4 rounded-[22px] bg-[#122C4F]/45 border border-[#FBF9E4]/12">
                    <p className="text-[12px] italic text-[#FBF9E4]/60 mb-1">Aprendizajes adquiridos</p>
                    <p className="text-[#FBF9E4]/88 leading-relaxed">{r.learnings}</p>
                  </div>
                )}
              </div>

              {r.notes && (
                <p className="text-[13px] italic text-[#FBF9E4]/60 pt-2 border-t vk-divider">
                  {r.notes}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
