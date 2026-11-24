// Días marcados en los calendarios: festivos nacionales de España y periodos de vacaciones.
import type { CSSProperties } from 'react';
import type { State, Vacation } from '../data/types';
import { addDays } from './dates';
import { colorCss } from './rules';

/** Domingo de Pascua (algoritmo de Meeus/Jones/Butcher para el calendario gregoriano). */
export function easterSunday(y: number): string {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Festivos nacionales de España (los comunes a todo el país; los autonómicos y locales no). */
const FIXED: [string, string][] = [
  ['01-01', 'Año Nuevo'],
  ['01-06', 'Epifanía del Señor'],
  ['05-01', 'Fiesta del Trabajo'],
  ['08-15', 'Asunción de la Virgen'],
  ['10-12', 'Fiesta Nacional de España'],
  ['11-01', 'Todos los Santos'],
  ['12-06', 'Día de la Constitución'],
  ['12-08', 'Inmaculada Concepción'],
  ['12-25', 'Navidad'],
];

const byYear = new Map<number, Map<string, string>>();

function holidaysOf(y: number): Map<string, string> {
  let map = byYear.get(y);
  if (!map) {
    map = new Map(FIXED.map(([md, name]) => [`${y}-${md}`, name]));
    map.set(addDays(easterSunday(y), -2), 'Viernes Santo');
    byYear.set(y, map);
  }
  return map;
}

/** Nombre del festivo nacional de ese día, si lo es. */
export const holidayOn = (iso: string): string | undefined => holidaysOf(Number(iso.slice(0, 4))).get(iso);

/** Vacaciones que incluyen ese día (si se solapan, las que empiezan más tarde). */
export function vacationOn(iso: string, list: Vacation[]): Vacation | undefined {
  let found: Vacation | undefined;
  for (const v of list) if (v.start <= iso && iso <= v.end && (!found || v.start > found.start)) found = v;
  return found;
}

type Prefs = Pick<State, 'vacations' | 'showHolidays' | 'holidayColor'>;

export type DayMark = {
  holiday?: string;
  vacation?: Vacation;
  /** Primer y último día del periodo (para redondear el subrayado) */
  vacStart?: boolean;
  vacEnd?: boolean;
};

export function dayMark(iso: string, s: Prefs): DayMark {
  const vacation = vacationOn(iso, s.vacations);
  return {
    holiday: s.showHolidays ? holidayOn(iso) : undefined,
    vacation,
    vacStart: vacation ? iso === vacation.start || vacationOn(addDays(iso, -1), s.vacations)?.id !== vacation.id : undefined,
    vacEnd: vacation ? iso === vacation.end || vacationOn(addDays(iso, 1), s.vacations)?.id !== vacation.id : undefined,
  };
}

/** Clases y colores (--hol, --vac) para pintar un día marcado. */
export function markProps(m: DayMark, s: Prefs, base: string): { className: string; style?: CSSProperties } {
  const cls = [
    base,
    m.holiday && 'is-holiday',
    m.vacation && 'is-vac',
    m.vacStart && 'is-vac-start',
    m.vacEnd && 'is-vac-end',
  ].filter(Boolean).join(' ');
  const style: Record<string, string> = {};
  if (m.holiday) style['--hol'] = colorCss(s.holidayColor);
  if (m.vacation) style['--vac'] = colorCss(m.vacation.color);
  return { className: cls, style: Object.keys(style).length ? (style as CSSProperties) : undefined };
}
