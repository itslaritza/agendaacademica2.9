import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  CalendarDays,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  Home,
  Layers,
  Settings,
  Stethoscope,
  X,
} from 'lucide-react';
import { NavId } from '../types/vk';

interface SidebarProps {
  active: NavId;
  onSelect: (id: NavId) => void;
  visible: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  initials: string;
}

const MAIN_NAV: { id: NavId; label: string; icon: React.FC<{ className?: string; strokeWidth?: number }> }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'materias', label: 'Mis materias', icon: BookOpen },
  { id: 'cuatrimestres', label: 'Cuatrimestres', icon: Layers },
  { id: 'calendario', label: 'Calendario', icon: Calendar },
  { id: 'horario', label: 'Horario', icon: Clock },
  { id: 'examenes', label: 'Exámenes', icon: GraduationCap },
  { id: 'pendientes', label: 'Pendientes', icon: CheckSquare },
  { id: 'apuntes', label: 'Apuntes', icon: FileText },
  { id: 'eventos', label: 'Eventos', icon: CalendarDays },
  { id: 'rotaciones', label: 'Horas prácticas', icon: Stethoscope },
  { id: 'estadisticas', label: 'Estadísticas', icon: BarChart3 },
];

export function Sidebar({
  active,
  onSelect,
  visible,
  mobileOpen,
  onCloseMobile,
  initials,
}: SidebarProps) {
  const renderIconButton = (
    id: NavId,
    label: string,
    Icon: React.FC<{ className?: string; strokeWidth?: number }>,
  ) => {
    const isActive = active === id;
    return (
      <div key={id} className="relative group flex justify-center">
        <button
          type="button"
          onClick={() => {
            onSelect(id);
            onCloseMobile();
          }}
          aria-label={label}
          aria-current={isActive ? 'page' : undefined}
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 ${
            isActive
              ? 'bg-[#FBF9E4] text-[#122C4F] shadow-[0_6px_16px_rgba(0,0,0,0.22)]'
              : 'text-[#FBF9E4]/72 hover:text-[#FBF9E4] hover:bg-[#5B88B2]/24'
          }`}
        >
          <Icon className="w-[20px] h-[20px]" strokeWidth={1.5} />
        </button>
        {/* Tooltip editorial al pasar el cursor */}
        <span
          role="tooltip"
          className="hidden lg:block pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute left-[62px] top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-[#122C4F]/96 border border-[#FBF9E4]/22 text-[#FBF9E4] text-[13px] whitespace-nowrap shadow-[0_10px_24px_rgba(0,0,0,0.32)] z-50"
        >
          {label}
        </span>
      </div>
    );
  };

  return (
    <>
      {/* Menú lateral flotante de escritorio (cápsula de iconos) */}
      {visible && (
        <aside
          aria-label="Navegación principal"
          className="hidden lg:flex flex-col items-center justify-between vk-sidebar w-[72px] fixed left-[22px] top-[22px] bottom-[22px] py-4 z-40 no-print"
        >
          <button
            type="button"
            onClick={() => onSelect('inicio')}
            aria-label="Vk Studio Inicio"
            className="text-[24px] italic font-normal text-[#FBF9E4] tracking-[-0.02em] leading-none hover:opacity-85 transition-opacity cursor-pointer mt-1 mb-2 shrink-0"
          >
            Vk
          </button>

          <nav className="flex flex-col items-center gap-1 overflow-y-auto overflow-x-visible py-1 flex-1 justify-center">
            {MAIN_NAV.map((item) => renderIconButton(item.id, item.label, item.icon))}
          </nav>

          <div className="flex flex-col items-center gap-2 pt-2 border-t border-[#FBF9E4]/12 w-10 shrink-0">
            {renderIconButton('configuracion', 'Configuración', Settings)}
            <div className="relative group flex justify-center">
              <button
                type="button"
                onClick={() => onSelect('configuracion')}
                aria-label="Perfil de usuario"
                className="w-10 h-10 rounded-full border border-[#FBF9E4]/30 bg-[#5B88B2]/20 text-[#FBF9E4] text-[13px] italic flex items-center justify-center hover:bg-[#FBF9E4]/18 transition-colors cursor-pointer"
              >
                {initials || 'VK'}
              </button>
              <span
                role="tooltip"
                className="hidden lg:block pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute left-[62px] top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-[#122C4F]/96 border border-[#FBF9E4]/22 text-[#FBF9E4] text-[13px] whitespace-nowrap shadow-[0_10px_24px_rgba(0,0,0,0.32)] z-50"
              >
                Perfil ({initials || 'VK'})
              </span>
            </div>
          </div>
        </aside>
      )}

      {/* Menú desplegable para dispositivos móviles y tablet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print" onClick={onCloseMobile}>
          <div className="fixed inset-0 bg-black/55 backdrop-blur-[3px]" aria-hidden="true" />
          <aside
            onClick={(e) => e.stopPropagation()}
            className="relative w-[270px] max-w-[84vw] h-full bg-[#122C4F]/97 border-r border-[#FBF9E4]/18 flex flex-col p-5 overflow-y-auto shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center justify-between pb-4 mb-3 border-b border-[#FBF9E4]/12">
              <span className="text-[26px] text-[#FBF9E4] tracking-[-0.02em]">
                Vk <em className="italic">Studio</em>
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Cerrar menú"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#FBF9E4]/75 hover:bg-[#5B88B2]/20 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {MAIN_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-[15px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FBF9E4] text-[#122C4F]'
                        : 'text-[#FBF9E4]/82 hover:bg-[#5B88B2]/18'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="pt-4 mt-4 border-t border-[#FBF9E4]/12">
              <button
                type="button"
                onClick={() => {
                  onSelect('configuracion');
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-[15px] transition-colors cursor-pointer ${
                  active === 'configuracion'
                    ? 'bg-[#FBF9E4] text-[#122C4F]'
                    : 'text-[#FBF9E4]/82 hover:bg-[#5B88B2]/18'
                }`}
              >
                <Settings className="w-[18px] h-[18px] shrink-0" strokeWidth={1.5} />
                <span>Configuración y perfil</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
