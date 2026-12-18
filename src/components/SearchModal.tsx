import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  Layers,
  Search,
  Stethoscope,
} from 'lucide-react';
import { NavId, VkStore } from '../types/vk';
import { Modal } from './ui/Modal';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  store: VkStore;
  onSelectResult: (section: NavId, itemId?: string) => void;
}

interface SearchHit {
  id: string;
  title: string;
  meta: string;
  section: NavId;
  itemId: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
}

export function SearchModal({ open, onClose, store, onSelectResult }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const courseName = (id: string | null) =>
      store.courses.find((c) => c.id === id)?.name || '';

    const all: SearchHit[] = [
      ...store.courses.map((c) => ({
        id: `c_${c.id}`,
        title: c.name,
        meta: ['Materia', c.code, c.professor].filter(Boolean).join(' · '),
        section: 'materias' as NavId,
        itemId: c.id,
        icon: BookOpen,
      })),
      ...store.terms.map((t) => ({
        id: `t_${t.id}`,
        title: t.name,
        meta: 'Cuatrimestre',
        section: 'cuatrimestres' as NavId,
        itemId: t.id,
        icon: Layers,
      })),
      ...store.tasks.map((t) => ({
        id: `tk_${t.id}`,
        title: t.title,
        meta: ['Pendiente', courseName(t.courseId), t.dueDate].filter(Boolean).join(' · '),
        section: 'pendientes' as NavId,
        itemId: t.id,
        icon: CheckSquare,
      })),
      ...store.exams.map((e) => ({
        id: `ex_${e.id}`,
        title: e.title,
        meta: ['Examen', courseName(e.courseId), e.date].filter(Boolean).join(' · '),
        section: 'examenes' as NavId,
        itemId: e.id,
        icon: GraduationCap,
      })),
      ...store.classes.map((cl) => ({
        id: `cl_${cl.id}`,
        title: cl.title,
        meta: ['Clase', courseName(cl.courseId), cl.room].filter(Boolean).join(' · '),
        section: 'horario' as NavId,
        itemId: cl.id,
        icon: Clock,
      })),
      ...store.notes.map((n) => ({
        id: `nt_${n.id}`,
        title: n.title,
        meta: ['Apunte', courseName(n.courseId), n.content.slice(0, 48)].filter(Boolean).join(' · '),
        section: 'apuntes' as NavId,
        itemId: n.id,
        icon: FileText,
      })),
      ...store.events.map((ev) => ({
        id: `ev_${ev.id}`,
        title: ev.title,
        meta: ['Evento', ev.date, ev.location].filter(Boolean).join(' · '),
        section: 'eventos' as NavId,
        itemId: ev.id,
        icon: CalendarDays,
      })),
      ...store.rotations.map((r) => ({
        id: `rt_${r.id}`,
        title: r.name,
        meta: ['Horas prácticas', r.hospital, r.service].filter(Boolean).join(' · '),
        section: 'rotaciones' as NavId,
        itemId: r.id,
        icon: Stethoscope,
      })),
    ];

    if (!q) return all.slice(0, 10);
    return all
      .filter((h) => `${h.title} ${h.meta}`.toLowerCase().includes(q))
      .slice(0, 20);
  }, [query, store]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Buscar en Vk Studio"
      subtitle="Encuentra materias, cuatrimestres, clases, exámenes, pendientes, apuntes, eventos y horas prácticas."
      maxWidth="max-w-xl"
    >
      <div className="relative mb-5">
        <Search className="w-4 h-4 text-[#FBF9E4]/55 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Escribe una materia, tema, hospital o tarea..."
          className="vk-input vk-input-pill w-full pl-11 pr-4 py-3 text-[15px]"
        />
      </div>

      {hits.length === 0 ? (
        <p className="text-[14px] italic text-[#FBF9E4]/65 text-center py-8">
          No se encontraron coincidencias para «{query}».
        </p>
      ) : (
        <ul className="divide-y vk-divider max-h-[340px] overflow-y-auto">
          {hits.map((hit) => {
            const Icon = hit.icon;
            return (
              <li key={hit.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectResult(hit.section, hit.itemId);
                    onClose();
                  }}
                  className="w-full py-3 px-2 flex items-center gap-3.5 text-left hover:bg-[#5B88B2]/16 rounded-2xl transition-colors cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-[#5B88B2]/20 border border-[#FBF9E4]/14 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#FBF9E4]/85" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] text-[#FBF9E4] truncate">{hit.title}</p>
                    <p className="text-[12px] italic text-[#FBF9E4]/60 truncate">{hit.meta}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
