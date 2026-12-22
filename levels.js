const LEVELS = [
  {
    id: 1,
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
  },
  {
    id: 3,
    rows: 8,
    cols: 8,
    moves: 28,
    targets: { grass: 12 },
    layout: [
      [ 0, 1, 2, 3, 0, 1, 2, 3],
      [ 1, 'grass', 'grass', 0, 1, 'grass', 'grass', 2],
      [ 2, 'grass', 3, 1, 2, 0, 'grass', 3],
      [ 3, 0, 1, 'grass', 'grass', 2, 3, 0],
      [ 0, 1, 2, 'grass', 'grass', 3, 0, 1],
      [ 1, 'grass', 3, 0, 1, 2, 'grass', 2],
      [ 2, 'grass', 'grass', 1, 2, 'grass', 'grass', 3],
      [ 3, 0, 1, 2, 3, 0, 1, 2]
    ]
  },
  {
    id: 4,
    rows: 8,
    cols: 7,
    moves: 20,
    targets: { grass: 14 },
    layout: [
      [-1, -1, 0, 1, 2, -1, -1],
      [-1, 2, 'grass', 'grass', 'grass', 3, -1],
      [ 0, 'grass', 'grass', 1, 'grass', 'grass', 2],
      [ 1, 'grass', 2, 3, 0, 'grass', 3],
      [ 2, 'grass', 0, 1, 2, 'grass', 0],
      [ 3, 'grass', 'grass', 2, 'grass', 'grass', 1],
      [-1, 0, 'grass', 'grass', 'grass', 1, -1],
      [-1, -1, 3, 0, 1, -1, -1]
    ]
  },
  {
    id: 5,
    rows: 9,
    cols: 8,
    moves: 30,
    targets: { grass: 16 },
    layout: [
      [ 0, 1, 2, 3, 0, 1, 2, 3],
      [ 1, 2, 'grass', 0, 1, 'grass', 3, 0],
      [ 2, 'grass', 'grass', 1, 2, 'grass', 'grass', 1],
      [ 3, 0, 1, 'grass', 'grass', 2, 3, 2],
      [ 0, 1, 2, 'grass', 'grass', 3, 0, 3],
      [ 1, 2, 3, 'grass', 'grass', 0, 1, 0],
      [ 2, 'grass', 'grass', 1, 2, 'grass', 'grass', 1],
      [ 3, 0, 'grass', 2, 3, 'grass', 0, 2],
      [ 0, 1, 2, 3, 0, 1, 2, 3]
    ]
  }
];
