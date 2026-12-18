import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Plus, Printer, Save, Search, Trash2 } from 'lucide-react';
import { Note, VkStore } from '../../types/vk';
import { formatFullDateES, todayISO } from '../../utils/dates';
import { createId } from '../../utils/storage';

interface NotesViewProps {
  store: VkStore;
  selectedNoteId: string | null;
  defaultCourseId?: string | null;
  onSelectNote: (id: string | null) => void;
  onSaveNote: (note: Note) => void;
  onDeleteNote: (note: Note) => void;
}

export function NotesView({
  store,
  selectedNoteId,
  defaultCourseId,
  onSelectNote,
  onSaveNote,
  onDeleteNote,
}: NotesViewProps) {
  const [query, setQuery] = useState('');
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [content, setContent] = useState('');
  const [dirty, setDirty] = useState(false);

  const activeNote = selectedNoteId ? store.notes.find((n) => n.id === selectedNoteId) || null : null;

  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title);
      setCourseId(activeNote.courseId || '');
      setContent(activeNote.content);
      setDirty(false);
    } else {
      setTitle('');
      setCourseId(defaultCourseId || '');
      setContent('');
      setDirty(false);
    }
  }, [activeNote, defaultCourseId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...store.notes].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    if (!q) return sorted;
    return sorted.filter((n) => `${n.title} ${n.content}`.toLowerCase().includes(q));
  }, [store.notes, query]);

  const courseNameOf = (id: string | null) =>
    (id ? store.courses.find((c) => c.id === id)?.name : '') || 'General';

  const handleSave = () => {
    const now = new Date().toISOString();
    const next: Note = {
      id: activeNote?.id || createId('note'),
      title: title.trim() || 'Apunte sin título',
      courseId: courseId || null,
      content,
      createdAt: activeNote?.createdAt || now,
      updatedAt: now,
      isDemo: false,
    };
    onSaveNote(next);
    onSelectNote(next.id);
    setDirty(false);
  };

  return (
    <div className="space-y-6 vk-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Apuntes
          </h1>
          <p className="text-[14px] italic text-[#FBF9E4]/68 mt-1 tabular-nums">
            {store.notes.length} {store.notes.length === 1 ? 'apunte guardado' : 'apuntes guardados'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onSelectNote(null);
            setTitle('');
            setContent('');
            setCourseId(store.courses[0]?.id || '');
            setDirty(true);
          }}
          className="vk-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-[14px] self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={1.6} />
          Nuevo apunte
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lista lateral de apuntes */}
        <aside className="lg:col-span-4 vk-card p-5 space-y-4 no-print">
          <div className="relative">
            <Search className="w-4 h-4 text-[#FBF9E4]/55 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar título o contenido..."
              className="vk-input vk-input-pill w-full pl-10 pr-4 py-2 text-[14px]"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <FileText className="w-7 h-7 text-[#FBF9E4]/45 mx-auto mb-2" strokeWidth={1.4} />
              <p className="text-[14px] italic text-[#FBF9E4]/60">
                {store.notes.length === 0 ? 'Crea tu primer apunte digital.' : 'Sin coincidencias.'}
              </p>
            </div>
          ) : (
            <ul className="divide-y vk-divider max-h-[520px] overflow-y-auto">
              {filtered.map((n) => {
                const isSelected = n.id === selectedNoteId;
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => onSelectNote(n.id)}
                      className={`w-full py-3.5 px-3 rounded-[20px] text-left transition-all cursor-pointer my-1 ${
                        isSelected ? 'bg-[#FBF9E4] text-[#122C4F]' : 'hover:bg-[#5B88B2]/16 text-[#FBF9E4]'
                      }`}
                    >
                      <p className="text-[15px] truncate">{n.title}</p>
                      <p
                        className={`text-[12px] italic truncate mt-0.5 ${
                          isSelected ? 'text-[#122C4F]/72' : 'text-[#FBF9E4]/60'
                        }`}
                      >
                        {courseNameOf(n.courseId)}
                        {n.updatedAt ? ` · ${n.updatedAt.slice(0, 10)}` : ''}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Editor editorial */}
        <section className="lg:col-span-8 vk-card min-h-[560px] flex flex-col print-only-note">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-4 border-b vk-divider">
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
              placeholder="Título del apunte..."
              className="flex-1 bg-transparent text-[24px] sm:text-[28px] font-normal text-[#FBF9E4] placeholder:text-[#FBF9E4]/40 outline-none"
            />
            <select
              aria-label="Materia del apunte"
              value={courseId}
              onChange={(e) => {
                setCourseId(e.target.value);
                setDirty(true);
              }}
              className="vk-input vk-input-pill px-4 py-1.5 text-[13px] no-print cursor-pointer"
            >
              <option value="">General</option>
              {store.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <p className="text-[12px] italic text-[#FBF9E4]/55 pt-3">
            {activeNote
              ? `Creado el ${formatFullDateES(activeNote.createdAt.slice(0, 10))} · Modificado el ${formatFullDateES(activeNote.updatedAt.slice(0, 10))}`
              : `Nuevo apunte · ${formatFullDateES(todayISO())}`}
          </p>

          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setDirty(true);
            }}
            placeholder="Escribe aquí tus resúmenes, guías de estudio, fisiopatología, casos clínicos y notas de clase..."
            className="flex-1 min-h-[360px] py-5 bg-transparent text-[16px] sm:text-[17px] leading-[1.78] text-[#FBF9E4]/94 placeholder:text-[#FBF9E4]/38 outline-none resize-none"
          />

          <div className="pt-4 border-t vk-divider flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2">
              {activeNote && (
                <button
                  type="button"
                  onClick={() => onDeleteNote(activeNote)}
                  className="vk-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  Eliminar
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="vk-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
              >
                <Printer className="w-4 h-4" strokeWidth={1.5} />
                Imprimir / PDF
              </button>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty && Boolean(activeNote)}
              className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2 text-[14px] disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" strokeWidth={1.5} />
              Guardar apunte
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
