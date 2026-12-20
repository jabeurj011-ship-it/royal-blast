const LEVELS = [
  {
    id: 1,
    rows: 8,
    cols: 7,
    moves: 25,
    targets: { grass: 8, safe: 4 },
    layout: [
      ['safe2','safe2', 0, 1, 2, 3, 'grass'],
      ['safe2','safe2', 0, 1, 2, 3, 'grass'],
      [ 0, 1, 'grass', 'grass', 2, 3, 0],
      [ 1, 2, 'grass', 'grass', 3, 0, 1],
      [ 2, 3, 'grass', 'grass', 2, 3, 0],
      [ 3, 0, 1, 2, 3, 0, 1],
      [ 0, 1, 2, 3, 0, 1, 2],
      [ 1, 2, 3, 0, 1, 2, 3]
    ]
  },
  {
    id: 2,
    rows: 8,
    cols: 7,
    moves: 22,
    targets: { safe: 6, grass: 10 },
    layout: [
      [-1, 0, 'safe2', 'safe2', 'safe2', 1, -1],
      [ 0, 1, 'grass', 'grass', 'grass', 2, 3],
      [ 1, 2, 'grass', 'grass', 'grass', 3, 0],
      [ 2, 3, 'safe2', 1, 'safe2', 0, 1],
      [ 3, 0, 1, 'grass', 2, 3, 2],
      [ 0, 1, 'grass', 'grass', 'grass', 0, 3],
      [ 1, 2, 3, 0, 1, 2, 0],
      [-1, 0, 1, 'safe2', 2, 3, -1]
    ]
  }
];
