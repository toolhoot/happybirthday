export type PartyMode = 'party' | 'minigame' | 'cake' | 'fortune';

export type PaletteId = 'meadow' | 'peach' | 'strawberry' | 'seasalt';

export type AnimalKind = 'shiba' | 'cat' | 'bunny' | 'bear' | 'duck';

export type SongStyle = 'chiptune' | 'musicbox';

export type HatStyle = 'party' | 'crown' | 'strawberry' | 'flower';

export interface HatOption {
  id: HatStyle;
  name: string;
  swatch: string;
}

export const HAT_OPTIONS: HatOption[] = [
  { id: 'party', name: '派对帽', swatch: '#FF6B93' },
  { id: 'crown', name: '小皇冠', swatch: '#FFD166' },
  { id: 'strawberry', name: '小草莓', swatch: '#FF4D79' },
  { id: 'flower', name: '小雏菊', swatch: '#FFFFFF' },
];

export const DEFAULT_DANMAKU: string[] = [
  '生日大快乐!',
  '今年好运爆棚~',
  '第一口蛋糕给你!',
  '暴富暴开心!',
  '永远被温柔包围',
  '新的一岁闪闪发光',
  '冲鸭! 快乐万岁!',
];

export interface LuckyFortune {
  luckyNumber: number;
  luckyPair: [number, number];
  luckyColorName: string;
  luckyColorHex: string;
  luckySnack: string;
  luckyAnimal: AnimalKind;
  goodFor: string;
  skipToday: string;
  rarity: 'SSR' | 'SR' | 'S';
  quote: string;
}

export interface PaletteTheme {
  id: PaletteId;
  name: string;
  subtitle: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  cloudMain: string;
  cloudShade: string;
  sunColor: string;
  sunGlow: string;
  hillFar: string;
  hillMid: string;
  grassTop: string;
  grassMid: string;
  grassDark: string;
  blanketA: string;
  blanketB: string;
  bunting: string[];
  confetti: string[];
  accent: string;
  accentHover: string;
  accentText: string;
  balloonColors: string[];
}

export interface BirthdayConfig {
  recipient: string;
  sender: string;
  dateLabel: string;
  headline: string;
  message: string;
  palette: PaletteId;
  heroAnimal: AnimalKind;
  hat: HatStyle;
  showDanmaku: boolean;
  wishes: string[];
  age?: string;
}

export const PALETTES: Record<PaletteId, PaletteTheme> = {
  meadow: {
    id: 'meadow',
    name: '晴空野餐',
    subtitle: '蓝天草坪与奶油阳光',
    skyTop: '#64C2FF',
    skyMid: '#9BE0FF',
    skyBottom: '#DCF6FF',
    cloudMain: '#FFFFFF',
    cloudShade: '#CBEBFF',
    sunColor: '#FFE15D',
    sunGlow: '#FFF4A8',
    hillFar: '#8AE08B',
    hillMid: '#72CF75',
    grassTop: '#8BE369',
    grassMid: '#73CE56',
    grassDark: '#59B040',
    blanketA: '#FFF9EC',
    blanketB: '#FF9EBB',
    bunting: ['#FF6B93', '#FFD166', '#4ECDC4', '#A78BFA', '#FF9F68'],
    confetti: ['#FF5C8A', '#FFD166', '#45C4B0', '#7B8BFF', '#FF8E53', '#FFFFFF', '#A2E86B'],
    accent: '#FF5C8A',
    accentHover: '#F04376',
    accentText: '#FFFFFF',
    balloonColors: ['#FF6B93', '#FFD166', '#5CE1E6', '#A78BFA', '#FF9F68'],
  },
  peach: {
    id: 'peach',
    name: '蜜桃汽水',
    subtitle: '暖橘晴日与薄荷草地',
    skyTop: '#FFA98E',
    skyMid: '#FFD1B8',
    skyBottom: '#FFF2DF',
    cloudMain: '#FFFDF7',
    cloudShade: '#FFDDCF',
    sunColor: '#FFF08A',
    sunGlow: '#FFE6B0',
    hillFar: '#A3E4B5',
    hillMid: '#85D4A0',
    grassTop: '#9BE6A9',
    grassMid: '#7AD48F',
    grassDark: '#5DB575',
    blanketA: '#FFF8EA',
    blanketB: '#FFB385',
    bunting: ['#FF6F61', '#FFD166', '#4FD1C5', '#FF9AA2', '#9F86FF'],
    confetti: ['#FF6F61', '#FFD166', '#4FD1C5', '#FFFFFF', '#FF9EBB', '#74D680', '#A78BFA'],
    accent: '#FF7052',
    accentHover: '#EC593B',
    accentText: '#FFFFFF',
    balloonColors: ['#FF7052', '#FFD166', '#69DBCE', '#FF9EBB', '#B59EFF'],
  },
  strawberry: {
    id: 'strawberry',
    name: '奶油草莓',
    subtitle: '甜粉天空与嫩绿草坡',
    skyTop: '#FFACC7',
    skyMid: '#FFD1E1',
    skyBottom: '#FFF2F6',
    cloudMain: '#FFFFFF',
    cloudShade: '#FFE0EC',
    sunColor: '#FFE57F',
    sunGlow: '#FFF4C2',
    hillFar: '#AEE39E',
    hillMid: '#91D484',
    grassTop: '#A1E88F',
    grassMid: '#85D376',
    grassDark: '#68B45B',
    blanketA: '#FFFDF7',
    blanketB: '#FF85A1',
    bunting: ['#FF4D79', '#FFD166', '#6BD4FF', '#C49BFF', '#7DE2A6'],
    confetti: ['#FF4D79', '#FFD166', '#56C8FF', '#FFFFFF', '#FF9EBB', '#7CE8A0', '#B388FF'],
    accent: '#F04678',
    accentHover: '#DE3164',
    accentText: '#FFFFFF',
    balloonColors: ['#FF5C8A', '#FFE066', '#72DDF7', '#C09BFF', '#FFA69E'],
  },
  seasalt: {
    id: 'seasalt',
    name: '海盐夏日',
    subtitle: '冰蓝海风与柠檬晴草',
    skyTop: '#5ED6EE',
    skyMid: '#A6ECFA',
    skyBottom: '#ECFDFF',
    cloudMain: '#FFFFFF',
    cloudShade: '#CCF3FC',
    sunColor: '#FFE066',
    sunGlow: '#FFF5B8',
    hillFar: '#93E2B8',
    hillMid: '#78CFA6',
    grassTop: '#90E6BA',
    grassMid: '#72D1A2',
    grassDark: '#55B386',
    blanketA: '#FFFDF6',
    blanketB: '#5BC0EB',
    bunting: ['#FF8C42', '#FFD166', '#FF5E8E', '#57B8FF', '#A7E879'],
    confetti: ['#FF8C42', '#FFD166', '#FF5E8E', '#FFFFFF', '#45B7D1', '#A7E879', '#B39DDB'],
    accent: '#FF8533',
    accentHover: '#EB6F1E',
    accentText: '#FFFFFF',
    balloonColors: ['#FF8533', '#FFD166', '#FF6B93', '#57C4FF', '#8EE4AF'],
  },
};

export interface AnimalMeta {
  id: AnimalKind;
  name: string;
  tag: string;
  swatch: string;
  wishes: string[];
}

export const ANIMALS: AnimalMeta[] = [
  {
    id: 'shiba',
    name: '小柴犬',
    tag: '活力担当',
    swatch: '#F4A24E',
    wishes: ['汪! 生日大快乐!', '蛋糕归你，骨头归我!', '今天你最闪亮!', '快乐翻倍汪!'],
  },
  {
    id: 'cat',
    name: '布偶猫',
    tag: '软萌寿星粉',
    swatch: '#F9E8E2',
    wishes: ['喵呜~ 天天开心', '祝你吃不胖!', '摸摸头好运来!', '愿你自在如猫~'],
  },
  {
    id: 'bunny',
    name: '垂耳兔',
    tag: '蹦跳小甜心',
    swatch: '#FFE1EB',
    wishes: ['蹦蹦跳跳庆生啦!', '今天甜度满分!', '草莓蛋糕分你一半', '好运连连跳!'],
  },
  {
    id: 'bear',
    name: '焦糖熊',
    tag: '暖暖拥抱',
    swatch: '#B97A4E',
    wishes: ['抱抱! 生日快乐', '愿望全都会实现', '平安喜乐每一天', '来一块奶油蛋糕!'],
  },
  {
    id: 'duck',
    name: '小黄鸭',
    tag: '嘎嘎气氛组',
    swatch: '#FFD94D',
    wishes: ['嘎嘎! 放礼花咯!', '烦恼统统飞走!', '今日幸运值100%!', '冲鸭! 新的一岁!'],
  },
];

export interface BlessingTemplate {
  id: string;
  label: string;
  headline: string;
  message: string;
}

export const BLESSING_TEMPLATES: BlessingTemplate[] = [
  {
    id: 'joy',
    label: '元气派对',
    headline: '生日快乐!',
    message: '小动物们已经把蛋糕和礼花都准备好啦！愿你新的一岁每天都像晴天野餐一样，开心、轻盈、好运爆棚。',
  },
  {
    id: 'sweet',
    label: '甜度满分',
    headline: '天天开心!',
    message: '今天只管吃甜品、吹蜡烛、收礼物，把所有烦恼都打包吹跑，愿你永远被温柔和可爱包围。',
  },
  {
    id: 'lucky',
    label: '好运爆棚',
    headline: '万事胜意!',
    message: '祝你这一岁解锁超多美好成就：吃得香、睡得甜、笑得灿烂，所盼望的小心愿通通如期而至。',
  },
  {
    id: 'friend',
    label: '好朋友款',
    headline: '岁岁欢愉!',
    message: '又长大一岁啦，谢谢你一直这么可爱又靠谱。不管几岁，快乐万岁，随时一起开像素生日趴！',
  },
];

export function formatTodayLabel(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function getDefaultConfig(): BirthdayConfig {
  return {
    recipient: '小寿星',
    sender: '派对好友',
    dateLabel: formatTodayLabel(),
    headline: BLESSING_TEMPLATES[0].headline,
    message: BLESSING_TEMPLATES[0].message,
    palette: 'meadow',
    heroAnimal: 'shiba',
    hat: 'crown',
    showDanmaku: true,
    wishes: [...DEFAULT_DANMAKU],
    age: '',
  };
}

const STORAGE_KEY = 'pixel_bday_party_v3';
const HIGHSCORE_KEY = 'pixel_bday_highscore_v1';

export function loadHighScore(): number {
  try {
    const val = Number(window.localStorage.getItem(HIGHSCORE_KEY) || '0');
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): void {
  try {
    window.localStorage.setItem(HIGHSCORE_KEY, String(Math.floor(score)));
  } catch {
    // ignore
  }
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const mod = padded.length % 4;
  const full = mod === 0 ? padded : padded + '='.repeat(4 - mod);
  const binary = atob(full);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeConfigToShareUrl(config: BirthdayConfig): string {
  const payload = {
    r: config.recipient.trim() || '小寿星',
    s: config.sender.trim() || '派对好友',
    d: config.dateLabel.trim() || formatTodayLabel(),
    h: config.headline.trim() || '生日快乐!',
    m: config.message.trim() || BLESSING_TEMPLATES[0].message,
    p: config.palette,
    u: config.heroAnimal,
    ht: config.hat,
    w: config.wishes.slice(0, 10),
    a: config.age?.trim() || '',
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = `party=${encoded}`;
  return url.toString();
}

export function loadInitialConfig(): { config: BirthdayConfig; isShared: boolean } {
  const fallback = getDefaultConfig();

  try {
    const hash = window.location.hash;
    if (hash && hash.includes('party=')) {
      const match = hash.match(/party=([A-Za-z0-9\-_]+)/);
      if (match?.[1]) {
        const parsed = JSON.parse(fromBase64Url(match[1]));
        const palette: PaletteId = parsed.p && parsed.p in PALETTES ? parsed.p : fallback.palette;
        const heroAnimal: AnimalKind = ANIMALS.some((a) => a.id === parsed.u)
          ? parsed.u
          : fallback.heroAnimal;
        const hat: HatStyle = HAT_OPTIONS.some((o) => o.id === parsed.ht)
          ? parsed.ht
          : fallback.hat;
        const wishes: string[] =
          Array.isArray(parsed.w) && parsed.w.length > 0
            ? parsed.w.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 14)
            : fallback.wishes;
        return {
          isShared: true,
          config: {
            recipient: typeof parsed.r === 'string' && parsed.r.trim() ? parsed.r.trim() : fallback.recipient,
            sender: typeof parsed.s === 'string' && parsed.s.trim() ? parsed.s.trim() : fallback.sender,
            dateLabel: typeof parsed.d === 'string' && parsed.d.trim() ? parsed.d.trim() : fallback.dateLabel,
            headline: typeof parsed.h === 'string' && parsed.h.trim() ? parsed.h.trim() : fallback.headline,
            message: typeof parsed.m === 'string' && parsed.m.trim() ? parsed.m.trim() : fallback.message,
            palette,
            heroAnimal,
            hat,
            showDanmaku: true,
            wishes,
            age: typeof parsed.a === 'string' ? parsed.a.trim() : '',
          },
        };
      }
    }
  } catch {
    // ignore malformed share hash
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<BirthdayConfig>;
      const palette: PaletteId =
        parsed.palette && parsed.palette in PALETTES ? parsed.palette : fallback.palette;
      const heroAnimal: AnimalKind = ANIMALS.some((a) => a.id === parsed.heroAnimal)
        ? (parsed.heroAnimal as AnimalKind)
        : fallback.heroAnimal;
      const hat: HatStyle = HAT_OPTIONS.some((o) => o.id === parsed.hat)
        ? (parsed.hat as HatStyle)
        : fallback.hat;
      const wishes: string[] =
        Array.isArray(parsed.wishes) && parsed.wishes.length > 0
          ? parsed.wishes.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 16)
          : fallback.wishes;
      return {
        isShared: false,
        config: {
          recipient: typeof parsed.recipient === 'string' && parsed.recipient.trim() ? parsed.recipient : fallback.recipient,
          sender: typeof parsed.sender === 'string' && parsed.sender.trim() ? parsed.sender : fallback.sender,
          dateLabel: typeof parsed.dateLabel === 'string' && parsed.dateLabel.trim() ? parsed.dateLabel : formatTodayLabel(),
          headline: typeof parsed.headline === 'string' && parsed.headline.trim() ? parsed.headline : fallback.headline,
          message: typeof parsed.message === 'string' && parsed.message.trim() ? parsed.message : fallback.message,
          palette,
          heroAnimal,
          hat,
          showDanmaku: typeof parsed.showDanmaku === 'boolean' ? parsed.showDanmaku : true,
          wishes,
          age: typeof parsed.age === 'string' ? parsed.age : '',
        },
      };
    }
  } catch {
    // ignore storage errors
  }

  return { config: fallback, isShared: false };
}

export function saveConfigLocally(config: BirthdayConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export const MODE_TABS: { id: PartyMode; label: string; hint: string }[] = [
  { id: 'party', label: '派对草坪', hint: '点小动物听祝福 · 戳气球拆礼物 · 唱生日歌' },
  { id: 'cake', label: '吹蜡烛许愿', hint: '点蛋糕或按空格吹灭蜡烛，彩虹就会出现!' },
  { id: 'fortune', label: '幸运水果机', hint: '押个喜欢的水果，转动跑马灯赢今日幸运数!' },
  { id: 'minigame', label: '戳气球挑战', hint: '30秒狂戳气球与礼盒，冲击最高连击!' },
];

const LUCKY_COLORS = [
  { name: '草莓粉', hex: '#FF5C8A' },
  { name: '奶油黄', hex: '#FFD166' },
  { name: '晴空蓝', hex: '#5CC9F5' },
  { name: '薄荷绿', hex: '#63D49B' },
  { name: '香芋紫', hex: '#A78BFA' },
  { name: '暖桃橘', hex: '#FF8C5A' },
];

const LUCKY_SNACKS = [
  '草莓奶油小蛋糕',
  '海盐焦糖布丁',
  '蜜桃气泡苏打',
  '焦糖黄油曲奇',
  '抹茶冰淇淋球',
  '双倍芝士披萨',
  '糖霜甜甜圈',
  '芒果千层',
];

const GOOD_FOR = [
  '吃第一口奶油、放肆大笑',
  '许下三个大胆的小心愿',
  '收下所有夸奖和偏爱',
  '和喜欢的人拍一张搞怪合影',
  '早点睡个香喷喷的好觉',
  '买一件一眼心动的小礼物',
];

const SKIP_TODAY = [
  '自己洗碗和算卡路里',
  '回复让人头疼的消息',
  '熬夜回想过去的小烦恼',
  '对自己太严格',
  '错过日落和好听的歌',
];

const FORTUNE_QUOTES = [
  '你许下的那个小秘密愿望，已经在快马加鞭赶来的路上啦。',
  '新的一岁运气值拉满，遇到的每阵风都带着甜味。',
  '小动物们一致投票：今天你就是全世界最可爱、最幸运的主角！',
  '把过去一年没吃完的开心，通通打包成双倍份送到你面前。',
  '接下来 365 天，意外之喜会像今天的彩带一样时不时掉下来。',
  '好运密码已解锁：保持微笑，好事就会主动来敲门！',
];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function computeLuckyFortune(
  recipient: string,
  dateLabel: string,
  rollOffset = 0
): LuckyFortune {
  const seed = hashSeed(`${recipient.trim() || '小寿星'}|${dateLabel}|${rollOffset}`);
  const luckyNumber = (seed % 99) + 1;
  const secondNum = ((Math.floor(seed / 7) + 13) % 9) + 1;
  const color = LUCKY_COLORS[seed % LUCKY_COLORS.length];
  const snack = LUCKY_SNACKS[(seed >>> 3) % LUCKY_SNACKS.length];
  const animal = ANIMALS[(seed >>> 5) % ANIMALS.length].id;
  const goodFor = GOOD_FOR[(seed >>> 2) % GOOD_FOR.length];
  const skipToday = SKIP_TODAY[(seed >>> 4) % SKIP_TODAY.length];
  const quote = FORTUNE_QUOTES[(seed >>> 6) % FORTUNE_QUOTES.length];
  const rarityRoll = seed % 10;
  const rarity: LuckyFortune['rarity'] = rarityRoll <= 2 ? 'SSR' : rarityRoll <= 6 ? 'SR' : 'S';

  return {
    luckyNumber,
    luckyPair: [luckyNumber, secondNum],
    luckyColorName: color.name,
    luckyColorHex: color.hex,
    luckySnack: snack,
    luckyAnimal: animal,
    goodFor,
    skipToday,
    rarity,
    quote,
  };
}

