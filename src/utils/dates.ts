import {
  addDays,
  differenceInCalendarDays,
  format,
  isSameDay,
  parseISO,
  startOfDay,
  startOfWeek,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { ClassSlot, Exam, Grade } from '../types/vk';

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function isoFromDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function addDaysISO(dateISO: string, days: number): string {
  try {
    return format(addDays(parseISO(dateISO), days), 'yyyy-MM-dd');
  } catch {
    return dateISO;
  }
}

export function getGreetingByHour(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Buenos días';
  if (hour >= 12 && hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function formatHeaderDateES(date: Date = new Date()): string {
  const raw = format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatShortDateES(dateISO: string): string {
  if (!dateISO) return '';
  try {
    return format(parseISO(dateISO), "d 'de' MMM", { locale: es });
  } catch {
    return dateISO;
  }
}

export function formatFullDateES(dateISO: string): string {
  if (!dateISO) return '';
  try {
    const raw = format(parseISO(dateISO), "EEEE, d 'de' MMMM", { locale: es });
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  } catch {
    return dateISO;
  }
}

export function formatRelativeDateES(dateISO: string): string {
  if (!dateISO) return '';
  try {
    const diff = differenceInCalendarDays(startOfDay(parseISO(dateISO)), startOfDay(new Date()));
    if (diff === 0) return 'Hoy';
    if (diff === 1) return 'Mañana';
    if (diff === -1) return 'Ayer';
    if (diff > 1) return `En ${diff} días`;
    return `Hace ${Math.abs(diff)} días`;
  } catch {
    return dateISO;
  }
}

export function getExamCountdown(dateISO: string): { label: string; days: number; finished: boolean } {
  if (!dateISO) return { label: 'Sin fecha', days: 999, finished: false };
  try {
    const diff = differenceInCalendarDays(startOfDay(parseISO(dateISO)), startOfDay(new Date()));
    if (diff < 0) return { label: 'Finalizado', days: diff, finished: true };
    if (diff === 0) return { label: 'Hoy', days: 0, finished: false };
    if (diff === 1) return { label: 'Mañana', days: 1, finished: false };
    return { label: `En ${diff} días`, days: diff, finished: false };
  } catch {
    return { label: dateISO, days: 999, finished: false };
  }
}

export function getWeekDaysMonday(anchorDate: Date): { date: Date; iso: string; short: string; dayNum: string }[] {
  const start = startOfWeek(anchorDate, { weekStartsOn: 1 });
  const labels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(start, i);
    return {
      date: d,
      iso: format(d, 'yyyy-MM-dd'),
      short: labels[i],
      dayNum: format(d, 'd'),
    };
  });
}

export function sameISODate(a: string, b: string): boolean {
  if (!a || !b) return false;
  try {
    return isSameDay(parseISO(a), parseISO(b));
  } catch {
    return a === b;
  }
}

export function timeToMinutes(time: string): number {
  if (!time || !time.includes(':')) return 0;
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function calculateHoursBetween(entryTime: string, exitTime: string): number {
  if (!entryTime || !exitTime) return 0;
  const start = timeToMinutes(entryTime);
  const end = timeToMinutes(exitTime);
  const diff = end >= start ? end - start : end + 24 * 60 - start;
  return Math.round((diff / 60) * 10) / 10;
}

export function doesClassOccurOnDate(cls: ClassSlot, targetISO: string): boolean {
  if (!cls.startDate || !targetISO) return false;
  if (!cls.repeatWeekly) return cls.startDate === targetISO;
  if (targetISO < cls.startDate) return false;
  if (cls.repeatUntil && targetISO > cls.repeatUntil) return false;
  try {
    const diff = differenceInCalendarDays(startOfDay(parseISO(targetISO)), startOfDay(parseISO(cls.startDate)));
    return diff >= 0 && diff % 7 === 0;
  } catch {
    return false;
  }
}

export function detectClassConflicts(classes: ClassSlot[], weekDays: string[]): Set<string> {
  const conflicts = new Set<string>();
  for (const dayISO of weekDays) {
    const dayClasses = classes.filter((c) => doesClassOccurOnDate(c, dayISO));
    for (let i = 0; i < dayClasses.length; i++) {
      for (let j = i + 1; j < dayClasses.length; j++) {
        const a = dayClasses[i];
        const b = dayClasses[j];
        const aStart = timeToMinutes(a.startTime);
        const aEnd = timeToMinutes(a.endTime);
        const bStart = timeToMinutes(b.startTime);
        const bEnd = timeToMinutes(b.endTime);
        if (aStart < bEnd && bStart < aEnd) {
          conflicts.add(a.id);
          conflicts.add(b.id);
        }
      }
    }
  }
  return conflicts;
}

export function calculateWeightedAverage(
  grades: Grade[],
  exams: Exam[],
): { average: number | null; totalWeight: number; count: number } {
  const entries: { score: number; weight: number }[] = [];
  for (const g of grades) {
    if (typeof g.score === 'number' && !Number.isNaN(g.score)) {
      entries.push({ score: Math.min(100, Math.max(0, g.score)), weight: Math.max(0, g.weight || 0) });
    }
  }
  for (const e of exams) {
    if (e.grade !== null && typeof e.grade === 'number' && !Number.isNaN(e.grade)) {
      entries.push({ score: Math.min(100, Math.max(0, e.grade)), weight: Math.max(0, e.weight || 0) });
    }
  }
  if (entries.length === 0) return { average: null, totalWeight: 0, count: 0 };

  const totalWeight = entries.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight > 0) {
    const weighted = entries.reduce((sum, item) => sum + item.score * item.weight, 0);
    return {
      average: Math.round((weighted / totalWeight) * 10) / 10,
      totalWeight: Math.round(totalWeight * 10) / 10,
      count: entries.length,
    };
  }

  const simple = entries.reduce((sum, item) => sum + item.score, 0);
  return {
    average: Math.round((simple / entries.length) * 10) / 10,
    totalWeight: 0,
    count: entries.length,
  };
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
