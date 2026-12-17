/**
 * Novedades de cada versión, contadas para quien usa la app (no para quien la programa).
 * Al subir la versión con `npm version patch|minor|major`, añade arriba su entrada:
 * `npm run build` falla si falta la de la versión de package.json.
 * Las entradas de versiones posteriores a la actual no se muestran hasta que la app llega a ellas.
 */
export type Release = { version: string; changes: string[] };

export const CHANGELOG: Release[] = [
  {
    version: '1.11.2',
    changes: [
      '🎨 Ocho temas nuevos en Ajustes → Tema: Río de sakura, Fútbol, Baloncesto, Anime, Motociclismo, Escuela de magia, Galaxia lejana y Reinos de leyenda.',
      '⚽🏀 En Fútbol y Baloncesto elige tu equipo (español o europeo): sale su escudo con los colores del club.',
      'Cada tema tiene sus letras, su decoración y sus guiños: al terminar una tarea y cuando no tienes nada pendiente.',
    ],
  },
  {
    version: '1.11.1',
    changes: [
      '🌴 Nuevo en Ajustes → Tema: además del de siempre, elige «Atardecer neón» (rosa neón, palmeras y letras de cartel).',
      'Arreglado: en ventanas estrechas o al volver de minimizar, la pantalla podía quedarse desplazada de lado y descuadrada (sobre todo con enlaces largos en las tareas).',
    ],
  },
  {
    version: '1.11.0',
    changes: [
      '🏖️ Apunta tus vacaciones (Ajustes → Calendario) y esos días saldrán teñidos y subrayados del color que elijas.',
      '🎉 Los festivos nacionales salen marcados en rojo en el calendario. Puedes cambiar el color o quitarlos.',
      '✋ Arrastra tareas, exámenes y eventos de un día a otro en el calendario. En el móvil, en Semana: mantén pulsado y suéltalo en otro día.',
    ],
  },
  {
    version: '1.10.0',
    changes: [
      '🕓 En los grupos, cada tarea, examen y nota dice quién la creó y guarda su historial: quién cambió qué y cuándo (antes → después).',
      '💬 Y ahora tienen comentarios: ábrelas y escribe abajo. Todo el grupo puede comentar, también quien solo puede leer.',
      'Puedes editar o borrar tus comentarios; quien administra el grupo puede borrar cualquiera.',
    ],
  },
  {
    version: '1.9.0',
    changes: [
      '🎄 Cada año, del 1 de diciembre al 8 de enero, Nocta se viste de Navidad: nieve, luces de colores y el trineo de Papá Noel con sus renos cruzando el cielo. El 9 de enero vuelve a ser la de siempre.',
      '💂 Un cascanueces patrulla por la pantalla. Cógelo y lánzalo donde quieras: vuela, rebota y, si cae desde muy alto, se da un buen culazo y se queda mareado un momento antes de volver a su ronda.',
      'Si prefieres no verlo, puedes quitar la decoración esa Navidad en Ajustes → Navidad.',
    ],
  },
  {
    version: '1.8.4',
    changes: [
      '🎓 ¿Tienes convalidada alguna asignatura de tu grupo? Márcala en Ajustes → Grupos → Convalidadas y dejarás de ver sus tareas y exámenes.',
      'Solo cambia para ti: tus compañeros la siguen viendo. Puedes desmarcarla cuando quieras.',
      'Arreglado: al crear un grupo y añadirle varias asignaturas seguidas, alguna podía desaparecer de la pantalla hasta recargar.',
    ],
  },
  {
    version: '1.8.3',
    changes: [
      '📂 En el menú lateral del ordenador, tus asignaturas y las de cada grupo se pueden plegar y desplegar. Nocta recuerda cómo lo dejaste.',
      '🔥 Los exámenes de tus grupos también tienen «He estudiado hoy» y suman a tu racha. Es solo tuya: no cambia la de nadie más del grupo.',
    ],
  },
  {
    version: '1.8.2',
    changes: [
      '👥 Ahora se distingue de un vistazo lo tuyo de lo de tus grupos: las tareas, exámenes y eventos de un grupo llevan su nombre y su color.',
      'En Exámenes, tus exámenes y los de cada grupo salen por separado.',
      '✅ Las tareas de un grupo las marca cada uno: cuando terminas una, sale hecha solo para ti y a los demás les sigue saliendo pendiente.',
      '📅 En el calendario puedes elegir qué ver: todo, solo tu calendario o el de uno de tus grupos.',
    ],
  },
  {
    version: '1.8.1',
    changes: [
      'Arreglado el inicio de sesión en algunos móviles (sobre todo iPhone y Nocta instalada en la pantalla de inicio): elegías tu cuenta y no pasaba nada.',
      'Si el inicio de sesión no se completa, ahora Nocta te dice qué ha pasado en lugar de quedarse igual.',
    ],
  },
  {
    version: '1.8.0',
    changes: [
      '👥 Nuevo: grupos. Comparte un calendario con tu clase, tu familia o tus amigos: asignaturas, tareas, exámenes, eventos y notas.',
      'Crea uno en Ajustes → Grupos e invita con un código. Quien entra puede verlo todo y tú decides quién puede editar.',
      'Al apuntar algo, elige si es solo para ti o para uno de tus grupos.',
      'Los grupos están en la versión web (también en el móvil) con la sesión iniciada.',
    ],
  },
  {
    version: '1.7.0',
    changes: [
      '🎨 Más colores para tus asignaturas: ahora hay 24 para elegir.',
      'Y si ninguno te convence, pulsa el círculo de colores para elegir el que quieras.',
      '🗒️ Nuevo apartado Notas: apunta lo que quieras en notas de colores, con listas que puedes ir tachando, y fija arriba las importantes.',
    ],
  },
  {
    version: '1.6.0',
    changes: [
      '🎃 Cada año, del 26 de octubre al 1 de noviembre, Nocta se disfraza de Halloween: arañas, calabazas, fantasmas, murciélagos y algo de sangre. El 2 de noviembre vuelve a ser la de siempre.',
      'Si prefieres no verlo, puedes quitar la decoración ese año en Ajustes → Halloween.',
    ],
  },
  {
    version: '1.5.0',
    changes: [
      'Nuevo: recordatorios. Al añadir una tarea, un examen o un evento, elige cuándo quieres que Nocta te avise (hasta 3 avisos).',
      'Activa las notificaciones en Ajustes → Notificaciones. Con la sesión iniciada te llegan aunque Nocta esté cerrada; en iPhone, añade antes Nocta a la pantalla de inicio.',
      'App de escritorio: al cerrar la ventana, Nocta se queda junto al reloj para avisarte. Puedes hacer que se abra sola al iniciar Windows.',
    ],
  },
  {
    version: '1.4.1',
    changes: [
      'Más privacidad: al cerrar sesión se borra tu agenda de este dispositivo (sigue en tu cuenta) y nunca se mezcla con la de otra persona.',
      'Puedes borrar tu cuenta y todos tus datos desde Ajustes → Sincronización.',
      'Nueva página de Privacidad en Ajustes: qué se guarda, dónde y cómo borrarlo.',
      'Mejoras de seguridad en la web, en la sincronización y en la app de escritorio.',
    ],
  },
  {
    version: '1.4.0',
    changes: [
      'Nuevo: rachas de estudio. En Exámenes, pulsa "He estudiado hoy" debajo de un examen cada día que estudies para él.',
      'Verás cuántos días seguidos llevas estudiando, en general y en cada examen (🔥), y tus últimos 7 días.',
      'Nocta guarda tu mejor racha y te felicita al llegar a 3, 7, 14, 30 días… y cuando bates tu récord.',
      'Si no has estudiado hoy, te recuerda que aún puedes mantener la racha antes de medianoche.',
    ],
  },
  {
    version: '1.3.0',
    changes: [
      'Nuevo: eventos. Apunta cumpleaños, comidas, quedadas, citas con el médico o días importantes con el botón + (elige "Evento").',
      'Cada evento puede llevar hora, lugar y notas; los cumpleaños se repiten solos cada año y te dice cuántos cumple.',
      'Verás tus próximos eventos en Hoy, y cada día en Semana y en el Calendario.',
      'La Semana del móvil ahora enseña también el sábado y el domingo.',
      'Ya no hace falta tener asignaturas: puedes usar Nocta solo para tus planes.',
    ],
  },
  {
    version: '1.2.0',
    changes: [
      'Cuando Nocta se actualice, te enseñará qué ha cambiado, como ahora.',
      'Puedes volver a ver las novedades en Ajustes, abajo del todo.',
      'App de escritorio: te avisa cuando hay una versión nueva para descargar.',
      'App de escritorio: ahora se descarga en un .zip que incluye un desinstalador.',
    ],
  },
  {
    version: '1.1.1',
    changes: [
      'Al final de Ajustes puedes ver qué versión de Nocta tienes.',
      'En iPhone y iPad, el icono de la pantalla de inicio ahora es el de Nocta.',
    ],
  },
  {
    version: '1.1.0',
    changes: [
      'Nocta ya es una agenda para cualquier persona: empieza vacía y la adaptas a lo que estudies.',
      'Añade, edita y elimina tus asignaturas en Ajustes.',
      'Sincroniza el móvil y el ordenador iniciando sesión con Google (versión web).',
    ],
  },
  {
    version: '1.0.0',
    changes: [
      'Primera versión: apunta deberes y exámenes de cada asignatura.',
      'Pantallas Hoy, Semana, Calendario, Tablero y Exámenes.',
      'Copias de seguridad: exporta e importa tus datos desde Ajustes.',
      'App de escritorio para Windows.',
    ],
  },
];

/** Compara versiones "1.10.0" > "1.9.2": negativo si a < b, 0 si son iguales, positivo si a > b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

/** Entradas posteriores a `since` hasta `current` incluida, de la más nueva a la más antigua. */
export function releasesBetween(since: string | null, current: string): Release[] {
  return CHANGELOG.filter(
    (r) => compareVersions(r.version, current) <= 0 && (since === null || compareVersions(r.version, since) > 0),
  ).sort((a, b) => compareVersions(b.version, a.version));
}
