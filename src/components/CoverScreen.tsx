import React, { useEffect, useState } from 'react';
import { Calendar, ChevronDown, Eye, EyeOff, Lock } from 'lucide-react';
import { Profile } from '../types/vk';
import { formatHeaderDateES, getGreetingByHour } from '../utils/dates';
import { hasPasswordConfigured, verifyLocalPassword } from '../utils/lock';

interface CoverScreenProps {
  profile: Profile;
  exiting: boolean;
  onEnter: () => void;
}

export function CoverScreen({ profile, exiting, onEnter }: CoverScreenProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [hasLock, setHasLock] = useState<boolean>(() => hasPasswordConfigured());

  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Sincroniza estado de bloqueo al volver a mostrar la portada
  useEffect(() => {
    if (!exiting) {
      setHasLock(hasPasswordConfigured());
      setPassword('');
      setShowPass(false);
      setError('');
    }
  }, [exiting]);

  // Mantiene el saludo y la fecha sincronizados con la hora actual
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  const firstName = (profile.name || 'Vielka').split(' ')[0];
  const greeting = getGreetingByHour(now);
  const dateLabel = formatHeaderDateES(now);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Escribe tu contraseña para entrar.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const ok = await verifyLocalPassword(password);
      if (!ok) {
        setError('Contraseña incorrecta. Intenta de nuevo.');
        setBusy(false);
        return;
      }
      setPassword('');
      onEnter();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo verificar la contraseña.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-label="Portada de inicio de Vk Studio"
      className={`fixed inset-0 z-[70] w-screen h-[100svh] flex flex-col justify-between overflow-hidden bg-white px-6 py-8 sm:px-12 sm:py-10 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] no-print ${
        exiting ? 'translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Imagen de fondo rellenando toda la pantalla */}
      <img
        src="/assets/aistudio/image_d63fb3ba.png"
        alt="Fondo ilustrado de portada"
        className="absolute inset-0 z-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />

      {/* Esquina superior izquierda: cuadro con blur transparente para legibilidad */}
      <div className="relative z-10 max-w-md self-start text-left rounded-[32px] bg-white/55 backdrop-blur-md border border-[#122C4F]/14 shadow-[0_14px_36px_rgba(18,44,79,0.12)] px-6 py-5 sm:px-8 sm:py-7 vk-fade-in">
        <p className="text-[20px] sm:text-[24px] font-normal tracking-[-0.02em] text-[#122C4F] mb-3">
          Vk <em className="italic">Studio</em>
        </p>

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-transparent border border-[#122C4F]/24 text-[12px] sm:text-[13px] italic text-[#122C4F]/88 mb-4">
          <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          <span>{dateLabel}</span>
        </div>

        <h1 className="text-[clamp(2rem,4.5vw,3.4rem)] font-normal leading-[1.08] tracking-[-0.025em] text-[#122C4F]">
          {greeting},
          <br />
          <em className="italic">{firstName}</em>
        </h1>

        <p className="text-[14px] sm:text-[15px] italic text-[#122C4F]/78 mt-2.5">
          {[profile.career, profile.university].filter(Boolean).join(' · ') || 'Agenda estudiantil'}
        </p>
      </div>

      {/* Único elemento centrado: contraseña solo si está activada, o entrada directa */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center gap-3 pb-2 sm:pb-4">
        {hasLock ? (
          <form
            onSubmit={handleUnlock}
            className="w-full max-w-sm rounded-[30px] bg-white/62 backdrop-blur-md border border-[#122C4F]/16 shadow-[0_14px_36px_rgba(18,44,79,0.16)] px-5 py-4 space-y-3"
          >
            <div className="relative flex items-center">
              <Lock
                className="w-4 h-4 text-[#122C4F]/60 absolute left-3.5 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Contraseña de acceso"
                aria-label="Contraseña de acceso"
                autoComplete="current-password"
                className="w-full pl-10 pr-10 py-2.5 rounded-full bg-white/75 border border-[#122C4F]/20 text-[14px] text-[#122C4F] placeholder:text-[#122C4F]/48 focus:outline-none focus:border-[#122C4F]/55"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-2.5 p-1.5 rounded-full text-[#122C4F]/60 hover:text-[#122C4F] cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>

            {error && (
              <p className="text-[12px] italic text-[#122C4F] text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#122C4F] text-[#FBF9E4] border border-[#122C4F] shadow-[0_10px_24px_rgba(18,44,79,0.24)] hover:bg-[#122C4F]/92 transition-all text-[15px] cursor-pointer disabled:opacity-60 group"
            >
              <span>{busy ? 'Verificando...' : 'Entrar a mi agenda'}</span>
              <ChevronDown
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.7}
              />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#122C4F] text-[#FBF9E4] border border-[#122C4F] shadow-[0_12px_30px_rgba(18,44,79,0.28)] hover:bg-[#122C4F]/92 hover:-translate-y-0.5 transition-all text-[15px] sm:text-[16px] cursor-pointer group"
          >
            <span>Entrar a mi agenda</span>
            <ChevronDown
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5"
              strokeWidth={1.7}
            />
          </button>
        )}
      </div>
    </section>
  );
}
