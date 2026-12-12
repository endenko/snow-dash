// Level definition — built programmatically to avoid hand-counting errors.
(function (global) {
  const TILE = 40;
  const COLS = 100;
  const ROWS = 14;

  function makeBlank(cols, rows) {
    return Array.from({ length: rows }, () => Array(cols).fill('.'));
  }

  function put(tiles, r, c, ch) {
    if (r >= 0 && r < tiles.length && c >= 0 && c < tiles[0].length) tiles[r][c] = ch;
  }

  function buildLevel() {
    const tiles = makeBlank(COLS, ROWS);

    // ground: cols 0..42 snow, 43..45 pit (120px — comfortably clearable with a full jump), 46..99 snow
    for (let c = 0; c < COLS; c++) {
      const inPit = c >= 43 && c <= 45;
      if (!inPit) {
        put(tiles, 12, c, '#');
        put(tiles, 13, c, '#');
      }
    }

    // ice patch on ground (cols 64..76)
    for (let c = 64; c <= 76; c++) {
      put(tiles, 12, c, '~');
      put(tiles, 13, c, '~');
    }

    // spikes sitting above ground (row 11)
    const spikes = [[29, 11], [31, 11], [87, 11]];
    spikes.forEach(([c, r]) => put(tiles, r, c, '^'));

    // floating platforms
    const platforms = [
      { row: 9, from: 13, to: 18 },
      { row: 9, from: 33, to: 38 },
      { row: 7, from: 55, to: 59 },
      { row: 9, from: 80, to: 84 },
    ];
    platforms.forEach(({ row, from, to }) => {
      for (let c = from; c <= to; c++) put(tiles, row, c, '#');
    });

    // stars — grounded row 11 (run through them) + airborne rows 7-9 (jump to reach)
    const stars = [
      [8, 11], [24, 11], [66, 11], [94, 11],
      [15, 8], [33, 7], [45, 8], [57, 8], [72, 9], [88, 9],
    ];
    stars.forEach(([c, r]) => put(tiles, r, c, '*'));

    // player spawn + goal flag
    put(tiles, 10, 3, 'H');
    put(tiles, 9, 93, 'F');

    const penguins = [
      { colStart: 53, colEnd: 62, groundRow: 12 },
      { colStart: 82, colEnd: 89, groundRow: 12 },
    ];

    return {
      tiles,
      cols: COLS,
      rows: ROWS,
      tile: TILE,
      stars,
      spikes,
      penguins,
      totalStars: stars.length,
    };
  }

  global.GD = global.GD || {};
  global.GD.level = buildLevel();
  global.GD.LEVEL = global.GD.level;
  global.GD.TILE = TILE;
  global.GD.COLS = COLS;
  global.GD.ROWS = ROWS;
})(typeof window !== 'undefined' ? window : globalThis);
