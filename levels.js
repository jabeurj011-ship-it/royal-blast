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
    world: "غابة الأسرار",
    rows: 8,
    cols: 7,
    moves: 22,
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
  }
];
