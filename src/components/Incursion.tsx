// Incursión (Avengers: Doomsday): del 28 de diciembre de 2026 al 1 de enero de 2027 (src/lib/season.ts → isIncursion).
// Otra Tierra, la 1438 (la del Tony Stark que escapa al principio de la peli), se acerca a la nuestra hora a hora hasta las 00:00 del 1 de enero; entonces, año nuevo.
// Suena la canción del tema en bucle (con botón para silenciarla) y manda sobre cualquier tema elegido.
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import "@fontsource/cinzel/latin-700.css"; // los archivos de la fuente solo se descargan si se usan
import "@fontsource/cinzel/latin-900.css";
import "../styles/incursion.css";
import type { Task } from "../data/types";

const START = new Date(2026, 11, 28).getTime();
const IMPACT = new Date(2027, 0, 1).getTime();
const HOUR = 3_600_000;
const TOTAL_H = Math.round((IMPACT - START) / HOUR); // 96

// Solo en desarrollo: ?temporada=doomsday&h=12 simula que quedan 12 horas (h=0.01: impacto en 36 s; h=0: año nuevo)
const devH = import.meta.env.DEV
  ? new URLSearchParams(location.search).get("h")
  : null;
const offset =
  devH !== null && devH !== ""
    ? IMPACT - Number(devH) * HOUR + 500 - Date.now()
    : 0;

/** La hora actual, al segundo (avanza justo cuando cambia el segundo). */
function useNow() {
  const [now, setNow] = useState(() => Date.now() + offset);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const t = Date.now() + offset;
      setNow(t);
      id = window.setTimeout(tick, 1000 - (t % 1000) + 5);
    };
    id = window.setTimeout(tick, 1000 - (now % 1000) + 5);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return now;
}

const STAGES: [number, string][] = [
  [72, "Anomalía detectada"],
  [48, "Señal de incursión"],
  [24, "Incursión inminente"],
  [6, "Los cielos se tocan"],
  [1, "Doomsday"],
  [0, "Impacto inminente"],
];
const stageFor = (hoursLeft: number) =>
  STAGES.find(([h]) => hoursLeft > h)?.[1] ?? STAGES[STAGES.length - 1][1];

// Frases: una al azar cada vez que se abre la app
const QUOTES = [
  "Todo muere. Tú, yo, todo el mundo en este planeta… y al final, el universo entero.",
  "Dos Tierras, un mismo cielo. Cuando se toquen, solo quedará una.",
  "Las sillas ya tienen nombre: Thor, Steve Rogers, Reed Richards, Magneto, Charles Xavier, Shuri…",
  "Victor Von Doom no negocia. Doom decide.",
  "Robert Downey Jr. ha vuelto. Y no como lo recuerdas.",
  "¡Vengadores, unidos!",
  "Wakanda por siempre.",
  "Los Cuatro Fantásticos han cruzado. Los X-Men, también.",
  "Los nuevos Vengadores* ya están de guardia.",
  "Tierra-1438 está una hora más cerca. Mira arriba.",
  "Latveria no olvida. Termina lo que empezaste.",
  "Doom nunca llega tarde. Tus entregas tampoco deberían.",
  "Cuando choquen los mundos, que te pille con los deberes hechos.",
  "Avengers: Doomsday. Y después, Secret Wars.",
];

const DONE = [
  "Doom lo aprueba.",
  "Una tarea menos antes del fin del mundo.",
  "Tierra-616 resiste una hora más.",
  "Ni Reed Richards lo habría calculado mejor.",
  "¡Vengadores, unidos!",
  "Victor Von Doom toma nota.",
];

/** La máscara de Doom: placa de hierro con rendijas para los ojos y rejilla en la boca, bajo la capucha. */
function DoomMask({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      width="32"
      height="32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 29c0-12 2.5-24 11-26 8.5 2 11 14 11 26" opacity="0.55" />
      <path d="M9.5 11.5c0-3.5 2.6-5.5 6.5-5.5s6.5 2 6.5 5.5v8.8c0 4-3 7.2-6.5 7.2s-6.5-3.2-6.5-7.2z" />
      <path d="M11.5 14.2h3.4M17.1 14.2h3.4" strokeWidth="2.2" />
      <path d="M16 15.5v4.5M13.6 22.5v2.4M16 22.8v2.6M18.4 22.5v2.4" />
    </svg>
  );
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
      {muted ? (
        <path d="M16 9.5l5 5M21 9.5l-5 5" />
      ) : (
        <>
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
        </>
      )}
    </svg>
  );
}

function ChevronIcon({ up }: { up: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={up ? "M6 14.5l6-6 6 6" : "M6 9.5l6 6 6-6"} />
    </svg>
  );
}

const MUTE_KEY = "nocta:incursion-mute";
const MINI_KEY = "nocta:incursion-mini";
const QUOTE_KEY = "nocta:incursion-frase";

/** Una frase al azar cada vez que se abre la app, distinta de la de la última vez. */
function pickQuote() {
  let last = -1;
  try {
    last = Number(localStorage.getItem(QUOTE_KEY) ?? -1);
  } catch {
    /* sin almacenamiento, al azar sin más */
  }
  let i = Math.floor(Math.random() * (QUOTES.length - 1));
  if (i >= last && last >= 0) i++;
  try {
    localStorage.setItem(QUOTE_KEY, String(i));
  } catch {
    /* no se recuerda */
  }
  return QUOTES[i];
}
const readFlag = (k: string) => {
  try {
    return localStorage.getItem(k) === "1";
  } catch {
    return false;
  }
};
const saveFlag = (k: string, v: boolean) => {
  try {
    localStorage.setItem(k, v ? "1" : "0");
  } catch {
    /* sin almacenamiento no se recuerda */
  }
};

/**
 * La canción en bucle. Los navegadores no dejan que suene sola al abrir la página: si no puede, empieza con la
 * primera pulsación o tecla. Sigue sonando con la pestaña oculta o la ventana minimizada; solo se para al silenciarla (se recuerda en este dispositivo).
 */
// Volumen al que debe sonar la canción ahora mismo (la señal Omega lo baja mientras habla)
const songLevel = { v: 0.6 };

/** Lleva el volumen de un audio hasta `to` en `ms` milisegundos (con temporizador: sigue con la pestaña oculta). */
function rampVolume(a: HTMLAudioElement, to: number, ms: number) {
  const from = a.volume;
  const t0 = performance.now();
  const id = window.setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    a.volume = from + (to - from) * (1 - Math.pow(1 - k, 3)); // empieza rápido y se posa suave
    if (k >= 1) window.clearInterval(id);
  }, 40);
  return () => window.clearInterval(id);
}

function useMusic() {
  const [muted, setMuted] = useState(() => readFlag(MUTE_KEY));
  const [blocked, setBlocked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const a = new Audio(`${import.meta.env.BASE_URL}doomsday/incursion.m4a`);
    a.loop = true;
    a.preload = "auto"; // descargada de antemano: al primer toque suena al instante
    a.addEventListener("playing", () => {
      setBlocked(false);
      setPlaying(true);
    });
    a.addEventListener("pause", () => setPlaying(false));
    ref.current = a;
    return () => {
      a.pause();
      a.removeAttribute("src");
      a.load();
      ref.current = null;
    };
  }, []);
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    if (muted) {
      a.pause();
      return;
    }
    // Subida de volumen con un temporizador (no con requestAnimationFrame, que se detiene con la pestaña oculta)
    let fade = 0;
    const fadeIn = () => {
      const t0 = performance.now();
      window.clearInterval(fade);
      fade = window.setInterval(() => {
        const v = Math.min(
          songLevel.v,
          ((performance.now() - t0) / 1600) * songLevel.v,
        );
        a.volume = v;
        if (v >= songLevel.v) window.clearInterval(fade);
      }, 40);
    };
    const start = () => {
      if (!a.paused) return;
      a.volume = 0;
      a.play().then(fadeIn, (err: DOMException) => {
        // El navegador no deja que suene sin que se toque la página: se avisa y suena al primer toque o tecla
        if (err?.name === "NotAllowedError") setBlocked(true);
      });
    };
    const onGesture = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(".ic-mute")) return; // ese botón ya decide por sí mismo
      start();
    };
    // Al volver a la app, si el sistema la había parado (p. ej. el móvil), sigue sonando
    const onVisible = () => {
      if (!document.hidden) start();
    };
    start();
    // Solo estos eventos cuentan como «el usuario ha tocado la página» para el navegador. En el móvil,
    // pointerdown no vale (por eso a veces no sonaba): hace falta soltar el dedo (pointerup/touchend) o un clic.
    const GESTURES = [
      "pointerup",
      "touchend",
      "click",
      "keydown",
      "mousedown",
    ] as const;
    GESTURES.forEach((g) =>
      window.addEventListener(g, onGesture, { capture: true, passive: true }),
    );
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);
    return () => {
      window.clearInterval(fade);
      GESTURES.forEach((g) =>
        window.removeEventListener(g, onGesture, { capture: true }),
      );
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onVisible);
    };
  }, [muted]);
  const toggle = () => {
    const next = !muted;
    saveFlag(MUTE_KEY, next);
    const a = ref.current;
    // Al reactivarla, play() tiene que llamarse aquí mismo, dentro del toque (Safari no lo permite después)
    if (a && !next && a.paused) {
      a.volume = songLevel.v;
      a.play().catch(() => {});
    }
    if (a && next) a.pause();
    setMuted(next);
  };
  return { muted, blocked: blocked && !muted, playing, song: ref, toggle };
}

// ---------- Señal Omega: a 24 horas del impacto escapa una cápsula de Tierra-1438 ----------

const SIGNAL_AT = IMPACT - 24 * HOUR; // 31 de diciembre a las 00:00
const SIGNAL_KEY = "nocta:incursion-omega"; // ya se ha visto en este dispositivo
const devSignal =
  import.meta.env.DEV && new URLSearchParams(location.search).has("senal");

// Lo que dice la transmisión y en qué segundo del audio empieza cada frase
const CUES: [number, string][] = [
  [1.0, "Señal de emergencia Omega, prioridad uno."],
  [3.95, "Puede que sea el único sobreviviente de la Tierra-1438, sector 40."],
  [9.7, "¿Hay alguien más en esta frecuencia? Cambio."],
  [12.5, "¡El multiverso está implosionando!"],
  [15.1, "Evento de extinción catastrófico a gran escala…"],
  [18.4, "¿Alguien puede oírme?"],
  [20.2, "¿Alguien?"],
];
const SIGNAL_LEN = 22.7; // segundos que dura el audio
const VOICE_DELAY = 1.1; // la canción baja y, un instante después, entra la señal

/** La cápsula de escape: casco de hierro con franja dorada, ojo de buey iluminado, baliza roja y propulsor. */
function Pod() {
  // Morro a la izquierda (vuela hacia abajo a la izquierda), propulsor a la derecha
  return (
    <svg viewBox="0 0 140 60" width="200" height="86" aria-hidden="true">
      <defs>
        <linearGradient id="ic-flame" x1="0" x2="1">
          <stop offset="0" stopColor="#fff4ea" />
          <stop offset="0.35" stopColor="#ffb347" />
          <stop offset="1" stopColor="#ff4b3e" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ic-hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6f5" />
          <stop offset="0.45" stopColor="#c3c9c6" />
          <stop offset="0.8" stopColor="#7d8582" />
          <stop offset="1" stopColor="#4a514e" />
        </linearGradient>
        <linearGradient id="ic-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6f3ff" />
          <stop offset="1" stopColor="#2a6a99" />
        </linearGradient>
      </defs>
      <path
        className="ic-pod__flame"
        d="M112 21 L140 30 L112 39 Z"
        fill="url(#ic-flame)"
      />
      <path d="M102 22 L114 18 L114 42 L102 38 Z" fill="#3b413f" />
      <path
        d="M84 17 L99 6 L106 6 L103 17 Z M84 43 L99 54 L106 54 L103 43 Z"
        fill="#b3261e"
      />
      <path
        d="M34 17 H104 V43 H34 C22 43 9 36 6 30 C9 24 22 17 34 17 Z"
        fill="url(#ic-hull)"
      />
      <rect
        x="30"
        y="19.6"
        width="72"
        height="2.6"
        rx="1.3"
        fill="#fff"
        opacity="0.6"
      />
      <path
        d="M48 17 V43 M82 17 V43 M98 17 V43"
        stroke="#000"
        strokeOpacity="0.22"
        strokeWidth="0.6"
      />
      <path
        d="M15 27 C19 22.5 26 20.5 35 20.5 L39 27 Z"
        fill="url(#ic-glass)"
        stroke="#1d2321"
        strokeWidth="0.6"
      />
      <text
        x="66"
        y="34.6"
        textLength="50"
        lengthAdjust="spacingAndGlyphs"
        textAnchor="middle"
        fontFamily="'Arial Black', system-ui, sans-serif"
        fontWeight="800"
        fontSize="6.4"
        fill="#1d2321"
      >
        STARK SOLUTIONS
      </text>
      <rect x="40" y="37.4" width="58" height="1.5" fill="#c9a23a" />
      <rect x="54" y="15.4" width="6" height="2" rx="0.8" fill="#3b413f" />
      <circle
        className="ic-pod__beacon"
        cx="57"
        cy="14.6"
        r="2.4"
        fill="#ff4b3e"
      />
    </svg>
  );
}

/**
 * La señal de emergencia Omega. Se ve una vez por dispositivo: al llegar a 24 horas del impacto (o la primera vez
 * que se abre la app después). La canción baja con suavidad, se oye la transmisión con sus subtítulos mientras la
 * cápsula cruza el cielo, y la canción vuelve. Con la música silenciada, solo los subtítulos.
 */
function OmegaSignal({
  now,
  over,
  muted,
  playing,
  song,
  planet,
}: {
  now: number;
  over: boolean;
  muted: boolean;
  playing: boolean;
  song: { current: HTMLAudioElement | null };
  planet: { x: number; y: number; size: number };
}) {
  const [seen, setSeen] = useState(() => !devSignal && readFlag(SIGNAL_KEY));
  const soon = !over && !seen && (devSignal || now >= SIGNAL_AT - 2 * HOUR);
  const due = soon && (devSignal || now >= SIGNAL_AT);
  const voice = useRef<HTMLAudioElement | null>(null);
  const [run, setRun] = useState<{
    t0: number;
    geo: Record<string, string>;
  } | null>(null);
  const [cue, setCue] = useState(-1);
  const [leaving, setLeaving] = useState(false);

  // El audio de la señal se prepara un poco antes. Safari solo deja sonar un audio que se haya «desbloqueado»
  // dentro de un toque: se reproduce en silencio y se para al primer toque.
  useEffect(() => {
    if (!soon) return;
    const v = new Audio(`${import.meta.env.BASE_URL}doomsday/senal-omega.wav`);
    v.preload = "auto";
    voice.current = v;
    let unlocked = false;
    const unlock = () => {
      if (unlocked || !v.paused) return;
      unlocked = true;
      v.muted = true;
      v.play().then(
        () => {
          if (v.muted) {
            v.pause();
            v.currentTime = 0;
            v.muted = false;
          }
        },
        () => {
          v.muted = false;
          unlocked = false;
        },
      );
    };
    const G = ["pointerup", "touchend", "click", "keydown"] as const;
    G.forEach((g) =>
      window.addEventListener(g, unlock, { capture: true, passive: true }),
    );
    return () => {
      G.forEach((g) =>
        window.removeEventListener(g, unlock, { capture: true }),
      );
      v.pause();
      voice.current = null;
    };
  }, [soon]);

  // Empieza cuando toca y, si hay música, cuando ya está sonando (así la señal también se oye)
  useEffect(() => {
    if (!due || run || !(muted || playing)) return;
    const vw = innerWidth;
    const vh = innerHeight;
    const vmax = Math.max(vw, vh);
    const cx = (planet.x / 100) * vw;
    const cy = (planet.y / 100) * vh;
    const r = ((planet.size / 100) * vmax) / 2;
    const ex = -0.12 * vw;
    const ey = 1.12 * vh;
    const dx = ex - cx;
    const dy = ey - cy;
    const len = Math.hypot(dx, dy);
    const sx = cx + (dx / len) * r * 0.97;
    const sy = cy + (dy / len) * r * 0.97;
    setRun({
      t0: performance.now(),
      geo: {
        "--sx": `${sx.toFixed(0)}px`,
        "--sy": `${sy.toFixed(0)}px`,
        "--ex": `${ex.toFixed(0)}px`,
        "--ey": `${ey.toFixed(0)}px`,
        "--rot": `${((Math.atan2(dy, dx) * 180) / Math.PI - 180).toFixed(1)}deg`,
      },
    });
  }, [due, run, muted, playing, planet.x, planet.y, planet.size]);

  // La secuencia: baja la canción, habla la señal (con subtítulos al compás) y vuelve la canción
  useEffect(() => {
    if (!run) return;
    const a = song.current;
    const v = voice.current;
    const stops: (() => void)[] = [];
    songLevel.v = 0.07;
    if (a && !a.paused) stops.push(rampVolume(a, songLevel.v, 1400));
    let voiced = false;
    const startVoice = window.setTimeout(() => {
      if (!v || muted) return;
      v.currentTime = 0;
      v.muted = false;
      v.volume = 1;
      v.play().then(
        () => (voiced = true),
        () => {},
      );
    }, VOICE_DELAY * 1000);
    const tick = window.setInterval(() => {
      // Con audio, manda su reloj; sin él (silenciada o bloqueada), el del sistema
      const t =
        voiced && v
          ? v.currentTime
          : (performance.now() - run.t0) / 1000 - VOICE_DELAY;
      let i = -1;
      CUES.forEach(([at], k) => {
        if (t >= at) i = k;
      });
      setCue(i);
      if (t >= SIGNAL_LEN || (voiced && v?.ended)) finish();
    }, 100);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearInterval(tick);
      songLevel.v = 0.6;
      if (a && !a.paused) rampVolume(a, songLevel.v, 2600); // termina aunque la señal ya se haya ido
      saveFlag(SIGNAL_KEY, true);
      setLeaving(true);
      window.setTimeout(() => {
        setSeen(true);
        setRun(null);
      }, 700);
    };
    return () => {
      window.clearTimeout(startVoice);
      window.clearInterval(tick);
      stops.forEach((s) => s());
      if (!done) songLevel.v = 0.6;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // Si se silencia a mitad, la señal también se calla (los subtítulos siguen)
  useEffect(() => {
    if (muted) voice.current?.pause();
  }, [muted]);

  if (!run) return null;
  return (
    <>
      <div
        className="ic-pod"
        style={run.geo as CSSProperties}
        aria-hidden="true"
      >
        <div className="ic-pod__burst" />
        <div className="ic-pod__ship">
          <Pod />
        </div>
      </div>
      <div
        className={`ic-omega${leaving ? " is-leaving" : ""}`}
        role="status"
        aria-live="polite"
      >
        <div className="ic-omega__head">
          <span className="ic-omega__dot" />
          Señal de emergencia · Omega · Prioridad 1
        </div>
        <div className="ic-omega__src">
          Origen: Tierra-1438 · Sector 40 · Frecuencia abierta
          <span className="ic-omega__bars" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <span
                key={i}
                style={{ animationDelay: `${(i * 137) % 600}ms` }}
              />
            ))}
          </span>
        </div>
        <p key={cue} className="ic-omega__line">
          {cue >= 0 ? `«${CUES[cue][1]}»` : "Recibiendo transmisión…"}
        </p>
      </div>
    </>
  );
}

/** Al marcar una tarea como hecha, una frase. */
function useDoneLine(tasks: Task[]) {
  const done = tasks.filter((t) => t.done).length;
  const prev = useRef(done);
  const [line, setLine] = useState<{ n: number; text: string } | null>(null);
  useEffect(() => {
    if (done > prev.current)
      setLine((l) => ({
        n: (l?.n ?? 0) + 1,
        text: DONE[Math.floor(Math.random() * DONE.length)],
      }));
    prev.current = done;
  }, [done]);
  useEffect(() => {
    if (!line) return;
    const id = window.setTimeout(() => setLine(null), 3200);
    return () => window.clearTimeout(id);
  }, [line]);
  return line;
}

// Ruido de valores que se repite en horizontal, para pintar continentes y nubes
function noise(seed: number, cells: number) {
  let s = seed;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const rows = cells / 2 + 1;
  const v = Array.from({ length: cells * rows }, rnd);
  const at = (x: number, y: number) =>
    v[y * cells + (((x % cells) + cells) % cells)];
  const sm = (t: number) => t * t * (3 - 2 * t);
  return (u: number, w: number) => {
    const x = u * cells;
    const y = w * (rows - 1);
    const xi = Math.floor(x);
    const yi = Math.min(Math.floor(y), rows - 2);
    const fx = sm(x - xi);
    const fy = sm(y - yi);
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx;
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx;
    return a + (b - a) * fy;
  };
}

const SW = 1024;
const SH = 512;
let surfaceBase: Promise<Uint8ClampedArray> | null = null; // se calcula una vez; cada hora solo se vuelve a teñir

/**
 * Continentes, mares, hielo y nubes de Tierra-1438, en un mapa que da la vuelta completa. Se calcula a trozos de
 * ~10 ms para no bloquear la app al abrirla.
 */
function baseSurface(): Promise<Uint8ClampedArray> {
  surfaceBase ??= new Promise((resolve) => {
    const W = SW;
    const H = SH;
    const land = [
      noise(7, 8),
      noise(19, 16),
      noise(31, 32),
      noise(43, 64),
      noise(59, 128),
    ];
    const cloud = [noise(101, 8), noise(113, 32), noise(127, 64)];
    const warp = noise(211, 16);
    const data = new Uint8ClampedArray(W * H * 4);
    let y = 0;
    const chunk = () => {
      const t0 = performance.now();
      for (; y < H && performance.now() - t0 < 10; y++) row(y);
      if (y < H) window.setTimeout(chunk, 0);
      else resolve(data);
    };
    const row = (y: number) => {
      const w0 = y / (H - 1);
      const lat = Math.abs(w0 - 0.5) * 2;
      for (let x = 0; x < W; x++) {
        const u0 = x / W;
        // Deformar las coordenadas esconde la cuadrícula del ruido: costas retorcidas, no bloques
        const q = warp(u0, w0) - 0.5;
        const u = u0 + q * 0.06;
        const w = Math.min(1, Math.max(0, w0 + q * 0.05));
        const n =
          land[0](u, w) * 0.45 +
          land[1](u, w) * 0.25 +
          land[2](u, w) * 0.15 +
          land[3](u, w) * 0.09 +
          land[4](u, w) * 0.06;
        const c =
          cloud[0](u + 0.13, w) * 0.5 +
          cloud[1](u, w) * 0.32 +
          cloud[2](u, w) * 0.18;
        let r: number, g: number, b: number;
        if (n < 0.53) {
          const d = n / 0.53; // océano: más claro cerca de la costa
          r = 6 + d * 18;
          g = 26 + d * 52;
          b = 58 + d * 70;
        } else {
          const h = (n - 0.53) / 0.47; // tierra: verde, luego ocre y roca
          r = 34 + h * 120;
          g = 62 + h * 60;
          b = 34 + h * 30;
        }
        if (lat > 0.86) {
          const ice = Math.min(1, (lat - 0.86) / 0.08);
          r += (226 - r) * ice;
          g += (236 - g) * ice;
          b += (240 - b) * ice;
        }
        const cl = Math.max(0, (c - 0.55) / 0.3);
        const k = Math.min(0.85, cl);
        const i = (y * W + x) * 4;
        data[i] = r + (240 - r) * k;
        data[i + 1] = g + (244 - g) * k;
        data[i + 2] = b + (246 - b) * k;
        data[i + 3] = 255;
      }
    };
    chunk();
  });
  return surfaceBase;
}

/**
 * Pinta la superficie (dos vueltas seguidas, para que gire sin cortes) teñida según lo cerca que está:
 * con `heat` 0 se ve azul y verde; cerca del impacto, oscura y roja, iluminada por la incursión.
 */
function paintSurface(
  canvas: HTMLCanvasElement,
  base: Uint8ClampedArray,
  heat: number,
) {
  canvas.width = SW * 2;
  canvas.height = SH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(SW, SH);
  const out = img.data;
  const tint = heat * 0.75;
  const dark = 1 - heat * 0.42;
  for (let i = 0; i < base.length; i += 4) {
    const r = base[i];
    const g = base[i + 1];
    const b = base[i + 2];
    const lum = r * 0.3 + g * 0.59 + b * 0.11;
    out[i] = (r + (lum * 1.25 - r) * tint) * dark;
    out[i + 1] = (g + (lum * 0.46 - g) * tint) * dark;
    out[i + 2] = (b + (lum * 0.4 - b) * tint) * dark;
    out[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  ctx.putImageData(img, SW, 0);
}

/** Estrellas fijas (siempre las mismas). */
function starField() {
  let s = 2027;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 110 }, () => {
    const a = 0.25 + rnd() * 0.6;
    return `${(rnd() * 100).toFixed(2)}vw ${(rnd() * 100).toFixed(2)}vh 0 ${rnd() < 0.12 ? 1 : 0}px rgba(232,255,240,${a.toFixed(2)})`;
  }).join(",");
}

const pad = (n: number) => String(n).padStart(2, "0");

export function IncursionDecor({ tasks }: { tasks: Task[] }) {
  const now = useNow();
  const { muted, blocked, playing, song, toggle } = useMusic();
  const [mini, setMini] = useState(() => readFlag(MINI_KEY));
  const line = useDoneLine(tasks);
  const surface = useRef<HTMLCanvasElement>(null);
  const stars = useMemo(starField, []);

  const over = now >= IMPACT;
  const left = Math.max(0, IMPACT - now);
  const hoursLeft = Math.ceil(left / HOUR); // 96 … 1
  const hour = Math.min(TOTAL_H, Math.max(0, TOTAL_H - hoursLeft)); // horas que han pasado: 0 … 95
  const p = hour / TOTAL_H;
  // Tamaño (en vmax) que crece cada hora, cada vez más deprisa: 10 al principio, ~55 a 24 h, ~140 a 6 h, ~190 a 1 h
  const size = 10 * Math.pow(20, p * p);
  // Baja desde arriba a la derecha hacia el centro de la pantalla
  const x = 70 - p * 18;
  const y = 18 + p * 26;

  // El impacto: si se cruza la medianoche con la app abierta, destello blanco
  const wasOver = useRef(over);
  const [impact, setImpact] = useState(false);
  useEffect(() => {
    if (over && !wasOver.current) setImpact(true);
    wasOver.current = over;
  }, [over]);
  useEffect(() => {
    if (!impact) return;
    const id = window.setTimeout(() => setImpact(false), 2400);
    return () => window.clearTimeout(id);
  }, [impact]);

  const heat = p * p;
  const [painted, setPainted] = useState(false);
  useEffect(() => {
    const canvas = surface.current;
    if (!canvas) return;
    let alive = true;
    baseSurface().then((base) => {
      if (!alive) return;
      paintSurface(canvas, base, heat);
      setPainted(true);
    });
    return () => {
      alive = false;
    };
  }, [over, heat]);

  const d = Math.floor(left / 86_400_000);
  const h = Math.floor((left % 86_400_000) / HOUR);
  const m = Math.floor((left % HOUR) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const stage = stageFor(hoursLeft);
  const [quote] = useState(pickQuote);
  const spoken = `Incursión: faltan ${d} días, ${h} horas y ${m} minutos para el impacto. ${stage}.`;
  const toggleMini = () => {
    saveFlag(MINI_KEY, !mini);
    setMini(!mini);
  };

  const muteBtn = (
    <button
      type="button"
      className="ic-btn ic-mute"
      onClick={toggle}
      aria-pressed={muted}
      aria-label={muted ? "Activar la música" : "Silenciar la música"}
      title={muted ? "Activar la música" : "Silenciar la música"}
    >
      <SoundIcon muted={muted} />
    </button>
  );
  // Si el navegador ha bloqueado la música hasta que se toque la página, se dice (y el toque la arranca)
  const unlock = blocked && (
    <p className="ic-unlock" role="status">
      Toca la pantalla para que empiece la música
    </p>
  );

  return (
    <>
      <div
        className="ic-bg"
        aria-hidden="true"
        data-over={over || undefined}
        style={{ ["--heat" as string]: heat.toFixed(3) }}
      >
        <div className="ic-stars" style={{ boxShadow: stars }} />
        <div className="ic-sky" />
        {!over && (
          <div
            className="ic-planet"
            style={{
              transform: `translate(${x}vw, ${y}vh) translate(-50%, -50%) scale(${(size / 100).toFixed(4)})`,
            }}
          >
            <div className="ic-planet__globe">
              <canvas
                ref={surface}
                className={`ic-planet__surface${painted ? " is-ready" : ""}`}
              />
              <div className="ic-planet__shade" />
            </div>
            <div key={hour} className="ic-wave" />
          </div>
        )}
      </div>

      {over ? (
        <section className="ic-hud ic-hud--ny" aria-label="Feliz 2027">
          <div className="ic-hud__top">
            <DoomMask className="ic-hud__mask" />
            <span className="ic-hud__label">
              Incursión superada · Tierra-616
            </span>
            {muteBtn}
          </div>
          <strong className="ic-ny">Feliz 2027</strong>
          <p className="ic-hud__quote">
            Tierra-616 ha sobrevivido a Doom. Nos vemos en Secret Wars.
          </p>
        </section>
      ) : (
        <section
          className={`ic-hud${mini ? " is-mini" : ""}`}
          role="timer"
          aria-label={spoken}
          data-final={hoursLeft <= 1 || undefined}
        >
          <div className="ic-hud__top">
            <DoomMask className="ic-hud__mask" />
            <span className="ic-hud__label">
              Incursión{" "}
              <span className="ic-hud__route">· Tierra-1438 → Tierra-616</span>
            </span>
            {muteBtn}
            <button
              type="button"
              className="ic-btn ic-fold"
              onClick={toggleMini}
              aria-expanded={!mini}
              aria-label={
                mini
                  ? "Mostrar la cuenta atrás completa"
                  : "Reducir la cuenta atrás"
              }
              title={mini ? "Mostrar más" : "Reducir"}
            >
              <ChevronIcon up={mini} />
            </button>
          </div>
          <div className="ic-hud__body">
            <div className="ic-count" aria-hidden="true">
              {d > 0 && (
                <span className="ic-count__unit">
                  <span className="ic-count__num">{d}</span>
                  <span className="ic-count__lab">días</span>
                </span>
              )}
              <span className="ic-count__unit">
                <span key={h} className="ic-count__num ic-count__num--hour">
                  {pad(h)}
                </span>
                <span className="ic-count__lab">horas</span>
              </span>
              <span className="ic-count__unit">
                <span className="ic-count__num">{pad(m)}</span>
                <span className="ic-count__lab">min</span>
              </span>
              <span className="ic-count__unit">
                <span className="ic-count__num ic-count__num--sec">
                  {pad(s)}
                </span>
                <span className="ic-count__lab">seg</span>
              </span>
            </div>
            <div className="ic-hud__text">
              <strong className="ic-hud__stage">{stage}</strong>
              <p className="ic-hud__quote">{quote}</p>
            </div>
          </div>
          <div className="ic-ticks" aria-hidden="true">
            {Array.from({ length: TOTAL_H }, (_, i) => (
              <span
                key={i}
                className={
                  i < hour ? "is-gone" : i === hour ? "is-now" : undefined
                }
              />
            ))}
          </div>
        </section>
      )}

      {line && (
        <div key={line.n} className="ic-toast" role="status">
          {line.text}
        </div>
      )}
      <OmegaSignal
        now={now}
        over={over}
        muted={muted}
        playing={playing}
        song={song}
        planet={{ x, y, size }}
      />
      {impact && <div className="ic-impact" aria-hidden="true" />}
      {unlock}
    </>
  );
}
