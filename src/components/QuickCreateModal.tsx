import React from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  Layers,
  Stethoscope,
} from 'lucide-react';
import { QuickCreateTarget } from '../types/vk';
import { Modal } from './ui/Modal';

interface QuickCreateModalProps {
  open: boolean;
  onClose: () => void;
  onPick: (target: QuickCreateTarget) => void;
}

const ITEMS: {
  id: QuickCreateTarget;
  title: string;
  desc: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'materia', title: 'Materia', desc: 'Nueva asignatura académica', icon: BookOpen },
  { id: 'cuatrimestre', title: 'Cuatrimestre', desc: 'Agrupar materias por ciclo', icon: Layers },
  { id: 'clase', title: 'Clase', desc: 'Bloque en tu horario semanal', icon: Clock },
  { id: 'examen', title: 'Examen', desc: 'Evaluación con temas y cuenta regresiva', icon: GraduationCap },
  { id: 'pendiente', title: 'Pendiente', desc: 'Tarea con prioridad y fecha', icon: CheckSquare },
  { id: 'apunte', title: 'Apunte', desc: 'Resumen o nota editorial', icon: FileText },
  { id: 'evento', title: 'Evento', desc: 'Congreso, grupo de estudio o reunión', icon: CalendarDays },
  { id: 'rotacion', title: 'Horas prácticas', desc: 'Registro clínico y horas acumuladas', icon: Stethoscope },
];

export function QuickCreateModal({ open, onClose, onPick }: QuickCreateModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Crear nuevo registro"
      subtitle="Selecciona qué deseas añadir a Vk Studio."
      maxWidth="max-w-2xl"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onClose();
                onPick(item.id);
              }}
              className="flex items-center gap-4 p-4 rounded-[24px] bg-[#5B88B2]/14 border border-[#FBF9E4]/16 hover:bg-[#5B88B2]/24 hover:border-[#FBF9E4]/28 transition-all text-left cursor-pointer"
            >
              <span className="w-11 h-11 rounded-full bg-[#FBF9E4]/12 border border-[#FBF9E4]/16 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#FBF9E4]" strokeWidth={1.5} />
              </span>
              <div className="min-w-0">
                <p className="text-[16px] text-[#FBF9E4] leading-tight">{item.title}</p>
                <p className="text-[12px] italic text-[#FBF9E4]/65 mt-0.5 truncate">{item.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
