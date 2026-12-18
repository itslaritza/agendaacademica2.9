import React, { useMemo } from 'react';
import { Check, Edit2, GraduationCap, MapPin, Plus } from 'lucide-react';
import { Exam, VkStore } from '../../types/vk';
import { formatShortDateES, getExamCountdown } from '../../utils/dates';

interface ExamsViewProps {
  store: VkStore;
  onNewExam: () => void;
  onEditExam: (exam: Exam) => void;
  onToggleTopic: (examId: string, topicId: string) => void;
}

export function ExamsView({ store, onNewExam, onEditExam, onToggleTopic }: ExamsViewProps) {
  const sorted = useMemo(() => {
    return [...store.exams]
      .map((exam) => ({ exam, cd: getExamCountdown(exam.date) }))
      .sort((a, b) => {
        if (a.cd.finished && !b.cd.finished) return 1;
        if (!a.cd.finished && b.cd.finished) return -1;
        return a.cd.days - b.cd.days;
      });
  }, [store.exams]);

  const courseNameOf = (id: string | null) =>
    (id ? store.courses.find((c) => c.id === id)?.name : '') || 'Sin materia';

  return (
    <div className="space-y-7 vk-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-normal tracking-[-0.015em] text-[#FBF9E4]">
            Exámenes
          </h1>
          <p className="text-[15px] italic text-[#FBF9E4]/68 mt-1">
            Organizados por proximidad con cuenta regresiva y seguimiento de temas por estudiar.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewExam}
          className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={1.6} />
          Nuevo examen
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="vk-card text-center py-14">
          <GraduationCap className="w-8 h-8 text-[#FBF9E4]/55 mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-[18px] text-[#FBF9E4] mb-1">No tienes exámenes registrados</p>
          <p className="text-[14px] italic text-[#FBF9E4]/62 mb-6">
            Añade tus próximas evaluaciones y lleva control de los temas estudiados.
          </p>
          <button
            type="button"
            onClick={onNewExam}
            className="vk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px] cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            Nuevo examen
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sorted.map(({ exam, cd }) => {
            const doneCount = exam.topics.filter((t) => t.done).length;
            const totalTopics = exam.topics.length;
            const pct = totalTopics > 0 ? Math.round((doneCount / totalTopics) * 100) : 0;
            return (
              <article key={exam.id} className="vk-card flex flex-col gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="vk-tag px-3 py-1 text-[12px] italic tabular-nums">
                        {cd.label}
                      </span>
                      <span className="text-[13px] italic text-[#FBF9E4]/68">
                        {courseNameOf(exam.courseId)}
                      </span>
                    </div>
                    <h2 className="text-[22px] font-normal text-[#FBF9E4] leading-snug">
                      {exam.title}
                    </h2>
                    <p className="text-[13px] italic text-[#FBF9E4]/65 mt-1 tabular-nums flex flex-wrap items-center gap-x-2">
                      <span>{formatShortDateES(exam.date)}{exam.time ? ` · ${exam.time}` : ''}</span>
                      {exam.location && (
                        <span className="inline-flex items-center gap-1">
                          · <MapPin className="w-3 h-3" strokeWidth={1.5} /> {exam.location}
                        </span>
                      )}
                      <span>· Peso {exam.weight}%</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditExam(exam)}
                    aria-label={`Editar ${exam.title}`}
                    className="w-9 h-9 rounded-full bg-[#5B88B2]/16 border border-[#FBF9E4]/16 flex items-center justify-center text-[#FBF9E4]/80 hover:bg-[#5B88B2]/28 shrink-0 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>

                {exam.grade !== null && (
                  <div className="px-4 py-2.5 rounded-full bg-[#122C4F]/55 border border-[#FBF9E4]/18 flex items-center justify-between text-[14px] tabular-nums">
                    <span className="italic text-[#FBF9E4]/72">Calificación obtenida</span>
                    <span className="text-[#FBF9E4]">{exam.grade} / 100</span>
                  </div>
                )}

                {totalTopics > 0 && (
                  <div className="pt-4 border-t vk-divider space-y-3">
                    <div className="flex items-center justify-between text-[13px] text-[#FBF9E4]/75 tabular-nums">
                      <span>Preparación ({doneCount}/{totalTopics} temas)</span>
                      <span className="italic">{pct}%</span>
                    </div>
                    <div className="h-[5px] w-full rounded-full bg-[#5B88B2]/25 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#FBF9E4] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <ul className="space-y-2 pt-1">
                      {exam.topics.map((topic) => (
                        <li key={topic.id}>
                          <button
                            type="button"
                            onClick={() => onToggleTopic(exam.id, topic.id)}
                            className="w-full flex items-start gap-3 text-left py-1 cursor-pointer group"
                          >
                            <span
                              className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                                topic.done
                                  ? 'bg-[#FBF9E4] border-[#FBF9E4] text-[#122C4F]'
                                  : 'border-[#FBF9E4]/40 group-hover:border-[#FBF9E4]'
                              }`}
                            >
                              {topic.done && <Check className="w-3 h-3" strokeWidth={2} />}
                            </span>
                            <span
                              className={`text-[14px] leading-snug ${
                                topic.done ? 'line-through text-[#FBF9E4]/48' : 'text-[#FBF9E4]/90'
                              }`}
                            >
                              {topic.text}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {exam.notes && (
                  <p className="text-[13px] italic text-[#FBF9E4]/65 pt-3 border-t vk-divider">
                    {exam.notes}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
