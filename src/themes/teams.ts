// Equipos para los temas de fútbol y baloncesto. No usamos sus escudos (son marcas registradas): Nocta dibuja un
// escudo propio con los colores del club y sus siglas.

export type Team = { id: string; name: string; short: string; c1: string; c2: string; group: 'España' | 'Europa' };

const t = (group: Team['group']) => (id: string, name: string, short: string, c1: string, c2: string): Team => ({ id, name, short, c1, c2, group });
const es = t('España');
const eu = t('Europa');

export const FOOTBALL: Team[] = [
  es('real-madrid', 'Real Madrid', 'RMA', '#ffffff', '#febe10'),
  es('barcelona', 'FC Barcelona', 'FCB', '#a50044', '#004d98'),
  es('atletico', 'Atlético de Madrid', 'ATM', '#cb3524', '#ffffff'),
  es('athletic', 'Athletic Club', 'ATH', '#ee2523', '#ffffff'),
  es('real-sociedad', 'Real Sociedad', 'RSO', '#0067b1', '#ffffff'),
  es('betis', 'Real Betis', 'BET', '#00954c', '#ffffff'),
  es('sevilla', 'Sevilla FC', 'SEV', '#ffffff', '#d81920'),
  es('valencia', 'Valencia CF', 'VCF', '#ffffff', '#ee7203'),
  es('villarreal', 'Villarreal CF', 'VIL', '#ffe667', '#005187'),
  es('celta', 'RC Celta', 'CEL', '#8ac3ee', '#ffffff'),
  es('osasuna', 'CA Osasuna', 'OSA', '#d91a21', '#0a346f'),
  es('getafe', 'Getafe CF', 'GET', '#004fa3', '#ffffff'),
  es('rayo', 'Rayo Vallecano', 'RAY', '#ffffff', '#e53027'),
  es('mallorca', 'RCD Mallorca', 'MLL', '#e20613', '#000000'),
  es('girona', 'Girona FC', 'GIR', '#cd2534', '#ffffff'),
  es('espanyol', 'RCD Espanyol', 'ESP', '#007fc8', '#ffffff'),
  es('alaves', 'Deportivo Alavés', 'ALA', '#0761af', '#ffffff'),
  es('levante', 'Levante UD', 'LEV', '#b4053f', '#004a8f'),
  es('elche', 'Elche CF', 'ELC', '#ffffff', '#05642c'),
  es('oviedo', 'Real Oviedo', 'OVI', '#0a4e9c', '#ffffff'),
  es('las-palmas', 'UD Las Palmas', 'LPA', '#ffe400', '#0055a4'),
  es('valladolid', 'Real Valladolid', 'VLL', '#5c2482', '#ffffff'),
  es('deportivo', 'RC Deportivo', 'DEP', '#0060a8', '#ffffff'),
  es('zaragoza', 'Real Zaragoza', 'ZAR', '#ffffff', '#0a4ca3'),
  es('malaga', 'Málaga CF', 'MAL', '#0083c5', '#ffffff'),
  es('sporting', 'Real Sporting', 'SPO', '#e30613', '#ffffff'),
  es('racing', 'Racing de Santander', 'RAC', '#009e49', '#ffffff'),
  es('cadiz', 'Cádiz CF', 'CAD', '#ffe500', '#0045a5'),
  es('granada', 'Granada CF', 'GRA', '#c8102e', '#ffffff'),
  es('almeria', 'UD Almería', 'ALM', '#ee1119', '#ffffff'),
  es('leganes', 'CD Leganés', 'LEG', '#005bab', '#ffffff'),
  es('tenerife', 'CD Tenerife', 'TEN', '#ffffff', '#0057a8'),
  eu('man-city', 'Manchester City', 'MCI', '#6cabdd', '#ffffff'),
  eu('man-united', 'Manchester United', 'MUN', '#da291c', '#000000'),
  eu('liverpool', 'Liverpool FC', 'LIV', '#c8102e', '#00b2a9'),
  eu('arsenal', 'Arsenal FC', 'ARS', '#ef0107', '#ffffff'),
  eu('chelsea', 'Chelsea FC', 'CHE', '#034694', '#ffffff'),
  eu('tottenham', 'Tottenham Hotspur', 'TOT', '#ffffff', '#132257'),
  eu('newcastle', 'Newcastle United', 'NEW', '#000000', '#ffffff'),
  eu('bayern', 'Bayern de Múnich', 'BAY', '#dc052d', '#0066b2'),
  eu('dortmund', 'Borussia Dortmund', 'BVB', '#fde100', '#000000'),
  eu('leverkusen', 'Bayer Leverkusen', 'B04', '#e32221', '#000000'),
  eu('psg', 'Paris Saint-Germain', 'PSG', '#004170', '#da291c'),
  eu('marseille', 'Olympique de Marsella', 'OM', '#2faee0', '#ffffff'),
  eu('juventus', 'Juventus', 'JUV', '#000000', '#ffffff'),
  eu('inter', 'Inter de Milán', 'INT', '#0068a8', '#000000'),
  eu('milan', 'AC Milan', 'MIL', '#fb090b', '#000000'),
  eu('napoli', 'SSC Napoli', 'NAP', '#12a0d7', '#ffffff'),
  eu('roma', 'AS Roma', 'ROM', '#8e1f2f', '#f0bc42'),
  eu('ajax', 'Ajax', 'AJA', '#d2122e', '#ffffff'),
  eu('psv', 'PSV Eindhoven', 'PSV', '#ed1c24', '#ffffff'),
  eu('benfica', 'SL Benfica', 'SLB', '#e83030', '#ffffff'),
  eu('porto', 'FC Oporto', 'FCP', '#003893', '#ffffff'),
  eu('sporting-cp', 'Sporting de Portugal', 'SCP', '#008057', '#ffffff'),
  eu('celtic', 'Celtic FC', 'CFC', '#018749', '#ffffff'),
  eu('galatasaray', 'Galatasaray', 'GAL', '#a90432', '#fdb912'),
  eu('fenerbahce', 'Fenerbahçe', 'FEN', '#0d1e57', '#ffed00'),
];

export const BASKET: Team[] = [
  es('real-madrid', 'Real Madrid', 'RMA', '#ffffff', '#5b2d86'),
  es('barcelona', 'FC Barcelona', 'FCB', '#a50044', '#004d98'),
  es('baskonia', 'Baskonia', 'BKN', '#0b2a5b', '#c8102e'),
  es('unicaja', 'Unicaja', 'UNI', '#009245', '#6c1f80'),
  es('valencia', 'Valencia Basket', 'VBC', '#f08c00', '#000000'),
  es('joventut', 'Joventut Badalona', 'JOV', '#00843d', '#000000'),
  es('gran-canaria', 'Gran Canaria', 'GCA', '#ffe400', '#0055a4'),
  es('tenerife', 'La Laguna Tenerife', 'TEN', '#1d1d1b', '#ffcc00'),
  es('zaragoza', 'Casademont Zaragoza', 'ZAR', '#e30613', '#0a3c88'),
  es('murcia', 'UCAM Murcia', 'MUR', '#c8102e', '#ffffff'),
  es('manresa', 'BAXI Manresa', 'MAN', '#e4032e', '#000000'),
  es('bilbao', 'Bilbao Basket', 'BIL', '#000000', '#ffffff'),
  es('breogan', 'Río Breogán', 'BRE', '#45b6e6', '#ffffff'),
  es('granada', 'Covirán Granada', 'GRA', '#c8102e', '#ffffff'),
  es('girona', 'Bàsquet Girona', 'GIR', '#e30613', '#ffffff'),
  es('andorra', 'MoraBanc Andorra', 'AND', '#2c3e8f', '#ffd200'),
  es('obradoiro', 'Obradoiro', 'OBR', '#00296b', '#ffffff'),
  es('lleida', 'Força Lleida', 'LLE', '#00a0e2', '#ffffff'),
  eu('olympiacos', 'Olympiacos', 'OLY', '#e2001a', '#ffffff'),
  eu('panathinaikos', 'Panathinaikos', 'PAO', '#007841', '#ffffff'),
  eu('fenerbahce', 'Fenerbahçe', 'FEN', '#0d1e57', '#ffed00'),
  eu('efes', 'Anadolu Efes', 'EFS', '#00457c', '#ffffff'),
  eu('maccabi', 'Maccabi Tel Aviv', 'MTA', '#ffd600', '#0038b8'),
  eu('partizan', 'Partizan', 'PAR', '#000000', '#ffffff'),
  eu('zvezda', 'Estrella Roja', 'CZV', '#e30613', '#ffffff'),
  eu('zalgiris', 'Žalgiris Kaunas', 'ZAL', '#006233', '#ffffff'),
  eu('monaco', 'AS Mónaco', 'ASM', '#e30613', '#ffffff'),
  eu('bayern', 'Bayern de Múnich', 'BAY', '#dc052d', '#0066b2'),
  eu('virtus', 'Virtus Bolonia', 'VIR', '#000000', '#ffffff'),
  eu('milano', 'Olimpia Milán', 'OLI', '#e30613', '#ffffff'),
  eu('asvel', 'ASVEL', 'ASV', '#000000', '#c8a45a'),
  eu('paris', 'Paris Basketball', 'PBA', '#0a1f44', '#e30613'),
  eu('alba', 'Alba Berlín', 'ALB', '#ffe600', '#0055a4'),
  eu('dubai', 'Dubai Basketball', 'DUB', '#000000', '#c8a45a'),
];

export const teamOf = (sport: 'futbol' | 'basket', id?: string) => (sport === 'futbol' ? FOOTBALL : BASKET).find((x) => x.id === id);

/** Negro o blanco, lo que se lea mejor sobre un color. */
export function inkFor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#111111' : '#ffffff';
}
