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

function makeLevel(id) {
  const world = worldForLevel(id);
  const difficulty = Math.floor((id - 1) / 10);
  const isBoss = id % 10 === 0;
  const rows = 8, cols = 7;
  const layout = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      // Grass patches become denser as the campaign advances.
      const patch = ((r * 7 + c * 3 + id) % Math.max(4, 11 - Math.floor(id / 18))) === 0;
      row.push(patch ? 'grass' : (r * 3 + c * 2 + id) % 4);
    }
    layout.push(row);
  }
  const grassCount = layout.flat().filter(v => v === 'grass').length;
  const moves = Math.max(14, 25 - difficulty);
  const targets = isBoss
    ? { boss: 22 + Math.floor(id / 10) * 2, grass: Math.max(5, Math.floor(grassCount * 0.28)) }
    : { grass: Math.min(grassCount, 7 + Math.floor(id / 8)) };
  return {
    id, world: world.name, worldIcon: world.icon, theme: world.theme,
    rows, cols, moves, targets, isBoss, bossName: world.boss,
    layout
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
