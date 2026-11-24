import { useState } from 'react';
import type { State } from '../data/types';
import { ExamCard } from '../components/ExamCard';
import { EventItem } from '../components/EventItem';
import { TaskItem } from '../components/TaskItem';
import { Empty, List, SectionHeader } from '../components/Common';
import { Icon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import {
  addDays, addMonths, cap, day, dayMonth, DOW_LONG, DOW_SHORT, endOfWeek, monthName, startOfMonth, startOfWeek, weekday, year,
} from '../lib/dates';
import { byDate, byDue, colorCss, colorVar, subjectMap, upcomingExams } from '../lib/rules';
import { eventColor, eventsOn, kindInfo } from '../lib/events';
import { useUI } from '../ui';
import { ScopePicker, scoped, useScope } from '../components/ScopePicker';
import { dayMark, markProps } from '../lib/marks';
import { moveToDay, useDayDrag } from '../lib/dayDrag';
import { canEdit } from '../data/store';

type Props = { state: State; today: string; initialDate?: string; initialMode: 'mes' | 'semana' };

const MAX_EVENTS = 3;

/** Escritorio B · Calendario mensual (con modo semana). */
export function CalendarView({ state: all, today, initialDate, initialMode }: Props) {
  const { openEditor } = useUI();
  const [scope, setScope] = useScope(all);
  const state = scoped(all, scope);
  const groupColor = new Map(all.groups.map((g) => [g.id, colorCss(g.color)]));
  const groupName = new Map(all.groups.map((g) => [g.id, g.name]));
  const fromGroup = (id?: string) => (id ? ` · ${groupName.get(id) ?? 'Grupo'}` : '');
  // Arrastrar una tarea, un examen o un evento a otra casilla lo cambia de día
  const drag = useDayDrag((item, d) => moveToDay(all, item, d));
  // Al añadir desde el calendario de un grupo, se apunta en ese grupo
  const inGroup = scope !== 'todo' && scope !== 'yo' ? scope : undefined;
  const subjects = subjectMap(state.subjects);
  const [selected, setSelected] = useState(initialDate ?? today);
  const [month, setMonth] = useState(startOfMonth(initialDate ?? today));
  const [mode, setMode] = useState(initialMode);

  const inMonth = (d: string) => d.slice(0, 7) === month.slice(0, 7);
  let cells: string[];
  if (mode === 'mes') {
    const last = endOfWeek(addDays(addMonths(month, 1), -1));
    cells = [];
    for (let d = startOfWeek(month); d <= last; d = addDays(d, 1)) cells.push(d);
  } else {
    const mon = startOfWeek(selected);
    cells = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(mon, i));
  }

  const move = (n: number) => {
    if (mode === 'mes') {
      const m = addMonths(month, n);
      setMonth(m);
      setSelected(m.slice(0, 7) === today.slice(0, 7) ? today : m);
    } else {
      const d = addDays(selected, n * 7);
      setSelected(d);
      setMonth(startOfMonth(d));
    }
  };

  const select = (d: string) => {
    setSelected(d);
    if (mode === 'semana') setMonth(startOfMonth(d));
  };

  const shown = mode === 'mes' ? month : selected;
  const tasksOn = (d: string) => state.tasks.filter((t) => t.dueDate === d).sort(byDue);
  const examsOn = (d: string) => state.exams.filter((e) => e.date === d).sort(byDate);

  const selTasks = tasksOn(selected);
  const selExams = examsOn(selected);
  const selEvents = eventsOn(state.events, selected);
  const nextDay = addDays(selected, 1);
  const nextTasks = tasksOn(nextDay).filter((t) => !t.done);
  const next = upcomingExams(state.exams, today)[0];
  const isToday = selected === today;
  const selMark = dayMark(selected, all);

  return (
    <>
      <main className="main main--fill">
        <PageHeader kicker={year(shown)} title={cap(monthName(shown))}>
          <div className="segmented segmented--sm" role="radiogroup" aria-label="Vista">
            {(['semana', 'mes'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                className={`segmented__opt${mode === m ? ' is-active' : ''}`}
                onClick={() => {
                  setMode(m);
                  setMonth(startOfMonth(selected));
                }}
              >
                {m === 'mes' ? 'Mes' : 'Semana'}
              </button>
            ))}
          </div>
          <div className="pager">
            <button type="button" className="icon-btn icon-btn--sm" onClick={() => move(-1)} aria-label={mode === 'mes' ? 'Mes anterior' : 'Semana anterior'}>
              <Icon name="izq" size={16} />
            </button>
            <button type="button" className="icon-btn icon-btn--sm" onClick={() => move(1)} aria-label={mode === 'mes' ? 'Mes siguiente' : 'Semana siguiente'}>
              <Icon name="der" size={16} />
            </button>
          </div>
          <button type="button" className="btn" onClick={() => openEditor({ kind: 'task', date: selected, group: inGroup })}>
            + Añadir
          </button>
        </PageHeader>

        <ScopePicker state={all} scope={scope} onChange={setScope} />

        <div className={`cal${mode === 'semana' ? ' cal--week' : ''}`} style={{ ['--rows' as string]: cells.length / 7 }}>
          {DOW_SHORT.map((d) => (
            <span key={d} className="cal__dow">{d}</span>
          ))}
          {cells.map((d) => {
            const exams = examsOn(d);
            const tasks = tasksOn(d);
            const events = [
              ...eventsOn(state.events, d).map((ev) => {
                const info = kindInfo(ev.kind);
                return {
                  kind: 'event' as const,
                  id: ev.id,
                  text: `${info.emoji} ${ev.title}`, // la hora no cabe en la casilla: va en el panel y al pasar el ratón
                  hint: [info.label, ev.time, ev.title].filter(Boolean).join(' · ') + fromGroup(ev.group),
                  group: ev.group,
                  color: eventColor(ev) as string | undefined,
                  done: false,
                };
              }),
              ...exams.map((e) => {
                const s = subjects.get(e.subjectId);
                return {
                  kind: 'exam' as const,
                  id: e.id,
                  text: `${s?.short ?? 'Examen'} · ${e.title}`,
                  hint: `Examen · ${s?.name ?? ''} · ${e.title}${fromGroup(e.group)}`,
                  group: e.group,
                  color: undefined,
                  done: false,
                };
              }),
              ...tasks.map((t) => {
                const s = subjects.get(t.subjectId);
                return { kind: 'task' as const, id: t.id, text: t.title, hint: `${s?.name ?? ''} · ${t.title}${fromGroup(t.group)}`, color: colorVar(s), done: t.done, group: t.group };
              }),
            ];
            const limit = mode === 'mes' ? MAX_EVENTS : events.length;
            const cls = [
              'cal__cell',
              mode === 'mes' && !inMonth(d) && 'is-other',
              d === today && 'is-today',
              d === selected && 'is-selected',
            ].filter(Boolean).join(' ');
            const mark = dayMark(d, all);
            const look = markProps(mark, all, cls);
            return (
              <div
                key={d}
                data-day={d}
                className={look.className}
                style={look.style}
                title={[mark.holiday, mark.vacation?.name].filter(Boolean).join(' · ') || undefined}
                onClick={() => select(d)}
                onDoubleClick={() => openEditor({ kind: 'task', date: d, group: inGroup })}
              >
                <div className="cal__in">
                <div className="cal__top">
                  <button
                    type="button"
                    className="cal__num"
                    onClick={(e) => {
                      e.stopPropagation();
                      select(d);
                    }}
                    aria-label={[`${DOW_LONG[weekday(d)]} ${day(d)} de ${monthName(d)}`, mark.holiday, mark.vacation?.name].filter(Boolean).join(', ')}
                    aria-pressed={d === selected}
                  >
                    {day(d)}
                  </button>
                  {mark.holiday && <span className="cal__hol">{mark.holiday}</span>}
                </div>
                {events.slice(0, limit).map((ev) => (
                  <button
                    key={ev.kind + ev.id}
                    {...drag({ kind: ev.kind, id: ev.id }, canEdit({ group: ev.group }))}
                    type="button"
                    className={`event${ev.kind === 'exam' ? ' event--exam' : ''}${ev.done ? ' is-done' : ''}${ev.group ? ' event--group' : ''}`}
                    style={{ ...(ev.color ? { borderLeftColor: ev.color } : {}), ...(ev.group ? { ['--g' as string]: groupColor.get(ev.group) } : {}) }}
                    title={ev.hint}
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditor({ kind: ev.kind, id: ev.id });
                    }}
                  >
                    {ev.text}
                  </button>
                ))}
                {events.length > limit && <span className="event__more">+{events.length - limit} más</span>}
                </div>
                {mark.vacation && <span className="cal__vac" aria-hidden="true" />}
              </div>
            );
          })}
        </div>
      </main>

      <aside className="panel">
        <p className="kicker">{DOW_LONG[weekday(selected)]}</p>
        <p className="display">{dayMonth(selected)}</p>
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

        {selEvents.length > 0 && (
          <section>
            <SectionHeader>{isToday ? 'Eventos de hoy' : 'Eventos del día'}</SectionHeader>
            <List>
              {selEvents.map((ev) => (
                <EventItem key={ev.id} event={ev} date={selected} today={today} />
              ))}
            </List>
          </section>
        )}

        {selExams.length > 0 && (
          <section>
            <SectionHeader tone="exam">{isToday ? 'Exámenes de hoy' : 'Exámenes del día'}</SectionHeader>
            <div className="stack">
              {selExams.map((e) => (
                <ExamCard key={e.id} exam={e} subject={subjects.get(e.subjectId)} today={today} />
              ))}
            </div>
          </section>
        )}

        <section>
          <SectionHeader>{isToday ? 'Entregas de hoy' : 'Entregas del día'}</SectionHeader>
          {selTasks.length ? (
            <List>
              {selTasks.map((t) => (
                <TaskItem key={t.id} task={t} subject={subjects.get(t.subjectId)} today={today} />
              ))}
            </List>
          ) : (
            <Empty>Sin entregas</Empty>
          )}
        </section>

        <section>
          <SectionHeader>{isToday ? 'Para mañana' : 'Día siguiente'}</SectionHeader>
          {nextTasks.length ? (
            <List>
              {nextTasks.map((t) => (
                <TaskItem key={t.id} task={t} subject={subjects.get(t.subjectId)} today={today} />
              ))}
            </List>
          ) : (
            <Empty>Sin entregas</Empty>
          )}
        </section>

        {next && (
          <section>
            <SectionHeader>Próximo examen</SectionHeader>
            <ExamCard
              exam={next}
              subject={subjects.get(next.subjectId)}
              today={today}
              hot
              label={subjects.get(next.subjectId)?.name ?? 'Examen'}
              chip={false}
              inlineTitle
              showDate={false}
              bar={false}
            />
          </section>
        )}
      </aside>
    </>
  );
}
