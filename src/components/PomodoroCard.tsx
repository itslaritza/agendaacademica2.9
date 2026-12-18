import React from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PomodoroState } from '../types/vk';
import { formatTimerSeconds } from '../utils/dates';

interface PomodoroCardProps {
  timer: PomodoroState;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function PomodoroCard({ timer, onStart, onPause, onReset }: PomodoroCardProps) {
  const totalSecs = Math.max(60, timer.durationMinutes * 60);
  const progress = Math.min(100, Math.max(0, ((totalSecs - timer.remainingSeconds) / totalSecs) * 100));
  const isFresh = timer.remainingSeconds === totalSecs && !timer.running && !timer.finished;

  return (
    <section className="vk-card vk-card-interactive">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-[21px] font-normal text-[#FBF9E4] tracking-[-0.01em]">
          Modo enfoque
        </h2>
        <span className="text-[13px] italic text-[#FBF9E4]/65 tabular-nums">
          {timer.durationMinutes} min
        </span>
      </div>

      <div className="py-3 text-center">
        <p className="text-[52px] sm:text-[58px] font-normal leading-none tracking-[-0.02em] text-[#FBF9E4] tabular-nums">
          {formatTimerSeconds(timer.remainingSeconds)}
        </p>
        <p className="text-[13px] italic text-[#FBF9E4]/65 mt-2">
          {timer.finished
            ? 'Sesión completada. Tómate un breve descanso.'
            : timer.running
              ? 'En concentración. El reloj continúa al navegar.'
              : isFresh
                ? 'Listo para iniciar una sesión de estudio.'
                : 'En pausa.'}
        </p>
      </div>

      {/* Barra minimalista de progreso */}
      <div className="h-[5px] w-full rounded-full bg-[#5B88B2]/25 overflow-hidden my-5">
        <div
          className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-center gap-2.5 flex-wrap">
        {timer.running ? (
          <button
            type="button"
            onClick={onPause}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2 text-[14px] cursor-pointer"
          >
            <Pause className="w-4 h-4" strokeWidth={1.5} />
            Pausar
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2 text-[14px] cursor-pointer"
          >
            <Play className="w-4 h-4" strokeWidth={1.5} />
            {isFresh || timer.finished ? 'Iniciar' : 'Continuar'}
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="vk-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-[14px] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
          Reiniciar
        </button>
      </div>
    </section>
  );
}
