import React, { useRef, useState } from 'react';
import { Download, Info, Lock, RotateCcw, Save, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { Profile, VkStore } from '../../types/vk';
import {
  clearLocalPassword,
  hasPasswordConfigured,
  setLocalPassword,
  verifyLocalPassword,
} from '../../utils/lock';
import { validateBackupJson } from '../../utils/storage';

interface SettingsViewProps {
  store: VkStore;
  onUpdateProfile: (profile: Profile) => void;
  onImportStore: (next: VkStore) => void;
  onRestoreDemo: () => void;
  onRemoveDemoOnly: () => void;
  onLockNow: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn') => void;
  onConfirmAction: (title: string, message: string, confirmLabel: string, onConfirm: () => void) => void;
}

export function SettingsView({
  store,
  onUpdateProfile,
  onImportStore,
  onRestoreDemo,
  onRemoveDemoOnly,
  onLockNow,
  onNotify,
  onConfirmAction,
}: SettingsViewProps) {
  const [name, setName] = useState(store.profile.name);
  const [initials, setInitials] = useState(store.profile.initials);
  const [career, setCareer] = useState(store.profile.career);
  const [university, setUniversity] = useState(store.profile.university);
  const [pomodoroMinutes, setPomodoroMinutes] = useState(String(store.profile.pomodoroMinutes));
  const [lockEnabled, setLockEnabled] = useState(() => hasPasswordConfigured());
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passBusy, setPassBusy] = useState(false);
  const [passError, setPassError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (lockEnabled) {
      if (!currentPass) {
        setPassError('Escribe tu contraseña actual para cambiarla.');
        return;
      }
      setPassBusy(true);
      const valid = await verifyLocalPassword(currentPass);
      if (!valid) {
        setPassError('La contraseña actual es incorrecta.');
        setPassBusy(false);
        return;
      }
      setPassBusy(false);
    }
    if (newPass.length < 4) {
      setPassError('La nueva contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('La confirmación no coincide con la nueva contraseña.');
      return;
    }
    setPassBusy(true);
    try {
      await setLocalPassword(newPass);
      setLockEnabled(true);
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      onNotify(lockEnabled ? 'Contraseña actualizada.' : 'Contraseña activada correctamente.');
    } catch (err) {
      setPassError(err instanceof Error ? err.message : 'No se pudo guardar la contraseña.');
    } finally {
      setPassBusy(false);
    }
  };

  const handleRemovePassword = async () => {
    setPassError('');
    if (!currentPass) {
      setPassError('Escribe tu contraseña actual para poder desactivarla.');
      return;
    }
    setPassBusy(true);
    try {
      const valid = await verifyLocalPassword(currentPass);
      if (!valid) {
        setPassError('La contraseña actual es incorrecta.');
        return;
      }
      onConfirmAction(
        'Desactivar contraseña',
        '¿Deseas quitar la contraseña de acceso en este navegador? Podrás volver a activarla cuando quieras.',
        'Desactivar',
        () => {
          clearLocalPassword();
          setLockEnabled(false);
          setCurrentPass('');
          setNewPass('');
          setConfirmPass('');
          onNotify('Contraseña desactivada.');
        },
      );
    } finally {
      setPassBusy(false);
    }
  };

  const demoCount =
    store.terms.filter((x) => x.isDemo).length +
    store.courses.filter((x) => x.isDemo).length +
    store.classes.filter((x) => x.isDemo).length +
    store.exams.filter((x) => x.isDemo).length +
    store.tasks.filter((x) => x.isDemo).length +
    store.notes.filter((x) => x.isDemo).length +
    store.events.filter((x) => x.isDemo).length +
    store.rotations.filter((x) => x.isDemo).length +
    store.grades.filter((x) => x.isDemo).length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.min(180, Math.max(1, Math.round(Number(pomodoroMinutes) || 25)));
    onUpdateProfile({
      name: name.trim() || 'Vielka García Valdez',
      initials: (initials.trim() || 'VK').slice(0, 4).toUpperCase(),
      career: career.trim(),
      university: university.trim(),
      pomodoroMinutes: mins,
    });
    setPomodoroMinutes(String(mins));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vk-studio-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Copia de seguridad descargada en formato JSON.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = validateBackupJson(String(reader.result || ''));
      if (!result.ok) {
        onNotify(result.error, 'warn');
        return;
      }
      onConfirmAction(
        'Importar copia de seguridad',
        'Esta acción reemplazará los datos actuales de Vk Studio por los contenidos en el archivo JSON seleccionado. ¿Deseas continuar?',
        'Reemplazar datos',
        () => onImportStore(result.store),
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-7 vk-fade-in max-w-3xl">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
          Configuración y perfil
        </h1>
        <p className="text-[15px] italic text-[#FBF9E4]/68 mt-1">
          Personaliza tu identidad académica y administra tus copias de seguridad.
        </p>
      </div>

      {/* Perfil editable */}
      <section className="vk-card">
        <div className="flex items-center gap-4 pb-5 mb-6 border-b vk-divider">
          <div className="w-14 h-14 rounded-full bg-[#FBF9E4] text-[#122C4F] text-[22px] italic flex items-center justify-center shrink-0">
            {initials.trim().slice(0, 4).toUpperCase() || 'VK'}
          </div>
          <div>
            <h2 className="text-[22px] font-normal text-[#FBF9E4]">{name || 'Vielka García Valdez'}</h2>
            <p className="text-[14px] italic text-[#FBF9E4]/68">
              {[career, university].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label htmlFor="vk-p-name" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
                Nombre completo
              </label>
              <input
                id="vk-p-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="vk-input w-full px-4 py-2.5 text-[15px]"
              />
            </div>
            <div>
              <label htmlFor="vk-p-init" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
                Iniciales
              </label>
              <input
                id="vk-p-init"
                type="text"
                maxLength={4}
                value={initials}
                onChange={(e) => setInitials(e.target.value)}
                className="vk-input w-full px-4 py-2.5 text-[15px] uppercase text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="vk-p-career" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
                Carrera
              </label>
              <input
                id="vk-p-career"
                type="text"
                value={career}
                onChange={(e) => setCareer(e.target.value)}
                className="vk-input w-full px-4 py-2.5 text-[15px]"
              />
            </div>
            <div>
              <label htmlFor="vk-p-uni" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
                Universidad
              </label>
              <input
                id="vk-p-uni"
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="vk-input w-full px-4 py-2.5 text-[15px]"
              />
            </div>
          </div>

          <div className="max-w-[220px]">
            <label htmlFor="vk-p-pomo" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
              Duración del Pomodoro (minutos)
            </label>
            <input
              id="vk-p-pomo"
              type="number"
              min="1"
              max="180"
              value={pomodoroMinutes}
              onChange={(e) => setPomodoroMinutes(e.target.value)}
              className="vk-input w-full px-4 py-2.5 text-[15px] tabular-nums"
            />
          </div>

          <div className="pt-4 border-t vk-divider flex justify-end">
            <button
              type="submit"
              className="vk-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-[14px] cursor-pointer"
            >
              <Save className="w-4 h-4" strokeWidth={1.5} />
              Guardar cambios
            </button>
          </div>
        </form>
      </section>

      {/* Contraseña de acceso local */}
      <section className="vk-card space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-[22px] font-normal text-[#FBF9E4]">Contraseña de acceso</h2>
              <span className="vk-tag px-3 py-0.5 text-[12px] italic inline-flex items-center gap-1">
                {lockEnabled ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.6} />
                    Activada
                  </>
                ) : (
                  'Desactivada'
                )}
              </span>
            </div>
            <p className="text-[14px] italic text-[#FBF9E4]/68 mt-1">
              {lockEnabled
                ? 'Activa: la portada pedirá tu contraseña hasta que decidas desactivarla.'
                : 'Desactivada: puedes entrar a la agenda desde la portada sin contraseña.'}
            </p>
          </div>
          {lockEnabled && (
            <button
              type="button"
              onClick={onLockNow}
              className="vk-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
              Bloquear ahora
            </button>
          )}
        </div>

        <form onSubmit={handleSavePassword} className="space-y-4">
          {lockEnabled && (
            <div>
              <label htmlFor="vk-lock-cur" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
                Contraseña actual
              </label>
              <input
                id="vk-lock-cur"
                type="password"
                autoComplete="current-password"
                value={currentPass}
                onChange={(e) => {
                  setCurrentPass(e.target.value);
                  if (passError) setPassError('');
                }}
                className="vk-input w-full px-4 py-2.5 text-[15px]"
              />
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="vk-lock-new" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
                {lockEnabled ? 'Nueva contraseña' : 'Contraseña'}
              </label>
              <input
                id="vk-lock-new"
                type="password"
                autoComplete="new-password"
                placeholder="Mínimo 4 caracteres"
                value={newPass}
                onChange={(e) => {
                  setNewPass(e.target.value);
                  if (passError) setPassError('');
                }}
                className="vk-input w-full px-4 py-2.5 text-[15px]"
              />
            </div>
            <div>
              <label htmlFor="vk-lock-confirm" className="block text-[13px] italic text-[#FBF9E4]/75 mb-1.5">
                Confirmar contraseña
              </label>
              <input
                id="vk-lock-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPass}
                onChange={(e) => {
                  setConfirmPass(e.target.value);
                  if (passError) setPassError('');
                }}
                className="vk-input w-full px-4 py-2.5 text-[15px]"
              />
            </div>
          </div>

          {passError && <p className="text-[13px] italic text-[#FBF9E4]">{passError}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t vk-divider">
            <div>
              {lockEnabled && (
                <button
                  type="button"
                  disabled={passBusy}
                  onClick={() => void handleRemovePassword()}
                  className="vk-btn-ghost px-4 py-2 text-[13px] cursor-pointer disabled:opacity-50"
                >
                  Desactivar contraseña
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={passBusy}
              className="vk-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-[14px] cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4" strokeWidth={1.5} />
              {passBusy
                ? 'Guardando...'
                : lockEnabled
                  ? 'Actualizar contraseña'
                  : 'Activar contraseña'}
            </button>
          </div>
        </form>
      </section>

      {/* Datos de la agenda */}
      <section className="vk-card space-y-5">
        <div>
          <h2 className="text-[22px] font-normal text-[#FBF9E4]">Datos de la agenda</h2>
          <p className="text-[14px] italic text-[#FBF9E4]/68 mt-1">
            Todos los registros se conservan en el almacenamiento local de este navegador bajo la clave «vk1».
          </p>
        </div>

        <div className="p-4 rounded-[22px] bg-[#122C4F]/48 border border-[#FBF9E4]/16 flex items-start gap-3 text-[13px] italic text-[#FBF9E4]/78">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#FBF9E4]" strokeWidth={1.5} />
          <p>
            Aviso: el almacenamiento local no incluye sincronización automática entre dispositivos. Te recomendamos exportar una copia de seguridad en formato JSON periódicamente.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            Exportar JSON
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="vk-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Upload className="w-4 h-4" strokeWidth={1.5} />
            Importar JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() =>
              onConfirmAction(
                'Restaurar datos de ejemplo',
                'Se cargarán nuevamente las materias y actividades de demostración de Medicina. Tus datos actuales serán reemplazados. ¿Continuar?',
                'Restaurar ejemplo',
                onRestoreDemo,
              )
            }
            className="vk-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
            Restaurar datos de ejemplo
          </button>

          <button
            type="button"
            disabled={demoCount === 0}
            onClick={() =>
              onConfirmAction(
                'Eliminar datos de demostración',
                `Se eliminarán únicamente los ${demoCount} registros de ejemplo sin modificar. Los registros creados o editados por ti se conservarán intactos.`,
                'Eliminar demostración',
                onRemoveDemoOnly,
              )
            }
            className="vk-btn-ghost inline-flex items-center gap-2 px-4 py-2.5 text-[14px] disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            Eliminar datos de demostración ({demoCount})
          </button>
        </div>
      </section>
    </div>
  );
}
