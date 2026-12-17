// Copias de seguridad: exportar el estado a un .json e importarlo validando cada campo.
import type { AgendaEvent, Exam, Note, NoteItem, State, Subject, Task, Author, Vacation, Theme } from './types';
import { initialState, isSubjectColor } from './defaults';
import { personalOnly } from './store';
import { todayISO } from '../lib/dates';
import { EVENT_KINDS } from '../lib/events';
import { cleanReminders } from '../lib/reminders';

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Límites de una copia: protegen la pestaña (y la cuota de Firestore al subirla) de archivos desmesurados. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
export const MAX_BACKUP_ITEMS = 20000;
const KINDS = new Set<string>(EVENT_KINDS.map((k) => k.kind));
const HOUR = /^([01]\d|2[0-3]):[0-5]\d$/;

export function downloadBackup(state: State) {
  // Solo lo personal: lo de los grupos es de todo el grupo y no va en la copia de una persona
  const { groups: _groups, groupDone: _done, groupStudy: _study, groupSkip: _skip, ...data } = personalOnly(state);
  void _groups;
  void _done;
  void _study;
  void _skip;
  const payload = { app: 'nocta', exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nocta-copia-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const str = (v: unknown, max: number): string | undefined =>
  typeof v === 'string' && v.trim() !== '' ? v.slice(0, max) : undefined;

/** Autor de algo de un grupo: { uid, name } o nada. */
export const cleanBy = (v: unknown): Author | undefined => {
  const o = v as { uid?: unknown; name?: unknown } | null;
  return o && typeof o === 'object' && typeof o.uid === 'string' && o.uid.length <= 128 && typeof o.name === 'string' && o.name.trim()
    ? { uid: o.uid, name: o.name.slice(0, 60) }
    : undefined;
};

const arr = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : [];

/** Lee una copia (.json) y devuelve un estado válido. Lanza un Error con un mensaje para el usuario. */
export function parseBackup(text: string): State {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es una copia de Nocta.');
  }
  const obj = raw as Record<string, unknown>;
  const data = (obj && typeof obj === 'object' && 'data' in obj ? obj.data : obj) as Record<string, unknown>;
  if (!data || typeof data !== 'object' || data.version !== 1 || !Array.isArray(data.tasks)) {
    throw new Error('El archivo no es una copia de Nocta.');
  }
  const items = ['subjects', 'tasks', 'exams', 'events', 'notes'].reduce((n, k) => n + (Array.isArray(data[k]) ? (data[k] as unknown[]).length : 0), 0);
  if (items > MAX_BACKUP_ITEMS) throw new Error(`La copia tiene demasiados elementos (máximo ${MAX_BACKUP_ITEMS}).`);

  const base = initialState();
  const subjects = arr(data.subjects).flatMap((s) => cleanSubject(s) ?? []);
  const tasks = arr(data.tasks).flatMap((t) => cleanTask(t) ?? []);
  const exams = arr(data.exams).flatMap((e) => cleanExam(e) ?? []);
  const events = arr(data.events).flatMap((e) => cleanEvent(e) ?? []); // las copias de antes de la 1.3.0 no tienen
  const studyLog = cleanDays(data.studyLog); // ni las de antes de la 1.4.0
  const notes = arr(data.notes).flatMap((n) => cleanNote(n) ?? []); // ni las de antes de la 1.7.0

  return {
    version: 1,
    userName: typeof data.userName === 'string' ? data.userName.slice(0, 40) : base.userName,
    subjects,
    tasks,
    exams,
    events,
    studyLog,
    notes,
    groups: [],
    groupDone: {},
    groupStudy: {},
    groupSkip: [],
    vacations: cleanVacations(data.vacations),
    showHolidays: typeof data.showHolidays === 'boolean' ? data.showHolidays : base.showHolidays,
    holidayColor: cleanHolidayColor(data.holidayColor) ?? base.holidayColor,
    theme: cleanTheme(data.theme) ?? base.theme,
    teamFootball: cleanTeam(data.teamFootball) ?? '',
    teamBasket: cleanTeam(data.teamBasket) ?? '',
  };
}

// Validación de cada elemento: se usa al importar copias y con los datos que llegan de Firebase.

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
export const MAX_VACATIONS = 30;

/** Periodos de vacaciones válidos (fechas bien formadas, el final no antes que el principio y un color válido). */
export function cleanVacations(v: unknown): Vacation[] {
  return arr(v)
    .flatMap((x) => {
      const id = str(x.id, 60);
      const name = str(x.name, 60);
      const start = typeof x.start === 'string' && ISO_DAY.test(x.start) ? x.start : undefined;
      const end = typeof x.end === 'string' && ISO_DAY.test(x.end) ? x.end : undefined;
      const color = typeof x.color === 'string' && isSubjectColor(x.color.toLowerCase()) ? x.color.toLowerCase() : 'subj-cielo';
      if (!id || !name || !start || !end || end < start) return [];
      return [{ id, name, start, end, color }];
    })
    .slice(0, MAX_VACATIONS);
}

const THEME_IDS: Theme[] = ['nocta', 'neon', 'sakura', 'futbol', 'basket', 'anime', 'motos', 'magia', 'galaxia', 'reinos'];
export const cleanTheme = (t: unknown): Theme | undefined => (THEME_IDS.includes(t as Theme) ? (t as Theme) : undefined);
export const cleanTeam = (t: unknown): string | undefined => (typeof t === 'string' && /^[a-z0-9-]{0,40}$/.test(t) ? t : undefined);

export const cleanHolidayColor = (c: unknown): string | undefined =>
  typeof c === 'string' && isSubjectColor(c.toLowerCase()) ? c.toLowerCase() : undefined;

export function cleanSubject(s: Record<string, unknown>): Subject | null {
  const id = str(s.id, 60);
  const name = str(s.name, 60);
  if (!id || !name) return null;
  const raw = typeof s.color === 'string' ? s.color.toLowerCase() : '';
  const color = isSubjectColor(raw) ? raw : 'subj-azul';
  return { id, name, short: str(s.short, 12) ?? name.slice(0, 12), color };
}

export function cleanTask(t: Record<string, unknown>): Task | null {
  const id = str(t.id, 60);
  const title = str(t.title, 120);
  const subjectId = str(t.subjectId, 60);
  const dueDate = typeof t.dueDate === 'string' && ISO.test(t.dueDate) ? t.dueDate : undefined;
  if (!id || !title || !subjectId || !dueDate) return null;
  const done = t.done === true;
  const doneAt = done && typeof t.doneAt === 'string' && ISO.test(t.doneAt) ? t.doneAt : undefined;
  return { id, title, subjectId, dueDate, done, doneAt, notes: str(t.notes, 2000), reminders: cleanReminders(t.reminders, false), by: cleanBy(t.by) };
}

export function cleanExam(e: Record<string, unknown>): Exam | null {
  const id = str(e.id, 60);
  const title = str(e.title, 120);
  const subjectId = str(e.subjectId, 60);
  const date = typeof e.date === 'string' && ISO.test(e.date) ? e.date : undefined;
  if (!id || !title || !subjectId || !date) return null;
  const prep = typeof e.prep === 'number' && Number.isFinite(e.prep) ? Math.min(100, Math.max(0, Math.round(e.prep))) : 0;
  const studyDays = cleanDays(e.studyDays);
  return {
    id, title, subjectId, date, time: str(e.time, 30), prep,
    studyDays: studyDays.length ? studyDays : undefined,
    reminders: cleanReminders(e.reminders, false),
    by: cleanBy(e.by),
  };
}

/** Lista de días ISO sin repetidos y ordenada (rachas de estudio). */
export function cleanDays(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((d): d is string => typeof d === 'string' && ISO.test(d)))].sort().slice(-3660);
}

export function cleanEvent(e: Record<string, unknown>): AgendaEvent | null {
  const id = str(e.id, 60);
  const title = str(e.title, 120);
  const date = typeof e.date === 'string' && ISO.test(e.date) ? e.date : undefined;
  if (!id || !title || !date) return null;
  const kind = typeof e.kind === 'string' && KINDS.has(e.kind) ? (e.kind as AgendaEvent['kind']) : 'otro';
  const time = typeof e.time === 'string' && HOUR.test(e.time) ? e.time : undefined;
  return {
    id, title, kind, date, time,
    place: str(e.place, 120),
    notes: str(e.notes, 2000),
    yearly: e.yearly === true || undefined,
    reminders: cleanReminders(e.reminders, !!time),
  };
}

export const MAX_NOTE_ITEMS = 50;

export function cleanNote(n: Record<string, unknown>): Note | null {
  const id = str(n.id, 60);
  if (!id) return null;
  const items: NoteItem[] = arr(n.items)
    .flatMap((it) => {
      const text = str(it.text, 300);
      return text ? [{ text, done: it.done === true }] : [];
    })
    .slice(0, MAX_NOTE_ITEMS);
  const title = str(n.title, 120);
  const text = str(n.text, 5000);
  if (!title && !text && !items.length) return null; // una nota vacía no se guarda
  const color = typeof n.color === 'string' && isSubjectColor(n.color.toLowerCase()) ? n.color.toLowerCase() : undefined;
  const updatedAt = typeof n.updatedAt === 'number' && Number.isFinite(n.updatedAt) ? n.updatedAt : 0;
  return { id, title, text, items: items.length ? items : undefined, color, pinned: n.pinned === true || undefined, updatedAt, by: cleanBy(n.by) };
}
