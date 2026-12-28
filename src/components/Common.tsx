import { useState, type ReactNode } from 'react';
import { useUI } from '../ui';
import { useStore, useToday } from '../data/store';
import { pickPhrase, themeInfo } from '../themes/registry';
import { isIncursion } from '../lib/season';

export function SectionHeader({ children, count, tone }: { children: ReactNode; count?: number; tone?: 'exam' }) {
  return (
    <h2 className={`section${tone === 'exam' ? ' section--exam' : ''}`}>
      {children}
      {count !== undefined && ` · ${count}`}
    </h2>
  );
}

// Durante la incursión (28 dic 2026 – 1 ene 2027) mandan sus frases, no las del tema elegido
const INCURSION_EMPTY = ['Nada pendiente. Doom vigila igualmente.', 'Ni una tarea en Tierra-616. Todo en orden.', 'Calma antes del Doomsday.'];

export function Empty({ children = 'Todo hecho por hoy' }: { children?: ReactNode }) {
  const theme = themeInfo(useStore().theme).empty;
  const phrases = isIncursion(useToday()) ? INCURSION_EMPTY : theme;
  const [quote] = useState(() => (phrases.length ? pickPhrase(phrases) : ''));
  return (
    <p className="empty">
      {children}
      {quote && phrases.includes(quote) && <span className="empty__quote">{quote}</span>}
    </p>
  );
}

/** Primera vez: aún no hay asignaturas ni eventos. */
export function Welcome() {
  const { openEditor } = useUI();
  return (
    <div className="welcome">
      <h2 className="welcome__title">Empieza a organizarte</h2>
      <p className="welcome__text">
        Añade tus asignaturas para apuntar deberes y exámenes, o apunta ya tus planes: cumpleaños, comidas, quedadas,
        citas…
      </p>
      <div className="welcome__actions">
        <a className="btn welcome__btn" href="#/ajustes">
          Añadir asignaturas
        </a>
        <button type="button" className="btn btn--secondary welcome__btn" onClick={() => openEditor({ kind: 'event' })}>
          Nuevo evento
        </button>
      </div>
    </div>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <div className="list">{children}</div>;
}
