import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRightLeft,
  BookOpen,
  Edit2,
  Folder,
  FolderOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import { Course, Term, VkStore } from '../../types/vk';

interface TermsViewProps {
  store: VkStore;
  onNewTerm: () => void;
  onEditTerm: (term: Term) => void;
  onDeleteTerm: (term: Term) => void;
  onNewCourseInTerm: (termId: string | null) => void;
  onOpenCourse: (courseId: string) => void;
  onMoveCourseToTerm: (courseId: string, termId: string | null) => void;
}

const UNASSIGNED_KEY = '__sin_asignar__';

export function TermsView({
  store,
  onNewTerm,
  onEditTerm,
  onDeleteTerm,
  onNewCourseInTerm,
  onOpenCourse,
  onMoveCourseToTerm,
}: TermsViewProps) {
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);

  const unassigned = store.courses.filter(
    (c) => !c.termId || !store.terms.some((t) => t.id === c.termId),
  );

  const renderCourseCard = (course: Course) => {
    const pendingCount = store.tasks.filter(
      (t) => t.courseId === course.id && t.status !== 'completado',
    ).length;

    return (
      <div
        key={course.id}
        className="vk-card vk-card-interactive p-5 rounded-[28px] flex flex-col justify-between gap-4"
      >
        <button
          type="button"
          onClick={() => onOpenCourse(course.id)}
          className="text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="w-10 h-10 rounded-full bg-[#5B88B2]/20 border border-[#FBF9E4]/16 flex items-center justify-center shrink-0">
              <BookOpen className="w-[18px] h-[18px] text-[#FBF9E4]" strokeWidth={1.5} />
            </span>
            {course.code && (
              <span className="vk-tag px-3 py-0.5 text-[12px] italic">{course.code}</span>
            )}
          </div>
          <h4 className="text-[20px] font-normal text-[#FBF9E4] leading-snug">{course.name}</h4>
          <p className="text-[13px] italic text-[#FBF9E4]/62 mt-1">
            {pendingCount === 0
              ? 'Al día'
              : `${pendingCount} ${pendingCount === 1 ? 'pendiente' : 'pendientes'}`}
            {course.professor ? ` · ${course.professor}` : ''}
          </p>
        </button>

        {/* Mover a otra carpeta de cuatrimestre */}
        <div className="pt-3 border-t vk-divider flex items-center gap-2">
          <ArrowRightLeft className="w-3.5 h-3.5 text-[#FBF9E4]/55 shrink-0" strokeWidth={1.5} />
          <select
            aria-label={`Mover ${course.name} a otra carpeta de cuatrimestre`}
            value={course.termId || ''}
            onChange={(e) => onMoveCourseToTerm(course.id, e.target.value || null)}
            className="vk-input vk-input-pill flex-1 px-3 py-1 text-[12px] cursor-pointer"
          >
            <option value="">Sin asignar</option>
            {store.terms.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  };

  /* ---------- INTERIOR DE UNA CARPETA ABIERTA ---------- */
  if (openFolderId !== null) {
    const isUnassigned = openFolderId === UNASSIGNED_KEY;
    const activeTerm = isUnassigned ? null : store.terms.find((t) => t.id === openFolderId) || null;

    if (!isUnassigned && !activeTerm) {
      setOpenFolderId(null);
      return null;
    }

    const folderCourses = isUnassigned
      ? unassigned
      : store.courses.filter((c) => c.termId === activeTerm!.id);

    const folderTitle = isUnassigned ? 'Sin asignar' : activeTerm!.name;

    return (
      <div className="space-y-6 vk-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setOpenFolderId(null)}
              className="vk-btn-ghost inline-flex items-center gap-2 px-3.5 py-1.5 text-[14px] -ml-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Todas las carpetas
            </button>
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-full bg-[#FBF9E4] text-[#122C4F] flex items-center justify-center shrink-0">
                <FolderOpen className="w-6 h-6" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-[12px] italic text-[#FBF9E4]/60">
                  Carpetas de cuatrimestres / {folderTitle}
                </p>
                <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4] leading-tight">
                  {folderTitle}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNewCourseInTerm(isUnassigned ? null : activeTerm!.id)}
              className="vk-btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-[14px] cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.6} />
              Agregar materia
            </button>
            {activeTerm && (
              <>
                <button
                  type="button"
                  onClick={() => onEditTerm(activeTerm)}
                  className="vk-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Editar carpeta
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTerm(activeTerm)}
                  className="vk-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Eliminar
                </button>
              </>
            )}
          </div>
        </div>

        {folderCourses.length === 0 ? (
          <div className="vk-card text-center py-14">
            <BookOpen className="w-8 h-8 text-[#FBF9E4]/50 mx-auto mb-3" strokeWidth={1.4} />
            <p className="text-[18px] text-[#FBF9E4] mb-1">Esta carpeta está vacía</p>
            <p className="text-[14px] italic text-[#FBF9E4]/62 mb-6">
              Agrega una nueva materia o traslada una existente desde otro cuatrimestre.
            </p>
            <button
              type="button"
              onClick={() => onNewCourseInTerm(isUnassigned ? null : activeTerm!.id)}
              className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.6} />
              Agregar materia aquí
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {folderCourses.map(renderCourseCard)}
          </div>
        )}
      </div>
    );
  }

  /* ---------- VISTA PRINCIPAL DE CARPETAS ---------- */
  return (
    <div className="space-y-7 vk-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Cuatrimestres
          </h1>
          <p className="text-[15px] italic text-[#FBF9E4]/68 mt-1">
            Abre una carpeta para consultar y organizar las materias de cada cuatrimestre.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewTerm}
          className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={1.6} />
          Nuevo cuatrimestre
        </button>
      </div>

      {store.terms.length === 0 && unassigned.length === 0 ? (
        <div className="vk-card text-center py-14">
          <Folder className="w-8 h-8 text-[#FBF9E4]/55 mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-[18px] text-[#FBF9E4] mb-1">Aún no has creado carpetas de cuatrimestres</p>
          <p className="text-[14px] italic text-[#FBF9E4]/62 mb-6">
            Crea tu primera carpeta para agrupar tus materias de Medicina.
          </p>
          <button
            type="button"
            onClick={onNewTerm}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Nuevo cuatrimestre
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {store.terms.map((term) => {
            const termCourses = store.courses.filter((c) => c.termId === term.id);
            const termCourseIds = new Set(termCourses.map((c) => c.id));
            const pendingInTerm = store.tasks.filter(
              (t) => t.courseId && termCourseIds.has(t.courseId) && t.status !== 'completado',
            ).length;

            return (
              <article
                key={term.id}
                className="vk-card vk-card-interactive flex flex-col justify-between gap-5"
              >
                <button
                  type="button"
                  onClick={() => setOpenFolderId(term.id)}
                  className="text-left cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <span className="w-12 h-12 rounded-full bg-[#5B88B2]/22 border border-[#FBF9E4]/18 flex items-center justify-center group-hover:bg-[#FBF9E4] group-hover:text-[#122C4F] transition-all shrink-0">
                      <Folder className="w-6 h-6" strokeWidth={1.5} />
                    </span>
                    <span className="vk-tag px-3 py-1 text-[12px] italic tabular-nums">
                      {termCourses.length} {termCourses.length === 1 ? 'materia' : 'materias'}
                    </span>
                  </div>
                  <h2 className="text-[22px] font-normal text-[#FBF9E4] leading-snug">
                    {term.name}
                  </h2>
                  <p className="text-[13px] italic text-[#FBF9E4]/62 mt-1 tabular-nums">
                    {pendingInTerm === 0
                      ? 'Sin pendientes activos'
                      : `${pendingInTerm} ${pendingInTerm === 1 ? 'pendiente activo' : 'pendientes activos'}`}
                  </p>
                  {termCourses.length > 0 && (
                    <p className="text-[13px] text-[#FBF9E4]/72 mt-3 line-clamp-2 leading-relaxed">
                      {termCourses.map((c) => c.name).join(' · ')}
                    </p>
                  )}
                </button>

                <div className="pt-4 border-t vk-divider flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenFolderId(term.id)}
                    className="text-[13px] italic text-[#FBF9E4] hover:opacity-80 cursor-pointer"
                  >
                    Abrir carpeta →
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditTerm(term)}
                      aria-label={`Editar carpeta ${term.name}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#FBF9E4]/68 hover:text-[#FBF9E4] hover:bg-[#5B88B2]/20 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTerm(term)}
                      aria-label={`Eliminar carpeta ${term.name}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#FBF9E4]/68 hover:text-[#FBF9E4] hover:bg-[#5B88B2]/20 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Carpeta Sin asignar */}
          <article className="vk-card vk-card-interactive flex flex-col justify-between gap-5">
            <button
              type="button"
              onClick={() => setOpenFolderId(UNASSIGNED_KEY)}
              className="text-left cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3 mb-5">
                <span className="w-12 h-12 rounded-full bg-[#122C4F]/55 border border-[#FBF9E4]/16 flex items-center justify-center group-hover:bg-[#FBF9E4] group-hover:text-[#122C4F] transition-all shrink-0">
                  <Folder className="w-6 h-6" strokeWidth={1.5} />
                </span>
                <span className="vk-tag px-3 py-1 text-[12px] italic tabular-nums">
                  {unassigned.length} {unassigned.length === 1 ? 'materia' : 'materias'}
                </span>
              </div>
              <h2 className="text-[22px] font-normal text-[#FBF9E4] leading-snug">
                Sin asignar
              </h2>
              <p className="text-[13px] italic text-[#FBF9E4]/62 mt-1">
                Materias fuera de un cuatrimestre específico
              </p>
            </button>
            <div className="pt-4 border-t vk-divider flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setOpenFolderId(UNASSIGNED_KEY)}
                className="text-[13px] italic text-[#FBF9E4] hover:opacity-80 cursor-pointer"
              >
                Abrir carpeta →
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
