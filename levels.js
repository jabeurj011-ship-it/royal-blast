const WORLD_DEFS = [
  { name: 'القرية الملونة', icon: '🏡', start: 1, end: 20, theme: 'village', boss: 'تنين اللهب' },
  { name: 'غابة الأسرار', icon: '🌳', start: 21, end: 40, theme: 'forest', boss: 'حارس الغابة' },
  { name: 'مملكة الجليد', icon: '❄️', start: 41, end: 60, theme: 'ice', boss: 'تنين الصقيع' },
  { name: 'بركان النار', icon: '🌋', start: 61, end: 80, theme: 'volcano', boss: 'عملاق الحمم' },
  { name: 'قلعة الساحر', icon: '🧙', start: 81, end: 100, theme: 'wizard', boss: 'الساحر الأسود' }
];

function worldForLevel(id) {
  return WORLD_DEFS.find(w => id >= w.start && id <= w.end) || WORLD_DEFS[0];
}

// 10 تخطيطات لعب مختلفة تتناوب وتتطور عبر المراحل.
// الخانة # تعني فراغاً ثابتاً، و G عشباً يجب إزالته.
const LEVEL_PATTERNS = [
  [".......",".......",".......",".......",".......",".......",".......","......."],
  ["...#...",".......",".......",".......",".......",".......",".......","...#..."],
  ["..###..",".#####.",".......",".......",".......",".......",".#####.","..###.."],
  [".......","..###..","..###..",".......",".......","..###..","..###..","......."],
  [".......",".#...#.",".......",".......",".......",".......",".#...#.","......."],
  ["..#.#..",".......",".......",".......",".......",".......",".......","..#.#.."],
  [".......",".......",".#####.",".......",".......",".#####.",".......","......."],
  ["...#...","..###..",".#####.",".......",".......",".#####.","..###..","...#..."],
  [".......",".......","##...##","##...##","##...##","##...##",".......","......."],
  ["#.....#",".#...#.","..#.#..","...#...","...#...","..#.#..",".#...#.","#.....#"]
];

function makeLevel(id) {
  const world = worldForLevel(id);
  const difficulty = Math.floor((id - 1) / 10);
  const isBoss = id % 10 === 0;
  const rows = 8, cols = 7;
  const patternIndex = (id - 1) % LEVEL_PATTERNS.length;
  const mask = LEVEL_PATTERNS[patternIndex];
  const layout = [];
  let pieceIndex = 0;

  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      if (mask[r][c] === '#') {
        row.push(-1);
        continue;
      }
      // توزيع ثابت لكنه مختلف لكل مرحلة، مع زيادة العشب تدريجياً.
      const seed = (id * 17 + r * 11 + c * 7 + patternIndex * 13) % 29;
      const grassThreshold = Math.min(11, 3 + Math.floor(id / 13));
      const grass = seed < grassThreshold && ((r + c + id) % 3 !== 0);
      row.push(grass ? 'grass' : ((id * 3 + r * 5 + c * 2 + pieceIndex++) % 4));
    }
    layout.push(row);
  }

  const grassCount = layout.flat().filter(v => v === 'grass').length;
  // ضمان وجود هدف قابل للتحقيق حتى في التخطيطات الصغيرة.
  if (grassCount < 5) {
    let placed = 0;
    for (let r = 0; r < rows && placed < 5; r++) {
      for (let c = 0; c < cols && placed < 5; c++) {
        if (layout[r][c] !== -1 && layout[r][c] !== 'grass' && (r + c + id) % 2 === 0) {
          layout[r][c] = 'grass';
          placed++;
        }
      }
    }
  }

  const finalGrass = layout.flat().filter(v => v === 'grass').length;
  const moves = Math.max(14, 27 - difficulty - (patternIndex % 3));
  const targets = isBoss
    ? { boss: 20 + difficulty * 3, grass: Math.max(4, Math.floor(finalGrass * 0.35)) }
    : { grass: Math.min(finalGrass, 5 + Math.floor(id / 7) + (patternIndex % 3)) };

  return {
    id, world: world.name, worldIcon: world.icon, theme: world.theme,
    rows, cols, moves, targets, isBoss, bossName: world.boss,
    layout, pattern: patternIndex + 1
  };
}

const LEVELS = [
  {
    id: 1, world: 'القرية الملونة', worldIcon: '🏡', theme: 'village', rows: 8, cols: 7, moves: 25,
    targets: { grass: 8 }, isBoss: false,
    layout: [
      [0,1,2,3,0,1,'grass'], [2,3,0,1,2,3,'grass'],
      [1,2,'grass','grass',0,1,2], [3,0,'grass','grass',2,3,0],
      [0,1,'grass','grass',3,0,1], [2,3,0,1,2,3,2],
      [1,2,3,0,1,2,3], [3,0,1,2,3,0,1]
    ]
  },
  {
    id: 2, world: 'القرية الملونة', worldIcon: '🏡', theme: 'village', rows: 8, cols: 7, moves: 22,
    targets: { grass: 10 }, isBoss: false,
    layout: [
      [-1,0,1,2,3,0,-1], [1,2,'grass','grass','grass',3,0],
      [2,3,'grass','grass','grass',0,1], [3,0,1,'grass',2,3,2],
      [0,1,2,'grass',3,0,3], [1,2,'grass','grass','grass',1,0],
      [2,3,0,1,2,3,1], [-1,0,1,2,3,0,-1]
    ]
  }
];

for (let id = 3; id <= 100; id++) LEVELS.push(makeLevel(id));
