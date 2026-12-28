import { useCallback, useMemo, useState } from 'react';
import { useStore, useToday, visible } from './data/store';
import { Sidebar, TabBar } from './components/Navigation';
import { Editor } from './components/Editor';
import { markReleasesSeen, pendingReleases, WhatsNew } from './components/WhatsNew';
import { UpdateNotice } from './components/UpdateNotice';
import { HalloweenDecor, useSeasonTheme } from './components/Halloween';
import { isIncursion, isLaunchWeek, useChristmas, useHalloween } from './lib/season';
import { IncursionDecor } from './components/Incursion';
import { LaunchDecor } from './components/Launch';
import { ThemeDecor } from './components/ThemeDecor';
import { themeInfo } from './themes/registry';
import { ChristmasDecor } from './components/Christmas';
import { HoyView } from './views/HoyView';
import { SemanaView } from './views/SemanaView';
import { CalendarView } from './views/CalendarView';
import { TableroView } from './views/TableroView';
import { ExamsView } from './views/ExamsView';
import { SubjectView } from './views/SubjectView';
import { SettingsView } from './views/SettingsView';
import { PrivacyView } from './views/PrivacyView';
import { NotesView } from './views/NotesView';
import { UIContext, useMediaQuery, useRoute, type EditorRequest } from './ui';

export default function App() {
  const all = useStore();
  // Sin las asignaturas de grupo convalidadas (ni sus tareas y exámenes). Ajustes ve todo para poder desmarcarlas.
  const state = visible(all);
  const today = useToday();
  // Semana de Halloween (26 oct – 1 nov): Nocta se disfraza; el 2 de noviembre vuelve a ser la de siempre
  // Tema elegido en Ajustes → Tema: manda sobre las decoraciones de temporada, que van con el tema Nocta
  // Incursión de Avengers: Doomsday (28 dic 2026 – 1 ene 2027, solo esa vez): manda sobre todo lo demás
  const doom = isIncursion(today);
  const neon = all.theme === 'neon' && !doom;
  const custom = all.theme !== 'nocta' || doom;
  const picked = custom && !neon && !doom ? themeInfo(all.theme) : undefined;
  const halloween = useHalloween(today) === 'on' && !custom;
  // Navidad (1 dic – 8 ene): nieve, luces, trineo y cascanueces; el 9 de enero vuelve a ser la de siempre
  const christmas = useChristmas(today) === 'on' && !custom;
  // Semana del lanzamiento de GTA VI (19–26 nov 2026, solo ese año): sorpresa, sin aviso ni novedades
  const launch = neon || (!custom && isLaunchWeek(today));
  useSeasonTheme(
    doom ? 'doomsday' : halloween ? 'halloween' : christmas ? 'navidad' : launch ? 'gta' : picked ? picked.season : null,
    doom ? '#030504' : picked?.bar,
  );
  const route = useRoute();
  const desktop = useMediaQuery('(min-width: 900px)');
  const [editor, setEditor] = useState<EditorRequest | null>(null);
  const [news, setNews] = useState(() => pendingReleases(state));

  const openEditor = useCallback((req: EditorRequest) => setEditor(req), []);
  const closeEditor = useCallback(() => setEditor(null), []);
  const closeNews = useCallback(() => {
    markReleasesSeen();
    setNews([]);
  }, []);
  const ui = useMemo(() => ({ openEditor, isDesktop: desktop }), [openEditor, desktop]);

  const props = { state, today, desktop };
  let view;
  switch (route.name) {
    case 'semana':
    case 'calendario':
      view = desktop ? (
        <CalendarView
          key={route.name === 'calendario' ? route.date ?? 'hoy' : 'semana'}
          state={state}
          today={today}
          initialDate={route.name === 'calendario' ? route.date : undefined}
          initialMode={route.name === 'semana' ? 'semana' : 'mes'}
        />
      ) : (
        <SemanaView state={state} today={today} />
      );
      break;
    case 'tablero':
      view = <TableroView {...props} />;
      break;
    case 'examenes':
      view = <ExamsView {...props} />;
      break;
    case 'asignatura':
      view = <SubjectView {...props} id={route.id} />;
      break;
    case 'ajustes':
      view = <SettingsView state={all} desktop={desktop} />;
      break;
    case 'privacidad':
      view = <PrivacyView desktop={desktop} />;
      break;
    case 'notas':
      view = <NotesView state={state} desktop={desktop} />;
      break;
    default:
      view = <HoyView {...props} />;
  }

  const fabRequest: EditorRequest =
    route.name === 'examenes'
      ? { kind: 'exam' }
      : route.name === 'asignatura'
        ? { kind: 'task', subjectId: route.id }
        : { kind: 'task' };

  return (
    <UIContext.Provider value={ui}>
      {desktop ? (
        <div className="shell">
          <Sidebar route={route} state={state} />
          {view}
        </div>
      ) : (
        <div className="mobile">
          {view}
          {/* Notas tiene su propio botón + (crea una nota) */}
          {route.name !== 'ajustes' && route.name !== 'privacidad' && route.name !== 'notas' && (
            <button type="button" className="fab" onClick={() => openEditor(fabRequest)} aria-label="Añadir">
              +
            </button>
          )}
          <TabBar route={route} />
        </div>
      )}
      {editor && (
        <Editor
          key={`${editor.kind}-${editor.id ?? 'new'}`}
          req={editor}
          state={state}
          today={today}
          desktop={desktop}
          onClose={closeEditor}
        />
      )}
      <UpdateNotice />
      {halloween && <HalloweenDecor />}
      {christmas && <ChristmasDecor />}
      {launch && <LaunchDecor tasks={all.tasks} today={today} />}
      {doom && <IncursionDecor tasks={all.tasks} />}
      {picked && <ThemeDecor theme={picked.id} tasks={all.tasks} teamFootball={all.teamFootball} teamBasket={all.teamBasket} />}
      {news.length > 0 && !editor && (
        <WhatsNew title="Nocta se ha actualizado" releases={news} onClose={closeNews} />
      )}
    </UIContext.Provider>
  );
}
