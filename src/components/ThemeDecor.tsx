// Decoración de los temas de Ajustes → Tema (colores y letras en src/styles/themes/*.css).
// Fondo detrás del contenido, algún adorno encima (sin poder pulsarlo), el escudo del equipo en los deportes y una
// frase con guiño al terminar una tarea. Solo se monta con un tema elegido.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import '@fontsource/shippori-mincho/latin-700.css';
import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource/graduate/latin-400.css';
import '@fontsource/bangers/latin-400.css';
import '@fontsource/racing-sans-one/latin-400.css';
import '@fontsource/cinzel-decorative/latin-700.css';
import '@fontsource/orbitron/latin-700.css';
import '@fontsource/uncial-antiqua/latin-400.css';
import '../styles/themes/common.css';
import '../styles/themes/sakura.css';
import '../styles/themes/futbol.css';
import '../styles/themes/basket.css';
import '../styles/themes/anime.css';
import '../styles/themes/motos.css';
import '../styles/themes/magia.css';
import '../styles/themes/galaxia.css';
import '../styles/themes/reinos.css';
import type { Task, Theme } from '../data/types';
import { pickPhrase, themeInfo } from '../themes/registry';
import { inkFor, teamOf, type Team } from '../themes/teams';

/** Escudo propio con los colores del club y sus siglas (no es el escudo oficial). */
export function TeamBadge({ team, size = 40 }: { team: Team; size?: number }) {
  const ink = inkFor(team.c2);
  return (
    <svg className="team-badge" viewBox="0 0 40 46" width={size} height={(size * 46) / 40} role="img" aria-label={`Escudo de ${team.name}`}>
      <path d="M20 1L38 7V22C38 33 30 41 20 45C10 41 2 33 2 22V7Z" fill={team.c1} stroke="rgba(0,0,0,.45)" strokeWidth="1.5" />
      <path d="M2 17H38V27H2Z" fill={team.c2} clipPath="url(#tb-clip)" />
      <clipPath id="tb-clip">
        <path d="M20 1L38 7V22C38 33 30 41 20 45C10 41 2 33 2 22V7Z" />
      </clipPath>
      <text x="20" y="24.6" textAnchor="middle" fontSize={team.short.length > 3 ? 7.5 : 9} fontWeight="800" fill={ink} fontFamily="system-ui, sans-serif">
        {team.short}
      </text>
      <path d="M20 1L38 7V22C38 33 30 41 20 45C10 41 2 33 2 22V7Z" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth=".8" />
    </svg>
  );
}

/** Copos con posiciones variadas pero fijas (para pétalos y estrellas). */
const scatter = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const r = (k: number) => {
      const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    return { left: `${(r(1) * 100).toFixed(1)}%`, top: `${(r(6) * 100).toFixed(1)}%`, dur: `${(10 + r(3) * 12).toFixed(1)}s`, delay: `${(-r(4) * 22).toFixed(1)}s`, size: 8 + Math.round(r(2) * 8), sway: `${Math.round(20 + r(5) * 50)}px` };
  });
const PETALS = scatter(18);
const STARS = scatter(70);

function Petals() {
  return (
    <div className="th-fg" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span key={i} className="sk-petal" style={{ left: p.left, width: p.size, height: p.size * 0.7, animationDuration: p.dur, animationDelay: p.delay, ['--sway' as string]: p.sway }} />
      ))}
    </div>
  );
}

/** Fondo de cada tema (detrás del contenido). */
function Background({ theme }: { theme: Theme }) {
  switch (theme) {
    case 'sakura':
      return (
        <div className="th-bg" aria-hidden="true">
          <span className="sk-moon" />
          <svg className="sk-mountains" viewBox="0 0 1200 300" preserveAspectRatio="none">
            <path d="M0 300V190L120 120L210 170L330 70L470 160L560 110L700 180L820 90L960 170L1080 120L1200 160V300Z" fill="#1b2442" />
            <path d="M0 300V230L150 180L260 220L400 160L520 215L650 175L800 225L930 185L1060 220L1200 195V300Z" fill="#141b33" />
          </svg>
          <div className="sk-river" />
          <svg className="sk-boat" viewBox="0 0 120 60">
            <path d="M8 44Q60 58 112 44L104 50Q60 60 16 50Z" fill="#0b0f1d" />
            <path d="M58 44V22" stroke="#0b0f1d" strokeWidth="3" />
            <path d="M44 24L58 14L72 24Z" fill="#0b0f1d" />
            <path d="M52 44L54 30Q58 26 62 30L64 44Z" fill="#0b0f1d" />
            <path d="M30 40L92 18" stroke="#0b0f1d" strokeWidth="1.6" />
          </svg>
        </div>
      );
    case 'futbol':
      return (
        <div className="th-bg" aria-hidden="true">
          <svg className="fb-lines" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice">
            <g fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="3">
              <path d="M0 400V40H1200V400" />
              <path d="M600 40V400" />
              <circle cx="600" cy="400" r="120" />
              <circle cx="600" cy="400" r="4" fill="rgba(255,255,255,.2)" />
              <path d="M0 140H120V300H0M1200 140H1080V300H1200" />
            </g>
          </svg>
        </div>
      );
    case 'basket':
      return (
        <div className="th-bg" aria-hidden="true">
          <svg className="bk-lines" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice">
            <g fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="3">
              <path d="M360 400A240 240 0 0 1 840 400" />
              <path d="M520 400V220H680V400" />
              <circle cx="600" cy="220" r="80" />
              <path d="M0 60H1200" />
            </g>
          </svg>
        </div>
      );
    case 'anime':
      return (
        <div className="th-bg" aria-hidden="true">
          <div className="an-speed" />
          <span className="an-sfx">ゴゴゴゴ</span>
        </div>
      );
    case 'motos':
      return (
        <div className="th-bg" aria-hidden="true">
          <div className="mo-kerb" />
          <div className="mo-flag" />
        </div>
      );
    case 'magia':
      return (
        <div className="th-bg" aria-hidden="true">
          <div className="mg-glow" />
          <div className="mg-candles">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="mg-candle" style={{ animationDelay: `${-i * 0.7}s` }}>
                <span className="mg-flame" />
              </span>
            ))}
          </div>
        </div>
      );
    case 'galaxia':
      return (
        <div className="th-bg" aria-hidden="true">
          {STARS.map((s, i) => (
            <span key={i} className="gx-star" style={{ left: s.left, top: s.top, animationDelay: s.delay, width: s.size > 13 ? 2 : 1, height: s.size > 13 ? 2 : 1 }} />
          ))}
          <span className="gx-planet" />
        </div>
      );
    case 'reinos':
      return (
        <div className="th-bg" aria-hidden="true">
          <svg className="rn-mountains" viewBox="0 0 1200 260" preserveAspectRatio="none">
            <path d="M0 260V170L80 120L130 150L210 60L280 140L340 100L420 170L500 80L560 130L640 40L720 150L800 110L880 170L960 70L1040 140L1120 100L1200 150V260Z" fill="#1d170f" />
            <path d="M0 260V210L140 180L260 215L380 175L520 220L660 185L800 225L940 190L1080 220L1200 200V260Z" fill="#151009" />
          </svg>
          <svg className="rn-ring" viewBox="0 0 120 120">
            <defs>
              <linearGradient id="rn-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff1b8" />
                <stop offset=".45" stopColor="#e3b04b" />
                <stop offset="1" stopColor="#8a5a14" />
              </linearGradient>
            </defs>
            <ellipse cx="60" cy="60" rx="44" ry="44" fill="none" stroke="url(#rn-gold)" strokeWidth="12" />
            <ellipse cx="60" cy="60" rx="44" ry="44" fill="none" stroke="#ff9a3c" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="5 3 9 4 2 6" className="rn-script" />
          </svg>
        </div>
      );
    default:
      return null;
  }
}

/** Adornos que pasan por encima de vez en cuando (no se pueden pulsar). */
function Foreground({ theme }: { theme: Theme }) {
  switch (theme) {
    case 'sakura':
      return <Petals />;
    case 'futbol':
      return (
        <div className="th-fg" aria-hidden="true">
          <svg className="fb-ball" viewBox="0 0 40 40" width="34" height="34">
            <circle cx="20" cy="20" r="18" fill="#fff" stroke="#111" strokeWidth="1.5" />
            <path d="M20 12L27 17L24.5 25H15.5L13 17Z" fill="#111" />
            <path d="M20 12V3M27 17L35 13M24.5 25L30 32M15.5 25L10 32M13 17L5 13" stroke="#111" strokeWidth="1.5" />
          </svg>
        </div>
      );
    case 'basket':
      return (
        <div className="th-fg" aria-hidden="true">
          <svg className="bk-ball" viewBox="0 0 40 40" width="34" height="34">
            <circle cx="20" cy="20" r="18" fill="#f2711c" stroke="#5a2508" strokeWidth="1.5" />
            <path d="M2 20H38M20 2V38M7 7Q20 20 7 33M33 7Q20 20 33 33" fill="none" stroke="#5a2508" strokeWidth="1.5" />
          </svg>
        </div>
      );
    case 'motos':
      return (
        <div className="th-fg" aria-hidden="true">
          <svg className="mo-bike" viewBox="0 0 120 60" width="120" height="60">
            <path d="M0 40H30M4 47H26" stroke="rgba(255,255,255,.35)" strokeWidth="2" />
            <circle cx="40" cy="46" r="11" fill="none" stroke="#e8e8e8" strokeWidth="4" />
            <circle cx="96" cy="46" r="11" fill="none" stroke="#e8e8e8" strokeWidth="4" />
            <path d="M40 46L58 30H84L96 46" fill="none" stroke="#e10600" strokeWidth="5" strokeLinejoin="round" />
            <path d="M52 30Q60 14 82 18L92 30Z" fill="#e10600" />
            <path d="M64 18Q70 6 82 9L86 16Z" fill="#f2f2f2" />
            <circle cx="80" cy="10" r="6" fill="#111" stroke="#f2f2f2" strokeWidth="1.5" />
          </svg>
        </div>
      );
    case 'magia':
      return (
        <div className="th-fg" aria-hidden="true">
          <svg className="mg-ball" viewBox="0 0 60 30" width="60" height="30">
            <path d="M28 15Q14 2 2 6Q10 12 26 16Z" fill="#f5efe0" opacity=".9" />
            <path d="M32 15Q46 2 58 6Q50 12 34 16Z" fill="#f5efe0" opacity=".9" />
            <circle cx="30" cy="16" r="7" fill="#e8c26a" stroke="#a87b23" strokeWidth="1" />
          </svg>
        </div>
      );
    default:
      return null;
  }
}

/** Frase con guiño al terminar una tarea (cuando aumentan las hechas, no al cargar). */
function useDoneToast(tasks: Task[], phrases: string[]) {
  const done = tasks.filter((t) => t.done).length;
  const prev = useRef(done);
  const [toast, setToast] = useState<{ n: number; text: string } | null>(null);
  useEffect(() => {
    if (done > prev.current && phrases.length) setToast((t) => ({ n: (t?.n ?? 0) + 1, text: pickPhrase(phrases) }));
    prev.current = done;
  }, [done, phrases]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);
  return toast;
}

export function ThemeDecor({ theme, tasks, teamFootball, teamBasket }: { theme: Theme; tasks: Task[]; teamFootball: string; teamBasket: string }) {
  const info = themeInfo(theme);
  const toast = useDoneToast(tasks, info.done);
  const team = info.sport ? teamOf(info.sport, info.sport === 'futbol' ? teamFootball : teamBasket) : undefined;
  const teamStyle = team ? ({ ['--team-1' as string]: team.c1, ['--team-2' as string]: team.c2 } as CSSProperties) : undefined;
  return (
    <>
      <Background theme={theme} />
      <Foreground theme={theme} />
      {info.sport && (
        <div className={`th-team${team ? '' : ' th-team--none'}`} style={teamStyle} aria-hidden="true">
          <span className="th-team__scarf" />
          {team && <TeamBadge team={team} size={34} />}
        </div>
      )}
      {toast && theme === 'galaxia' && <span key={`h${toast.n}`} className="gx-hyper" aria-hidden="true" />}
      {toast && (
        <div key={toast.n} className="th-toast" role="status">
          <span className="th-toast__text">{toast.text}</span>
        </div>
      )}
    </>
  );
}
