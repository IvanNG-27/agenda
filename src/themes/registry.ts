// Temas que se pueden elegir en Ajustes → Tema. Cada uno es una estética original inspirada en algo (un lugar, un
// deporte, un estilo de dibujo, una saga…): colores, letras, decoración y frases con guiños en texto. Sin logos,
// tipografías oficiales ni dibujos de personajes, que son de sus dueños.
import type { Theme } from '../data/types';

export type ThemeInfo = {
  id: Theme;
  name: string;
  /** Una línea para Ajustes */
  text: string;
  /** Valor de data-season en <html> (el tema neón reutiliza 'gta') */
  season: string;
  /** Color de la barra del navegador en el móvil */
  bar: string;
  /** Muestra para la tarjeta de Ajustes */
  preview: { bg: string; title: string; titleFont: string; titleColor: string; bar: string; btn: string; sample: string };
  /** Frases al terminar una tarea */
  done: string[];
  /** Frases en los estados vacíos */
  empty: string[];
  /** Deporte: deja elegir equipo */
  sport?: 'futbol' | 'basket';
};

export const THEMES: ThemeInfo[] = [
  {
    id: 'nocta',
    name: 'Nocta',
    text: 'El de siempre, con las decoraciones de Halloween y Navidad en sus fechas.',
    season: '',
    bar: '#0d0e12',
    preview: { bg: '#0d0e12', title: 'Hoy', titleFont: "'Space Grotesk', system-ui, sans-serif", titleColor: '#f2f3f7', bar: '#20232c', btn: '#d4f35a', sample: 'Hoy' },
    done: [],
    empty: [],
  },
  {
    id: 'neon',
    name: 'Atardecer neón',
    text: 'Noche de Miami: rosa neón, palmeras, sol a rayas y letras de cartel.',
    season: 'gta',
    bar: '#12071f',
    preview: { bg: 'radial-gradient(120% 70% at 50% 120%, rgba(255,120,80,.55), transparent 70%), linear-gradient(#12071f, #2a0f3a)', title: 'HOY', titleFont: "'Anton', sans-serif", titleColor: '#ffb347', bar: '#2a1442', btn: 'linear-gradient(135deg, #ff9a3c, #ff3d8b)', sample: 'HOY' },
    done: [],
    empty: [],
  },
  {
    id: 'sakura',
    name: 'Río de sakura',
    text: 'Calma japonesa: un río al anochecer, montañas en la niebla y pétalos de cerezo cayendo.',
    season: 'sakura',
    bar: '#101626',
    preview: { bg: 'linear-gradient(#1b2340, #101626)', title: 'Hoy', titleFont: "'Shippori Mincho', serif", titleColor: '#ffd9e2', bar: '#26304f', btn: '#f4a7b9', sample: '今日 · Hoy' },
    done: [
      'Como el agua del río: sin prisa, pero llega. Tarea terminada.',
      'Un pétalo menos en la rama. Respira.',
      'El samurái envaina la espada: hoy has cumplido.',
      'Paso a paso se cruza el puente. Bien hecho.',
      'La calma también termina tareas.',
    ],
    empty: ['El río fluye tranquilo. Nada pendiente.', 'Bajo los cerezos no hay prisa.', 'Ni una hoja se mueve. Disfruta la calma.'],
  },
  {
    id: 'futbol',
    name: 'Fútbol',
    text: 'Césped, cal y marcador. Con el escudo de tu equipo y guiños a las leyendas.',
    season: 'futbol',
    bar: '#06170d',
    preview: { bg: 'repeating-linear-gradient(90deg, #0b2416 0 18px, #0e2b1b 18px 36px)', title: 'HOY', titleFont: "'Bebas Neue', sans-serif", titleColor: '#ffffff', bar: '#173826', btn: '#ffffff', sample: 'HOY' },
    sport: 'futbol',
    done: [
      '¡Golazo! Ni Messi la habría colocado mejor.',
      'Una volea digna de Zidane. Tarea terminada.',
      'A la escuadra, como un libre directo de Roberto Carlos.',
      'Pase al hueco de Iniesta… ¡y gol!',
      'Regate de Maradona: ni la defensa la vio venir.',
      '¡Siuuu! Tarea a la red, con permiso de Cristiano.',
    ],
    empty: ['Portería a cero, como Casillas en sus mejores tardes.', 'Descanso en el vestuario: no hay tareas.', 'Más solo que Pelé en el área pequeña: nada pendiente.'],
  },
  {
    id: 'basket',
    name: 'Baloncesto',
    text: 'Parqué, líneas de pista y marcador. Con el escudo de tu equipo y guiños a las leyendas.',
    season: 'basket',
    bar: '#160d06',
    preview: { bg: 'repeating-linear-gradient(90deg, #2a1709 0 14px, #321c0b 14px 28px)', title: 'HOY', titleFont: "'Graduate', serif", titleColor: '#ff8a2a', bar: '#3c230f', btn: '#ff7a1a', sample: 'HOY' },
    sport: 'basket',
    done: [
      '¡Triple sobre la bocina! Tarea terminada.',
      'Mate de Jordan: volando hasta el aro.',
      'Un fadeaway de Kobe. Limpio.',
      'Asistencia de Magic y canasta. Hecho.',
      '¡Tapón de Gasol a la pereza!',
      'Bomba de Navarro: imposible pararla.',
    ],
    empty: ['Cancha vacía, marcador limpio.', 'Tiempo muerto: no hay nada pendiente.', 'Ni un rebote suelto. Todo recogido.'],
  },
  {
    id: 'anime',
    name: 'Anime',
    text: 'Viñetas de manga: papel claro, tinta negra, tramas, líneas de velocidad y botones de cómic.',
    season: 'anime',
    bar: '#fffaf0',
    preview: { bg: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,.12) 1px, transparent 1.5px) 0 0 / 7px 7px, #fffaf0', title: '¡HOY!', titleFont: "'Bangers', sans-serif", titleColor: '#141414', bar: '#ece4d6', btn: '#ff3b6b', sample: '¡HOY!' },
    done: [
      '¡Tu poder supera los 9000! Tarea completada.',
      '¡Kamehameha! Tarea fulminada.',
      '¡Nunca te rindas: ese es tu camino ninja! Hecho.',
      '¡Seré el rey de las tareas! (palabra de pirata)',
      '¡Plus Ultra! Un paso más hacia tu meta.',
      'Misión cumplida con estilo de protagonista.',
    ],
    empty: ['Capítulo de relleno: hoy no hay nada.', 'Más tranquilo que Totoro esperando el autobús.', 'Sin villanos a la vista. Descansa.'],
  },
  {
    id: 'motos',
    name: 'Motociclismo',
    text: 'Asfalto, pianos rojos y blancos y bandera a cuadros. Con guiños a los grandes pilotos.',
    season: 'motos',
    bar: '#101114',
    preview: { bg: 'linear-gradient(#17181c, #101114)', title: 'HOY', titleFont: "'Racing Sans One', sans-serif", titleColor: '#ffffff', bar: '#26282e', btn: '#e10600', sample: 'HOY' },
    done: [
      '¡Bandera a cuadros! Tarea terminada.',
      'Adelantamiento por dentro a lo Márquez. Hecho.',
      'Con el codo rozando el asfalto y a meta.',
      'Vuelta rápida digna del 46. ¡Grande, Rossi!',
      'Doce más una, como el gran Ángel Nieto.',
      'Por fuera y sin tocar el piano: estilo Lorenzo.',
    ],
    empty: ['Pit lane despejado: nada pendiente.', 'Bandera verde, pista libre.', 'Neumáticos en mantas: hoy toca descansar.'],
  },
  {
    id: 'magia',
    name: 'Escuela de magia',
    text: 'Castillo a la luz de las velas, oro y pergamino, con guiños a Harry Potter.',
    season: 'magia',
    bar: '#120c15',
    preview: { bg: 'radial-gradient(80% 60% at 50% 0%, rgba(255,190,90,.25), transparent 70%), #160f1a', title: 'Hoy', titleFont: "'Cinzel Decorative', serif", titleColor: '#e8c26a', bar: '#2a1d2f', btn: '#7f1d2a', sample: 'Hoy' },
    done: [
      '¡Hechizo completado! Diez puntos para tu casa.',
      'Travesura realizada.',
      'Ni Hermione lo habría hecho tan rápido.',
      'Dumbledore estaría orgulloso. Tarea terminada.',
      '¡Expelliarmus a la pereza!',
      'La lechuza ya ha entregado tu tarea.',
    ],
    empty: ['Ni una lechuza con deberes. Todo en orden.', 'El Gran Comedor está tranquilo esta noche.', 'Ni Snape encontraría nada pendiente.'],
  },
  {
    id: 'galaxia',
    name: 'Galaxia lejana',
    text: 'Hace mucho tiempo, en una galaxia muy lejana… Estrellas, hiperespacio y guiños a Star Wars.',
    season: 'galaxia',
    bar: '#03040a',
    preview: { bg: 'radial-gradient(1px 1px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 60%, #fff, transparent), radial-gradient(1px 1px at 40% 80%, #fff, transparent), #03040a', title: 'HOY', titleFont: "'Orbitron', sans-serif", titleColor: '#ffe81f', bar: '#14182a', btn: '#4fc3ff', sample: 'HOY' },
    done: [
      'Hecha la tarea está. Mucho has aprendido.',
      'Que la Fuerza te acompañe… a la siguiente.',
      'Salto al hiperespacio: tarea completada.',
      'R2 lo confirma: bip, bup. Terminada.',
      'Ni Han Solo la hizo en menos de doce pársecs.',
      'Un paso más lejos del Lado Oscuro de la pereza.',
    ],
    empty: ['Esta no es la tarea que buscas: no hay nada.', 'Silencio en la galaxia. Descansa, joven padawan.', 'Ni un caza a la vista. Todo en calma.'],
  },
  {
    id: 'reinos',
    name: 'Reinos de leyenda',
    text: 'Mapas antiguos, montañas brumosas y el brillo de un anillo, con guiños a El Señor de los Anillos.',
    season: 'reinos',
    bar: '#110d08',
    preview: { bg: 'radial-gradient(70% 60% at 50% 110%, rgba(214,160,60,.3), transparent 70%), #15110b', title: 'Hoy', titleFont: "'Uncial Antiqua', serif", titleColor: '#e3bf6a', bar: '#2c2417', btn: '#c99a3c', sample: 'Hoy' },
    done: [
      'Una tarea menos que llevar hasta Mordor.',
      '¡No puedes pasar!… sin terminarla. Hecho.',
      'Sam estaría orgulloso, señor Frodo.',
      'Mi tesoooro… terminado.',
      'Hasta la persona más pequeña puede cambiar el curso del futuro.',
      'El fuego de la Comarca te espera: tarea terminada.',
    ],
    empty: ['Nada pendiente: segundo desayuno en la Comarca.', 'Todo tranquilo en los Reinos.', 'No todos los que vagan están perdidos… y hoy no hay deberes.'],
  },
];

export const THEME_IDS = THEMES.map((t) => t.id);
export const themeInfo = (id: Theme): ThemeInfo => THEMES.find((t) => t.id === id) ?? THEMES[0];
export const pickPhrase = (list: string[]) => list[Math.floor(Math.random() * list.length)];
