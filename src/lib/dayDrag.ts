// Arrastrar tareas, exámenes y eventos de un día a otro en los calendarios.
// Con ratón: se coge al moverlo unos píxeles. Con el dedo: manteniéndolo pulsado un momento (si no, la página se
// desplaza como siempre). Se suelta sobre cualquier elemento con data-day="aaaa-mm-dd".
import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import type { State } from '../data/types';
import { actions } from '../data/store';

export type DragItem = { kind: 'task' | 'exam' | 'event'; id: string };

const LONG_PRESS = 350; // ms con el dedo quieto para cogerlo
const MOUSE_SLOP = 6; // px que hay que mover el ratón para empezar a arrastrar
const TOUCH_SLOP = 10; // px que puede moverse el dedo mientras se mantiene pulsado

const validISO = (iso: string) => !Number.isNaN(new Date(iso + 'T12:00:00').getTime()) && new Date(iso + 'T12:00:00').toISOString().slice(0, 10) === iso;

/** Mueve algo a otro día. Los eventos anuales conservan su año (de él sale, por ejemplo, la edad en los cumpleaños). */
export function moveToDay(state: State, item: DragItem, day: string) {
  if (item.kind === 'task') actions.updateTask(item.id, { dueDate: day });
  else if (item.kind === 'exam') actions.updateExam(item.id, { date: day });
  else {
    const ev = state.events.find((e) => e.id === item.id);
    if (!ev) return;
    const keepYear = `${ev.date.slice(0, 4)}${day.slice(4)}`;
    actions.updateEvent(item.id, { date: ev.yearly && validISO(keepYear) ? keepYear : day });
  }
}

/** Devuelve con qué hacer arrastrable cada elemento: {...drag(item, sePuede)} en su contenedor. */
export function useDayDrag(onDrop: (item: DragItem, day: string) => void) {
  const drop = useRef(onDrop);
  drop.current = onDrop;
  const end = useRef<(() => void) | null>(null);
  useEffect(() => () => end.current?.(), []);

  return (item: DragItem, enabled = true) => {
    if (!enabled) return {};
    return {
      'data-draggable': true,
      onPointerDown(e: ReactPointerEvent<HTMLElement>) {
        if (e.button !== 0 || (e.target as Element).closest('.checkbox, .note-check, input, textarea')) return;
        end.current?.();
        const el = e.currentTarget;
        const touch = e.pointerType !== 'mouse';
        const x0 = e.clientX;
        const y0 = e.clientY;
        let active = false;
        let ghost: HTMLElement | null = null;
        let over: HTMLElement | null = null;
        let timer = 0;

        const setOver = (target: HTMLElement | null) => {
          if (target === over) return;
          over?.classList.remove('is-drop');
          over = target;
          over?.classList.add('is-drop');
        };
        const place = (x: number, y: number) => {
          if (ghost) ghost.style.transform = `translate(${x - 20}px, ${y - 16}px) rotate(-3deg)`;
          const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-day]') ?? null;
          setOver(hit);
        };
        const noScroll = (ev: TouchEvent) => ev.preventDefault();
        const noMenu = (ev: Event) => ev.preventDefault();

        const start = (x: number, y: number) => {
          active = true;
          navigator.vibrate?.(12);
          const r = el.getBoundingClientRect();
          ghost = el.cloneNode(true) as HTMLElement;
          ghost.classList.add('drag-ghost');
          ghost.removeAttribute('id');
          ghost.style.width = `${Math.min(r.width, 260)}px`;
          document.body.appendChild(ghost);
          el.classList.add('is-dragging');
          document.body.classList.add('is-day-dragging');
          document.addEventListener('touchmove', noScroll, { passive: false });
          place(x, y);
        };
        const move = (ev: PointerEvent) => {
          if (ev.pointerId !== e.pointerId) return;
          const dist = Math.hypot(ev.clientX - x0, ev.clientY - y0);
          if (!active) {
            if (!touch && dist > MOUSE_SLOP) start(ev.clientX, ev.clientY);
            else if (touch && dist > TOUCH_SLOP) finish(); // se mueve antes de tiempo: es un desplazamiento normal
            return;
          }
          place(ev.clientX, ev.clientY);
        };
        const up = (ev: PointerEvent) => {
          if (ev.pointerId !== e.pointerId) return;
          // El destino, donde está el puntero al soltar (el último movimiento puede no haber llegado aún:
          // el navegador los agrupa por fotograma)
          if (active) place(ev.clientX, ev.clientY);
          const day = active ? over?.dataset.day : undefined;
          const wasActive = active;
          finish();
          if (wasActive) {
            // El clic que llega al soltar no abre nada
            const stop = (c: Event) => {
              c.stopPropagation();
              c.preventDefault();
            };
            window.addEventListener('click', stop, { capture: true, once: true });
            // Solo el que llega justo al soltar: uno posterior (un clic de verdad) se atiende normal
            window.setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 120);
          }
          if (day) drop.current(item, day);
        };
        const finish = () => {
          window.clearTimeout(timer);
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', cancel);
          document.removeEventListener('touchmove', noScroll);
          document.removeEventListener('contextmenu', noMenu);
          setOver(null);
          ghost?.remove();
          ghost = null;
          el.classList.remove('is-dragging');
          document.body.classList.remove('is-day-dragging');
          active = false;
          end.current = null;
        };
        const cancel = (ev: PointerEvent) => ev.pointerId === e.pointerId && finish();

        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', cancel);
        if (touch) {
          document.addEventListener('contextmenu', noMenu);
          timer = window.setTimeout(() => start(x0, y0), LONG_PRESS);
        }
        end.current = finish;
      },
    };
  };
}
