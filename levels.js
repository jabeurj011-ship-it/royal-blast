const WORLDS = [
  { id: "village", name: "القرية الملونة", range: [1, 2] },
  { id: "forest", name: "غابة الأسرار", range: [3, 4] }
];

const LEVELS = [
  {
    id: 1,
    world: "القرية الملونة",
    rows: 8,
    cols: 7,
    moves: 25,
    targets: { grass: 8 },
    layout: [
      [ 0, 1, 2, 3, 0, 1, 'grass'],
      [ 2, 3, 0, 1, 2, 3, 'grass'],
      [ 1, 2, 'grass', 'grass', 0, 1, 2],
      [ 3, 0, 'grass', 'grass', 2, 3, 0],
      [ 0, 1, 'grass', 'grass', 3, 0, 1],
      [ 2, 3, 0, 1, 2, 3, 2],
      [ 1, 2, 3, 0, 1, 2, 3],
      [ 3, 0, 1, 2, 3, 0, 1]
    ]
  },
  {
    id: 2,
    world: "القرية الملونة",
    rows: 8,
    cols: 7,
    moves: 24,
    targets: { grass: 10 },
    layout: [
      [-1, 0, 1, 2, 3, 0, -1],
      [ 1, 2, 'grass', 'grass', 'grass', 3, 0],
      [ 2, 3, 'grass', 'grass', 'grass', 0, 1],
      [ 3, 0, 1, 'grass', 2, 3, 2],
      [ 0, 1, 2, 'grass', 3, 0, 3],
      [ 1, 2, 'grass', 'grass', 'grass', 1, 0],
      [ 2, 3, 0, 1, 2, 3, 1],
      [-1, 0, 1, 2, 3, 0, -1]
    ]
  },
  {
    id: 3,
    world: "غابة الأسرار",
    rows: 8,
    cols: 7,
    moves: 24,
    targets: { grass: 12 },
    layout: [
      [ 0, 1, 'grass', 'grass', 'grass', 2, 3],
      [ 1, 2, 3, 0, 1, 2, 3],
      ['grass', 0, 1, 2, 3, 0, 'grass'],
      ['grass', 2, 3, 'grass', 1, 2, 'grass'],
      ['grass', 3, 0, 'grass', 2, 3, 'grass'],
      [ 0, 1, 2, 3, 0, 1, 2],
      [ 2, 3, 'grass', 'grass', 'grass', 3, 0],
      [ 1, 0, 2, 3, 1, 0, 2]
    ]
  },
  {
    id: 4,
    world: "غابة الأسرار",
    rows: 8,
    cols: 7,
    moves: 22,
    targets: { grass: 14 },
    layout: [
      [-1, -1, 'grass', 'grass', 'grass', -1, -1],
      [ 0, 'grass', 1, 2, 3, 'grass', 0],
      [ 1, 'grass', 2, 'grass', 0, 'grass', 1],
      [ 2, 3, 'grass', 'grass', 'grass', 2, 3],
      [ 3, 0, 'grass', 'grass', 'grass', 3, 0],
      [ 0, 'grass', 1, 2, 3, 'grass', 1],
      [ 1, 2, 3, 0, 1, 2, 3],
      [-1, -1, 0, 1, 2, -1, -1]
    ]
  }
];
