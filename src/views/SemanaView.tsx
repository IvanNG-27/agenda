import { useState } from 'react';
import type { State } from '../data/types';
import { ExamLine } from '../components/ExamCard';
import { EventItem } from '../components/EventItem';
import { TaskItem } from '../components/TaskItem';
import { Empty, SectionHeader } from '../components/Common';
import { Icon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import { addDays, day, DOW_LONG, DOW_SHORT, isoWeek, monthName, startOfWeek, weekday } from '../lib/dates';
import { byDate, byDue, colorVar, subjectMap, upcomingExams } from '../lib/rules';
import { eventColor, eventsOn } from '../lib/events';
import { ScopePicker, scoped, useScope } from '../components/ScopePicker';
import { dayMark, markProps } from '../lib/marks';
import { moveToDay, useDayDrag } from '../lib/dayDrag';
import { canEdit } from '../data/store';
import { colorCss } from '../lib/rules';

type Props = { state: State; today: string };

/** Móvil C · Semana: tira L–D y línea de tiempo del día seleccionado. */
export function SemanaView({ state: all, today }: Props) {
  const [scope, setScope] = useScope(all);
  const state = scoped(all, scope);
  const subjects = subjectMap(state.subjects);
  const [selected, setSelected] = useState(today);
  const monday = startOfWeek(selected);
  // Toda la semana: los planes (cumpleaños, quedadas…) también caen en fin de semana
  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday, i));

  const tasksOn = (d: string) => state.tasks.filter((t) => t.dueDate === d).sort(byDue);
  const examsOn = (d: string) => state.exams.filter((e) => e.date === d).sort(byDate);

  const dayTasks = tasksOn(selected);
  const dayExams = examsOn(selected);
  const dayEvents = eventsOn(state.events, selected);
  const next = upcomingExams(state.exams, today).find((e) => e.date !== selected);
  const tomorrow = addDays(today, 1);

  const shiftWeek = (n: number) => setSelected(addDays(monday, n * 7));
  // Mantener pulsado algo del día y soltarlo sobre otro día de la tira lo cambia de día (y se va a ese día)
  const drag = useDayDrag((item, d) => {
    moveToDay(all, item, d);
    setSelected(d);
  });
  const selMark = dayMark(selected, all);

  return (
    <main className="page">
      <PageHeader
        kicker={
          <span className="kicker__row">
            Semana {isoWeek(monday)} · {monthName(monday)}
            <span className="kicker__nav">
              <button type="button" className="icon-btn icon-btn--sm" onClick={() => shiftWeek(-1)} aria-label="Semana anterior">
                <Icon name="izq" size={16} />
              </button>
              <button type="button" className="icon-btn icon-btn--sm" onClick={() => shiftWeek(1)} aria-label="Semana siguiente">
                <Icon name="der" size={16} />
              </button>
            </span>
          </span>
        }
        title="Semana"
      />

      <ScopePicker state={all} scope={scope} onChange={setScope} />

      <div className="strip" role="tablist" aria-label="Días de la semana">
        {days.map((d) => {
          const colors = [
            ...new Set([
              ...eventsOn(state.events, d).map(eventColor),
              ...[...examsOn(d), ...tasksOn(d)].map((x) => colorVar(subjects.get(x.subjectId))),
            ]),
          ].slice(0, 3);
          const isSel = d === selected;
          const mark = dayMark(d, all);
          const look = markProps(mark, all, `strip__day${isSel ? ' is-selected' : ''}${d === today ? ' is-today' : ''}`);
          return (
            <button
              key={d}
              type="button"
              role="tab"
              data-day={d}
              aria-selected={isSel}
              aria-label={[`${DOW_LONG[weekday(d)]} ${day(d)}`, mark.holiday, mark.vacation?.name].filter(Boolean).join(', ')}
              className={look.className}
              style={look.style}
              onClick={() => setSelected(d)}
            >
              <span className="strip__dow">{DOW_SHORT[weekday(d)]}</span>
              <span className="strip__num">{day(d)}</span>
              <span className="strip__dots">
                {colors.map((c) => (
                  <span key={c} className="dot dot--6" style={isSel ? undefined : { background: c }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <section>
        <SectionHeader>
          {DOW_LONG[weekday(selected)]} {day(selected)}
        </SectionHeader>
        {selMark.holiday && (
          <p className="day-tag" style={{ ['--c' as string]: colorCss(all.holidayColor) }}>
            <span aria-hidden="true">🎉</span> Festivo · {selMark.holiday}
          </p>
        )}
        {selMark.vacation && (
          <p className="day-tag" style={{ ['--c' as string]: colorCss(selMark.vacation.color) }}>
            <span aria-hidden="true">🏖️</span> {selMark.vacation.name}
          </p>
        )}
        {dayTasks.length || dayExams.length || dayEvents.length ? (
          <div className="timeline">
            {dayEvents.map((ev) => (
              <div key={ev.id} className="timeline__row" {...drag({ kind: 'event', id: ev.id }, canEdit(ev))}>
                <span className="node" style={{ borderColor: eventColor(ev) }} />
                <EventItem event={ev} date={selected} today={today} />
              </div>
            ))}
            {dayExams.map((e) => (
              <div key={e.id} className="timeline__row" {...drag({ kind: 'exam', id: e.id }, canEdit(e))}>
                <span className="node node--exam" />
                <ExamLine exam={e} subject={subjects.get(e.subjectId)} today={today} />
              </div>
            ))}
            {dayTasks.map((t) => {
              const s = subjects.get(t.subjectId);
              return (
                <div key={t.id} className="timeline__row" {...drag({ kind: 'task', id: t.id }, canEdit(t))}>
                  <span className="node" style={{ borderColor: colorVar(s) }} />
                  <TaskItem task={t} subject={s} today={today} extra={t.dueDate === tomorrow ? 'para mañana' : undefined} />
                </div>
              );
            })}
          </div>
        ) : (
          <Empty>Nada para este día</Empty>
        )}
      </section>

      {next && (
        <section>
          <SectionHeader>Próximo examen</SectionHeader>
          <div className="timeline timeline--single">
            <div className="timeline__row">
              <span className="node node--exam" />
              <ExamLine exam={next} subject={subjects.get(next.subjectId)} today={today} />
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
