export type Subject = {
  id: string;
  name: string; // "Acceso a Datos"
  short: string; // "AD"
  color: string; // token subj-* o #rrggbb
  /** Solo en el dispositivo: id del grupo en el que vive (no se guarda en la nube). Sin él, es personal. */
  group?: string;
};

/** Periodo de vacaciones: esos días se tiñen y se subrayan con su color en los calendarios. */
export type Vacation = { id: string; name: string; start: string; end: string; color: string };

/** Quien crea algo en un grupo o escribe en su historial (uid de la cuenta y nombre en el grupo). */
export type Author = { uid: string; name: string };

/** Un cambio de un campo en el historial: valores ya escritos para leerlos (fechas, nombre de asignatura…). */
export type Change = { f: string; from: string; to: string };

/** Entrada del historial de algo de un grupo: creación, modificación o comentario. */
export type Activity = {
  id: string;
  type: 'create' | 'edit' | 'comment';
  uid: string;
  name: string;
  at: number; // ms
  changes?: Change[];
  text?: string;
  /** Cuándo se editó el comentario por última vez */
  edited?: number;
};

export type Task = {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string; // ISO yyyy-mm-dd
  done: boolean;
  doneAt?: string; // ISO yyyy-mm-dd
  notes?: string;
  /** Solo en el dispositivo: id del grupo en el que vive (no se guarda en la nube). Sin él, es personal. */
  group?: string;
  /** Recordatorios: minutos respecto al inicio (la hora, o las 00:00 si es de todo el día). Ver lib/reminders.ts */
  reminders?: number[];
  /** En los grupos: quién lo creó (se guarda en la nube y no se puede cambiar) */
  by?: Author;
};

export type Exam = {
  id: string;
  title: string;
  subjectId: string;
  date: string; // ISO yyyy-mm-dd
  time?: string; // "1ª hora"
  prep: number; // 0–100, % de repaso
  /** Días (ISO) en los que se marcó "He estudiado hoy" para este examen */
  studyDays?: string[];
  /** Solo en el dispositivo: id del grupo en el que vive (no se guarda en la nube). Sin él, es personal. */
  group?: string;
  /** Recordatorios: minutos respecto al inicio (la hora, o las 00:00 si es de todo el día). Ver lib/reminders.ts */
  reminders?: number[];
  /** En los grupos: quién lo creó (se guarda en la nube y no se puede cambiar) */
  by?: Author;
};

export type EventKind = 'cumple' | 'comida' | 'quedada' | 'medico' | 'importante' | 'otro';

/** Evento personal del calendario: no depende de ninguna asignatura. */
export type AgendaEvent = {
  id: string;
  title: string;
  kind: EventKind;
  date: string; // ISO yyyy-mm-dd (en los anuales, la primera vez)
  time?: string; // "HH:MM"; sin hora = todo el día
  place?: string;
  notes?: string;
  /** Se repite cada año el mismo día (cumpleaños, aniversarios…) */
  yearly?: boolean;
  /** Solo en el dispositivo: id del grupo en el que vive (no se guarda en la nube). Sin él, es personal. */
  group?: string;
  /** Recordatorios: minutos respecto al inicio (la hora, o las 00:00 si es de todo el día). Ver lib/reminders.ts */
  reminders?: number[];
};

export type State = {
  version: 1;
  userName: string;
  subjects: Subject[];
  tasks: Task[];
  exams: Exam[];
  events: AgendaEvent[];
  /** Todos los días en los que se ha estudiado. Se conserva aunque se borren exámenes: de aquí sale la mejor racha. */
  studyLog: string[];
  notes: Note[];
  /** Grupos de los que forma parte (solo con sesión iniciada) */
  groups: Group[];
  /**
   * Tareas de grupo que esta persona ha terminado: `grupo/tarea` → fecha (ISO).
   * Cada miembro marca las suyas: el `done` de una tarea de grupo sale de aquí, no del grupo.
   */
  groupDone: Record<string, string>;
  /**
   * Días que esta persona ha marcado "He estudiado hoy" en exámenes de grupo: `grupo/examen` → días (ISO).
   * La racha es de cada uno: los `studyDays` de un examen de grupo salen de aquí, no del grupo.
   */
  groupStudy: Record<string, string[]>;
  /**
   * Asignaturas de grupo que esta persona tiene convalidadas: `grupo/asignatura`.
   * Solo para ella: no ve esas asignaturas ni sus tareas y exámenes; al resto del grupo no le cambia nada.
   */
  groupSkip: string[];
  /** Periodos de vacaciones (personales; se sincronizan con la cuenta) */
  vacations: Vacation[];
  /** Marcar en los calendarios los festivos nacionales de España */
  showHolidays: boolean;
  /** Color de los festivos (de la paleta o #rrggbb) */
  holidayColor: string;
  /** Tema elegido en Ajustes (ver src/themes/registry.ts) */
  theme: Theme;
  /** Equipos favoritos para los temas de fútbol y baloncesto (id de src/themes/teams.ts; vacío = ninguno) */
  teamFootball: string;
  teamBasket: string;
};

export type Theme = 'nocta' | 'neon' | 'sakura' | 'futbol' | 'basket' | 'anime' | 'motos' | 'magia' | 'galaxia' | 'reinos';

/** owner: quien lo creó (administra) · editor: puede añadir y cambiar · viewer: solo ve */
export type GroupRole = 'owner' | 'editor' | 'viewer';
export type GroupMember = { uid: string; name: string; role: GroupRole };

/** Calendario compartido. Lo que hay dentro (asignaturas, tareas…) va en las listas normales con `group`. */
export type Group = {
  id: string;
  name: string;
  color: string;
  ownerId: string;
  /** Papel de esta persona en el grupo */
  role: GroupRole;
  members: GroupMember[];
  /** Solo lo ve quien administra: código de invitación vigente */
  invite?: { code: string; expires: number };
};

export type NoteItem = { text: string; done: boolean };

/** Nota libre del apartado Notas, tipo pósit: texto, una lista con casillas o las dos cosas. */
export type Note = {
  id: string;
  title?: string;
  text?: string;
  items?: NoteItem[];
  /** Color de fondo: de la paleta (subj-…), personalizado (#rrggbb) o sin color */
  color?: string;
  /** Fijada arriba del todo */
  pinned?: boolean;
  updatedAt: number; // ms
  /** Solo en el dispositivo: id del grupo en el que vive (no se guarda en la nube). Sin él, es personal. */
  group?: string;
  /** En los grupos: quién lo creó (se guarda en la nube y no se puede cambiar) */
  by?: Author;
};
