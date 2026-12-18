import React, { useEffect, useRef, useState } from 'react';
import { Bell, Lock, Menu, Plus, Search } from 'lucide-react';
import { NavId, VkStore } from '../types/vk';
import { formatRelativeDateES, getExamCountdown } from '../utils/dates';

interface TopBarProps {
  store: VkStore;
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  onOpenQuickCreate: () => void;
  onLockNow: () => void;
  onNavigate: (id: NavId) => void;
}

export function TopBar({
  store,
  onToggleSidebar,
  onOpenSearch,
  onOpenQuickCreate,
  onLockNow,
  onNavigate,
}: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  const upcomingExams = store.exams
    .map((e) => ({ exam: e, cd: getExamCountdown(e.date) }))
    .filter((x) => !x.cd.finished && x.cd.days <= 14)
    .sort((a, b) => a.cd.days - b.cd.days);

  const urgentTasks = store.tasks
    .filter((t) => t.status !== 'completado')
    .map((t) => ({ task: t, cd: getExamCountdown(t.dueDate) }))
    .filter((x) => x.cd.days <= 3)
    .sort((a, b) => a.cd.days - b.cd.days);

  const totalAlerts = upcomingExams.length + urgentTasks.length;

  return (
    <header className="w-full flex items-center justify-between gap-3 py-3.5 px-4 sm:px-6 lg:px-10 no-print">
      {/* Izquierda: botón menú + nombre Vk Studio */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Mostrar u ocultar menú lateral"
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4]/88 hover:bg-[#5B88B2]/26 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-[19px] h-[19px]" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="text-[17px] font-normal tracking-[-0.02em] text-[#FBF9E4] leading-none whitespace-nowrap shrink-0 cursor-pointer"
        >
          Vk <em className="italic text-[19px]">Studio</em>
        </button>
      </div>

      {/* Derecha: buscador Ctrl+K, notificaciones, botón Nuevo */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Buscar en Vk Studio"
          className="hidden md:flex items-center gap-3 w-[230px] lg:w-[270px] px-4 py-2 rounded-full bg-[#5B88B2]/16 border border-[#FBF9E4]/18 text-[#FBF9E4]/65 hover:text-[#FBF9E4] hover:border-[#FBF9E4]/32 transition-all cursor-pointer"
        >
          <Search className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span className="text-[14px] flex-1 text-left truncate">Buscar...</span>
          <span className="text-[11px] italic px-2 py-0.5 rounded-full bg-[#122C4F]/55 border border-[#FBF9E4]/14 text-[#FBF9E4]/65 whitespace-nowrap">
            Ctrl + K
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Buscar"
          className="md:hidden w-8 h-8 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4]/85 hover:bg-[#5B88B2]/26 cursor-pointer shrink-0"
        >
          <Search className="w-[15px] h-[15px]" strokeWidth={1.5} />
        </button>

        {/* Notificaciones */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notificaciones y recordatorios"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4]/85 hover:bg-[#5B88B2]/26 transition-colors cursor-pointer relative shrink-0"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.5} />
            {totalAlerts > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FBF9E4]" />
            )}
          </button>

          {notifOpen && (
            <div className="vk-modal absolute right-0 mt-3 w-[310px] max-w-[88vw] p-5 z-50 rounded-[28px]">
              <h3 className="text-[16px] text-[#FBF9E4] mb-3">Recordatorios</h3>
              {totalAlerts === 0 ? (
                <p className="text-[13px] italic text-[#FBF9E4]/65">
                  No tienes alertas próximas en estos días.
                </p>
              ) : (
                <ul className="divide-y vk-divider max-h-72 overflow-y-auto">
                  {upcomingExams.map(({ exam, cd }) => (
                    <li key={exam.id} className="py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onNavigate('examenes');
                        }}
                        className="w-full text-left cursor-pointer"
                      >
                        <p className="text-[14px] text-[#FBF9E4] truncate">{exam.title}</p>
                        <p className="text-[12px] italic text-[#FBF9E4]/65">
                          Examen · {cd.label}
                        </p>
                      </button>
                    </li>
                  ))}
                  {urgentTasks.map(({ task, cd }) => (
                    <li key={task.id} className="py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onNavigate('pendientes');
                        }}
                        className="w-full text-left cursor-pointer"
                      >
                        <p className="text-[14px] text-[#FBF9E4] truncate">{task.title}</p>
                        <p className="text-[12px] italic text-[#FBF9E4]/65">
                          Pendiente · {cd.finished ? formatRelativeDateES(task.dueDate) : cd.label}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Bloquear agenda */}
        <button
          type="button"
          onClick={() => {
            setNotifOpen(false);
            onLockNow();
          }}
          title="Bloquear agenda"
          aria-label="Bloquear agenda"
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[#5B88B2]/16 border border-[#FBF9E4]/16 text-[#FBF9E4]/85 hover:bg-[#5B88B2]/26 hover:border-[#FBF9E4]/32 transition-colors cursor-pointer shrink-0"
        >
          <Lock className="w-[17px] h-[17px]" strokeWidth={1.5} />
        </button>

        {/* Botón + Nuevo */}
        <button
          type="button"
          onClick={onOpenQuickCreate}
          className="vk-btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-[12px] sm:text-[13px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Nuevo</span>
        </button>
      </div>
    </header>
  );
}
