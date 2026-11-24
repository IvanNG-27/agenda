import type { AgendaEvent, Exam, State } from '../data/types';
import { dayMark, markProps } from '../lib/marks';
import { occursOn } from '../lib/events';
import { addDays, day, DOW_LETTER, monthName, startOfMonth, startOfWeek } from '../lib/dates';
import { navigate } from '../ui';
import { SectionHeader } from './Common';

/** Mini-calendario del mes (escritorio, panel derecho de "Hoy"). */
type Marks = Pick<State, 'vacations' | 'showHolidays' | 'holidayColor'>;

export function MiniCalendar({ today, exams, events, marks }: { today: string; exams: Exam[]; events: AgendaEvent[]; marks: Marks }) {
  const first = startOfMonth(today);
  const month = first.slice(0, 7);
  const start = startOfWeek(first);
  const examDays = new Set(exams.map((e) => e.date));
  const cells: string[] = [];
  for (let d = start; d.slice(0, 7) <= month || cells.length % 7 !== 0; d = addDays(d, 1)) cells.push(d);

  return (
    <section>
      <SectionHeader>{monthName(today)}</SectionHeader>
      <div className="mini">
        {DOW_LETTER.map((l) => (
          <span key={l} className="mini__dow">{l}</span>
        ))}
        {cells.map((d) => {
          const hasEvent = events.some((e) => occursOn(e, d));
          const mark = dayMark(d, marks);
          const cls = [
            'mini__day',
            d === today && 'is-today',
            examDays.has(d) && 'has-exam',
            hasEvent && 'has-event',
            d.slice(0, 7) !== month && 'is-other',
          ].filter(Boolean).join(' ');
          const look = markProps(mark, marks, cls);
          return (
            <button
              key={d}
              type="button"
              className={look.className}
              style={look.style}
              title={[mark.holiday, mark.vacation?.name].filter(Boolean).join(' · ') || undefined}
              onClick={() => navigate({ name: 'calendario', date: d })}
              aria-label={`${day(d)} de ${monthName(d)}${examDays.has(d) ? ', hay examen' : ''}${hasEvent ? ', hay eventos' : ''}`}
            >
              {day(d)}
            </button>
          );
        })}
      </div>
    </section>
  );
}
