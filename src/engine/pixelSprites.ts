import type { AnimalKind } from '../types/birthday';

/**
 * Hand-crafted crisp pixel-art sprite matrices.
 * '.' = transparent, 'k' = dark plum-ink outline (#2D233D)
 */

export interface PixelSprite {
  grid: string[];
  palette: Record<string, string>;
}

const INK = '#2D233D';

function buildAnimal(
  kind: AnimalKind,
  blink: boolean,
  wave: boolean
): PixelSprite {
  const eye = blink ? '-' : 'e';
  if (kind === 'shiba') {
    const pawRow = wave
      ? '...kooommmmoook.'
      : '..koommmmmmook..';
    return {
      palette: {
        k: INK,
        o: '#F4A24E', // warm shiba orange
        d: '#D98032', // shadow orange
        m: '#FFF5E0', // cream muzzle & belly
        p: '#FF85A1', // rosy blush
        e: INK,
        '-': '#8A5226',
        n: '#3B2822', // nose
        h: '#FF5C8A', // party hat
        g: '#FFD166', // hat stripe/pom
        w: '#FFFFFF',
      },
      grid: [
        '.......gg.......',
        '......khhk......',
        '.....kghhgk.....',
        '..kk.khhhhk.kk..',
        '.kookkkkkkkkook.',
        '.kooomoooooomok.',
        '.koodmooooomdok.',
        '.kooooommmmoook.',
        '.kooo' + eye + 'momm' + eye + 'oook.'.slice(0, 0) + '',
        '.kooommnmmooook.',
        '.kopoommmmopook.',
        '..koommmmmmmok..',
        pawRow,
        '..kommmmmmmmok..',
        '..koommmmmmoook.'.slice(0, 16),
        '...kdooooooodk..',
        '...kmmk..kmmk...',
        '....kk....kk....',
      ],
    };
  }

  // Build clean 16-wide rows explicitly for every animal to guarantee zero misalignment
  if (kind === 'cat') {
    return {
      palette: {
        k: INK,
        w: '#FFF9F2',
        c: '#F6E2D5',
        r: '#F2A38C', // calico ear patch
        p: '#FF8EB0', // blush & nose
        e: INK,
        '-': '#8A6F72',
        h: '#45C4B0', // mint party hat
        g: '#FFE066',
      },
      grid: [
        '.......gg.......',
        '......khhk......',
        '..kk.kghhgk.kk..',
        '.krwk.khhk.kwrk.',
        '.krrwkkkkkkwrrk.',
        '.kwwwwwwwwwwwwk.',
        '.kwwrwwwwwwrwwk.',
        '.kwwwwwwwwwwwwk.',
        `.kww${eye}wwwwww${eye}wwk.`,
        '.kwwwwwppwwwwwk.',
        '.kcpwwwwwwwwpck.',
        '..kwwwwwwwwwwk..',
        wave ? '.kwwkwwwwwwkwwk.' : '..kcwwwwwwwwck..',
        '..kwwcwwwwcwwk..',
        '..kwwwwwwwwwwk..',
        '...kccwwwwcck...',
        '...kwwk..kwwk...',
        '....kk....kk....',
      ],
    };
  }

  if (kind === 'bunny') {
    return {
      palette: {
        k: INK,
        w: '#FFF8FB',
        i: '#FFC2D6', // inner ear
        s: '#F2DFE6', // soft shadow
        p: '#FF85A1',
        e: INK,
        '-': '#9C6D7E',
        h: '#FFD166', // butter yellow hat
        g: '#FF5C8A',
      },
      grid: [
        '...kk..gg..kk...',
        '..kwwkghhgkwwk..',
        '..kwiwkhhkwiwk..',
        '..kwiwkhhkwiwk..',
        '..kwiwkkkkwiwk..',
        '..kwwwwwwwwwwk..',
        '.kwwwwwwwwwwwwk.',
        '.kwwwwwwwwwwwwk.',
        `.kww${eye}wwwwww${eye}wwk.`,
        '.kwwwwwppwwwwwk.',
        '.kwpwwwwwwwwpwk.',
        '..kswwwwwwwwsk..',
        wave ? '.kwwkwwwwwwkwwk.' : '..kwwwwwwwwwwk..',
        '..kwwswwwwswwk..',
        '..kwwwwwwwwwwk..',
        '...ksswwwwssk...',
        '...kwwk..kwwk...',
        '....kk....kk....',
      ],
    };
  }

  if (kind === 'bear') {
    return {
      palette: {
        k: INK,
        b: '#C08253', // caramel fur
        d: '#9E643B', // shade
        m: '#FBE5C8', // cream muzzle/belly
        p: '#FF8E9E',
        n: '#3B2822',
        e: INK,
        '-': '#663D22',
        h: '#7B8BFF', // periwinkle hat
        g: '#FFE066',
      },
    grid: [
        '.......gg.......',
        '..kkk.khhk.kkk..',
        '.kbbbkghhgkbbbk.',
        '.kbdwkkkkkkwdbk.'.replace(/w/g, 'b'),
        '..kkbbbbbbbbkk..',
        '.kbbbbbbbbbbbbk.',
        '.kbbdbbbbbbdbbk.',
        '.kbbbbmmmmbbbbk.',
        `.kbb${eye}bmmmmb${eye}bbk.`,
        '.kbbbbmnmmbbbbk.',
        '.kbpbbmmmmbbpbk.',
        '..kdbbbbbbbbdk..',
        wave ? '.kbbkbmmmmbkbbk.' : '..kbbkmmmmkbbk..',
        '..kbbbmmmmbbbk..',
        '..kbbbmmmmbbbk..',
        '...kddbbbbddk...',
        '...kbbk..kbbk...',
        '....kk....kk....',
      ],
    };
  }

  // duck
  return {
    palette: {
      k: INK,
      y: '#FFE04D',
      s: '#F2BC29',
      w: '#FFF8BF',
      o: '#FF842B', // bill & feet
      p: '#FF85A1',
      e: INK,
      '-': '#9C7310',
      h: '#FF6B93',
      g: '#FFFFFF',
    },
    grid: [
      '.......gg.......',
      '......khhk......',
      '.....kghhgk.....',
      '....kkhhhhkk....',
      '...kyyyyyyyyk...',
      '..kyyyyyyyyyyk..',
      '..kyywwwwwwyyk..',
      '..kyyyyyyyyyyk..',
      `..kyy${eye}yyyy${eye}yyk..`,
      '..kyyyyoooyyyk..',
      '..kypyooooopyk..',
      '..ksyyyyyyyyyk..',
      wave ? '.kyykyywwyykyyk.' : '..kkyyywwyyyykk.',
      '..ksyyyywwyyysk.',
      '...kyyyyyyyyyk..',
      '...kssyyyysssk..'.slice(0, 16),
      '...kook..kook...',
      '....kk....kk....',
    ],
  };
}

// Fix shiba row alignment cleanly (guarantee every row is exactly 16 chars)
export function getAnimalSprite(kind: AnimalKind, blink: boolean, wave: boolean): PixelSprite {
  if (kind === 'shiba') {
    const eye = blink ? '-' : 'e';
    return {
      palette: {
        k: INK,
        o: '#F4A24E',
        d: '#D98032',
        m: '#FFF5E0',
        p: '#FF85A1',
        e: INK,
        '-': '#8A5226',
        n: '#3B2822',
        h: '#FF5C8A',
        g: '#FFD166',
      },
      grid: [
        '.......gg.......',
        '......khhk......',
        '..kk.kghhgk.kk..',
        '.kmmk.khhk.kmmk.',
        '.koookkkkkkoook.',
        '.kooomoooooomok.',
        '.koodmooooomdok.',
        '.kooooommmmoook.',
        `.koo${eye}ommmmo${eye}ook.`,
        '.kooommnnmmmoook'.slice(0, 16),
        '.kopoommmmopook.',
        '..koommmmmmmok..',
        wave ? '.koomkmmmmkmoook'.slice(0, 16) : '..koommmmmmmok..',
        '..kommmmmmmmok..',
        '..koommmmmmmok..',
        '...kdooooooodk..',
        '...kmmk..kmmk...',
        '....kk....kk....',
      ],
    };
  }
  return buildAnimal(kind, blink, wave);
}

// 24x20 charming strawberry cream birthday cake
export const CAKE_SPRITE: PixelSprite = {
  palette: {
    k: INK,
    w: '#FFFDF7', // cream frosting
    c: '#FFE6D5', // cream shade
    s: '#FF5C8A', // strawberry red
    r: '#FF9EBB', // pink icing / stripe
    b: '#FFD99B', // sponge cake
    d: '#E8B374', // sponge shade
    p: '#CBEBFF', // plate light
    q: '#96C9EB', // plate shade
    g: '#62C767', // leaf
    y: '#FFE066', // candle stripe / yellow
  },
  grid: [
    '........................',
    '........................',
    '....s...k...k...k...s...',
    '...sgs.kyk.kyk.kyk.sgs..',
    '..kkkkkkykkkykkkykkkkk..',
    '..kwwwwkwwkwwkwwkwwwwk..',
    '..kwwwwkrrkrrkrrkwwwwk..',
    '..kwwwwwwwwwwwwwwwwwwk..',
    '..kwwwwwswwswwswwwwwwk..',
    '..krrrrrrrrrrrrrrrrrrk..',
    '..kcrrccrrccrrccrrccrk..',
    '..kbbbbbbbbbbbbbbbbbbk..',
    '..kbbdbbbbdbbbbdbbbdbk..',
    '..kwwwwwwwwwwwwwwwwwwk..',
    '.kkrrrrrrrrrrrrrrrrrrkk.',
    '.kbbdbbbbbbbbbbbbbbdbbk.',
    '.kbbbbbbbbbbbbbbbbbbbbk.',
    '.kppppppppppppppppppppk.',
    '..kqqqqqqqqqqqqqqqqqqk..',
    '...kkkkkkkkkkkkkkkkkk...',
  ],
};

// 14x14 cute gift box
export function getGiftSprite(variant: 0 | 1 | 2): PixelSprite {
  const schemes = [
    { box: '#FF6B93', shade: '#E04672', rib: '#FFE066' }, // berry + butter
    { box: '#5CC9F5', shade: '#3CA4D4', rib: '#FFFFFF' }, // sky + cream
    { box: '#FFD166', shade: '#E8AE38', rib: '#FF5C8A' }, // butter + pink
  ];
  const s = schemes[variant];
  return {
    palette: {
      k: INK,
      b: s.box,
      d: s.shade,
      r: s.rib,
    },
    grid: [
      '..kk......kk..',
      '.krrk.kk.krrk.',
      '.krrrkrrkrrrk.',
      '..kkkkkkkkkk..',
      '.kbbbbrrbbbbk.',
      '.kbbbbrrbbbbk.',
      '.kddddrrddddk.',
      '..kbbbrrbbbk..',
      '..krrrrrrrrk..',
      '..kbbbrrbbbk..',
      '..kbbbrrbbbk..',
      '..kdddrrdddk..',
      '..kdddrrdddk..',
      '...kkkkkkkk...',
    ],
  };
}

// 10x10 collectible cupcake / heart / strawberry / star
export const HEART_SPRITE: PixelSprite = {
  palette: { k: INK, r: '#FF5C8A', l: '#FF9EBB', w: '#FFFFFF' },
  grid: [
    '.kk..kk.',
    'krwkkrk.',
    'krrkrrrk',
    'krrrrrrk',
    '.krrrrk.',
    '..krrk..',
    '...kk...',
  ],
};

export const STAR_SPRITE: PixelSprite = {
  palette: { k: INK, y: '#FFE066', o: '#F7A928', w: '#FFFFFF' },
  grid: [
    '...kk...',
    '..kwwk..',
    'kkkwwkkk',
    'koyyyyok',
    '.koyyok.',
    '.koyyok.',
    'kok..kok',
    'kk....kk',
  ],
};

export const CUPCAKE_SPRITE: PixelSprite = {
  palette: { k: INK, s: '#FF5C8A', w: '#FFFDF7', r: '#FF9EBB', b: '#F4B878', d: '#D69452' },
  grid: [
    '...kk...',
    '..kssk..',
    '.kwwwwk.',
    'kwwrrwwk',
    'krrrrrrk',
    '.kbbbbk.',
    '.kbdbdk.',
    '..kkkk..',
  ],
};

export const NOTE_SPRITE: PixelSprite = {
  palette: { k: INK, m: '#FF5C8A', h: '#FFD166' },
  grid: [
    '....kkkk',
    '....khhk',
    '....kmmk',
    '....k..k',
    '..kkk..k',
    '.kmmk.kk',
    '.kmmkkmm',
    '..kk..kk',
  ],
};

export const CLOVER_SPRITE: PixelSprite = {
  palette: { k: INK, g: '#5DD481', l: '#A3F0B5', d: '#3CA35E' },
  grid: [
    '.kk..kk.',
    'kglkkggk',
    'kggkkggk',
    '.kkddkk.',
    'kggkkggk',
    'kggkkgdk',
    '.kkdkkk.',
    '...k....',
  ],
};

export const CROWN_SPRITE: PixelSprite = {
  palette: { k: INK, y: '#FFE066', o: '#F2A922', r: '#FF5C8A', b: '#5CC9F5' },
  grid: [
    'k..kk..k',
    'kykkykyk',
    'kyyyyoyk',
    'kyrybyok',
    'kyoooooy',
    '.kkkkkk.',
  ],
};

export const STRAWBERRY_HAT_SPRITE: PixelSprite = {
  palette: { k: INK, r: '#FF5C8A', d: '#E03D6C', w: '#FFF5B8', g: '#62C767' },
  grid: [
    '..kggk..',
    '.kgkkgk.',
    '.krrrrk.',
    'krwrrwrk',
    'krrrrdrk',
    '.krwdrk.',
    '..kkkk..',
  ],
};

export const FLOWER_HAT_SPRITE: PixelSprite = {
  palette: { k: INK, w: '#FFFFFF', y: '#FFE066', o: '#F59E0B', g: '#62C767' },
  grid: [
    '..kkkk..',
    '.kwwwwk.',
    'kwwyywwk',
    'kwyoyowk',
    'kwwyywwk',
    '.kgwwgk.',
    '..kkkk..',
  ],
};

// Classic Fruit Machine 10x10 pixel symbols
export const APPLE_SPRITE: PixelSprite = {
  palette: { k: INK, r: '#FF4D6D', d: '#D6284F', w: '#FFD6DF', g: '#5DD481', b: '#8C522E' },
  grid: [
    '....kbggk.',
    '...kbbggk.',
    '.kkkkkkkk.',
    'kwrerrrrk.'.replace(/e/g, 'r'),
    'kwrrrrrdk.',
    'krrrrrrdk.',
    'krrrrrrdk.',
    '.krrrrdk..',
    '..kdddk...',
    '...kkk....',
  ],
};

export const PAPAYA_SPRITE: PixelSprite = {
  palette: { k: INK, o: '#FFA447', y: '#FFD166', g: '#5FB865', s: '#3A2838', w: '#FFF3CC' },
  grid: [
    '.....kkk..',
    '....kgogk.',
    '...kgooyk.',
    '..kgoyssk.',
    '.kgoyswsk.',
    '.kgoysosk.',
    'kgoyysosk.',
    'kgooyyok..',
    '.kggogk...',
    '..kkkk....',
  ],
};

export const BELL_SPRITE: PixelSprite = {
  palette: { k: INK, y: '#FFE066', o: '#F2A922', d: '#C97B12', w: '#FFFBEB' },
  grid: [
    '....kk....',
    '...kwwk...',
    '..kwyyok..',
    '..kyyyok..',
    '.kwyyyyok.',
    '.kyyyyyok.',
    'kyyyyyyodk',
    'kddddddddk',
    '..kkookk..',
    '....kk....',
  ],
};

export const ORANGE_SPRITE: PixelSprite = {
  palette: { k: INK, o: '#FF8C32', l: '#FFB866', d: '#D96414', g: '#5DD481', w: '#FFF3CC' },
  grid: [
    '....kggk..',
    '..kkkkggk.',
    '.kwoooook.',
    'kllooooook',
    'kooooooook',
    'kooooooodk',
    'kooooooodk',
    '.kooooodk.',
    '..kddddk..',
    '...kkkk...',
  ],
};

export const WATERMELON_SPRITE: PixelSprite = {
  palette: { k: INK, r: '#FF5470', d: '#DC2F4F', w: '#F8F9EC', g: '#52C46C', s: '#2D233D' },
  grid: [
    '..........',
    '....kk....',
    '...krrk...',
    '..krsrrk..',
    '.krrrrsrk.',
    'krrsrrrdwk',
    'kwwwwwwwwk',
    '.kggggggk.',
    '..kkkkkk..',
    '..........',
  ],
};

export const SEVEN_SPRITE: PixelSprite = {
  palette: { k: INK, r: '#FF4D6D', y: '#FFE066', o: '#F59E0B', w: '#FFFFFF' },
  grid: [
    'kkkkkkkkkk',
    'kyyyyyyyyk',
    'krwrrrrryk',
    'kkkkkkrryk',
    '....krryk.',
    '...krryk..',
    '..krryk...',
    '..krryk...',
    '..krrrrk..',
    '..kkkkkk..',
  ],
};

export const BAR_SPRITE: PixelSprite = {
  palette: { k: INK, r: '#FF4D6D', y: '#FFE066', w: '#FFFFFF', b: '#3B2852' },
  grid: [
    'kkkkkkkkkk',
    'kyyyyyyyyk',
    'kbbbbbbbbk',
    'kww.ww.wwk',
    'kwk.kk.kwk',
    'kww.ww.kwk',
    'kwk.kw.kwk',
    'kww.kw.kwk',
    'kyyyyyyyyk',
    'kkkkkkkkkk',
  ],
};

export const LUCK_SPRITE: PixelSprite = {
  palette: { k: INK, p: '#A78BFA', w: '#FFFFFF', y: '#FFE066', c: '#5CC9F5' },
  grid: [
    '.kkkkkkkk.',
    'kyyyyyyyyk',
    'kypppppcyk',
    'kypwwwpcyk',
    'kypppwpcyk',
    'kyppwwpcyk',
    'kypppppcyk',
    'kyppwppcyk',
    'kyyyyyyyyk',
    '.kkkkkkkk.',
  ],
};

export const TWIN_STARS_SPRITE: PixelSprite = {
  palette: { k: INK, y: '#FFE066', o: '#F59E0B', w: '#FFFFFF', b: '#5CC9F5' },
  grid: [
    '..kk......',
    '.kwwk..k..',
    'kkyykkkbk.',
    '.koykkbbbk',
    '.k.k..kbk.',
    '......kk..',
    '..k...kyk.',
    '.kwk.kyyyk',
    'kkyyk.koyk',
    '.koyk..k..',
  ],
};

/**
 * Draw a PixelSprite onto a low-res pixel canvas with crisp integer coordinates.
 */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  sprite: PixelSprite,
  x: number,
  y: number,
  scale = 1,
  flipX = false
): void {
  const rows = sprite.grid;
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const px = Math.max(1, Math.round(scale));

  for (let r = 0; r < h; r += 1) {
    const row = rows[r];
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const color = sprite.palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawCol = flipX ? w - 1 - c : c;
      ctx.fillRect(rx + drawCol * px, ry + r * px, px, px);
    }
  }
}

/**
 * Render an inline CSS-scaled SVG data URL preview of an animal for UI cards/stamps.
 */
export function spriteToDataUrl(sprite: PixelSprite, pixelSize = 4): string {
  const h = sprite.grid.length;
  const w = Math.max(...sprite.grid.map((r) => r.length));
  const canvas = document.createElement('canvas');
  canvas.width = w * pixelSize;
  canvas.height = h * pixelSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;
  drawSprite(ctx, sprite, 0, 0, pixelSize);
  return canvas.toDataURL('image/png');
}
