import { AgendaEntry, VkStore } from '../types/vk';
import { doesClassOccurOnDate } from './dates';

export function buildAgendaForDate(
  store: VkStore,
  targetISO: string,
  options?: { includeCompletedTasks?: boolean; courseId?: string | null },
): AgendaEntry[] {
  const includeCompleted = options?.includeCompletedTasks ?? false;
  const courseFilter = options?.courseId || null;
  const courseMap = new Map(store.courses.map((c) => [c.id, c.name]));
  const nameOf = (id: string | null) => (id ? courseMap.get(id) || '' : '');

  const entries: AgendaEntry[] = [];

  for (const cls of store.classes) {
    if (courseFilter && cls.courseId !== courseFilter) continue;
    if (doesClassOccurOnDate(cls, targetISO)) {
      entries.push({
        id: `cls_${cls.id}_${targetISO}`,
        sourceId: cls.id,
        category: 'Clase',
        title: cls.title,
        date: targetISO,
        startTime: cls.startTime || '08:00',
        endTime: cls.endTime || '',
        location: cls.room || '',
        courseId: cls.courseId,
        courseName: nameOf(cls.courseId),
      });
    }
  }

  for (const rot of store.rotations) {
    if (courseFilter && rot.courseId !== courseFilter) continue;
    if (rot.date === targetISO) {
      entries.push({
        id: `rot_${rot.id}`,
        sourceId: rot.id,
        category: 'Horas prácticas',
        title: rot.name,
        date: targetISO,
        startTime: rot.entryTime || '07:00',
        endTime: rot.exitTime || '',
        location: [rot.hospital, rot.service].filter(Boolean).join(' · '),
        courseId: rot.courseId,
        courseName: nameOf(rot.courseId),
      });
    }
  }

  for (const exam of store.exams) {
    if (courseFilter && exam.courseId !== courseFilter) continue;
    if (exam.date === targetISO) {
      entries.push({
        id: `ex_${exam.id}`,
        sourceId: exam.id,
        category: 'Examen',
        title: exam.title,
        date: targetISO,
        startTime: exam.time || '09:00',
        endTime: '',
        location: exam.location || '',
        courseId: exam.courseId,
        courseName: nameOf(exam.courseId),
      });
    }
  }

  for (const ev of store.events) {
    if (courseFilter && ev.courseId !== courseFilter) continue;
    if (ev.date === targetISO) {
      entries.push({
        id: `ev_${ev.id}`,
        sourceId: ev.id,
        category: 'Evento',
        title: ev.title,
        date: targetISO,
        startTime: ev.startTime || '12:00',
        endTime: ev.endTime || '',
        location: ev.location || '',
        courseId: ev.courseId,
        courseName: nameOf(ev.courseId),
        color: ev.color,
      });
    }
  }

  for (const task of store.tasks) {
    if (courseFilter && task.courseId !== courseFilter) continue;
    if (!includeCompleted && task.status === 'completado') continue;
    if (task.dueDate === targetISO) {
      entries.push({
        id: `tsk_${task.id}`,
        sourceId: task.id,
        category: 'Pendiente',
        title: task.title,
        date: targetISO,
        startTime: task.dueTime || '23:59',
        endTime: '',
        location: '',
        courseId: task.courseId,
        courseName: nameOf(task.courseId),
      });
    }
  }

  return entries.sort((a, b) => (a.startTime || '23:59').localeCompare(b.startTime || '23:59'));
}
