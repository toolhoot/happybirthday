import { Download, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  APPLE_SPRITE,
  BAR_SPRITE,
  BELL_SPRITE,
  LUCK_SPRITE,
  ORANGE_SPRITE,
  PAPAYA_SPRITE,
  SEVEN_SPRITE,
  spriteToDataUrl,
  TWIN_STARS_SPRITE,
  WATERMELON_SPRITE,
} from '../engine/pixelSprites';
import {
  type LuckyFortune,
  PALETTES,
  type PaletteId,
} from '../types/birthday';
import { partyAudio } from '../utils/audio';

export type BetSymbol = 'bar' | 'seven' | 'star' | 'watermelon' | 'bell' | 'papaya' | 'orange' | 'apple';

type SlotVisualKey = BetSymbol | 'luck';

interface ArcadeSlot {
  index: number;
  symbol: SlotVisualKey;
  betKey?: BetSymbol;
  label: string;
  mult: number;
  isSmall?: boolean;
  bg: string;
  row: number; // 1..7
  col: number; // 1..7
}

// Authentic 7x7 XiaoMaLi / Classic Arcade Fruit Machine (24 clockwise outer slots!)
const ARCADE_SLOTS: ArcadeSlot[] = [
  { index: 0, symbol: 'orange', betKey: 'orange', label: '橙子', mult: 10, bg: '#FFE8D6', row: 1, col: 1 },
  { index: 1, symbol: 'bell', betKey: 'bell', label: '铃铛', mult: 15, bg: '#FFF5C2', row: 1, col: 2 },
  { index: 2, symbol: 'bar', betKey: 'bar', label: 'BAR', mult: 25, isSmall: true, bg: '#EFE6FF', row: 1, col: 3 },
  { index: 3, symbol: 'bar', betKey: 'bar', label: '大BAR', mult: 50, bg: '#FFE0EC', row: 1, col: 4 },
  { index: 4, symbol: 'apple', betKey: 'apple', label: '苹果', mult: 5, bg: '#FFE6EC', row: 1, col: 5 },
  { index: 5, symbol: 'apple', betKey: 'apple', label: '小苹', mult: 2, isSmall: true, bg: '#FFF1F4', row: 1, col: 6 },
  { index: 6, symbol: 'papaya', betKey: 'papaya', label: '木瓜', mult: 10, bg: '#FFEFD1', row: 1, col: 7 },
  { index: 7, symbol: 'watermelon', betKey: 'watermelon', label: '西瓜', mult: 20, bg: '#E3FBE8', row: 2, col: 7 },
  { index: 8, symbol: 'watermelon', betKey: 'watermelon', label: '小瓜', mult: 2, isSmall: true, bg: '#EFFDF2', row: 3, col: 7 },
  { index: 9, symbol: 'luck', label: 'LUCK', mult: 0, bg: '#E5F4FF', row: 4, col: 7 },
  { index: 10, symbol: 'apple', betKey: 'apple', label: '苹果', mult: 5, bg: '#FFE6EC', row: 5, col: 7 },
  { index: 11, symbol: 'orange', betKey: 'orange', label: '橙子', mult: 10, bg: '#FFE8D6', row: 6, col: 7 },
  { index: 12, symbol: 'orange', betKey: 'orange', label: '小橙', mult: 2, isSmall: true, bg: '#FFF3E8', row: 7, col: 7 },
  { index: 13, symbol: 'bell', betKey: 'bell', label: '铃铛', mult: 15, bg: '#FFF5C2', row: 7, col: 6 },
  { index: 14, symbol: 'seven', betKey: 'seven', label: '双7', mult: 40, bg: '#FFE1D9', row: 7, col: 5 },
  { index: 15, symbol: 'seven', betKey: 'seven', label: '小7', mult: 2, isSmall: true, bg: '#FFF0EC', row: 7, col: 4 },
  { index: 16, symbol: 'apple', betKey: 'apple', label: '苹果', mult: 5, bg: '#FFE6EC', row: 7, col: 3 },
  { index: 17, symbol: 'papaya', betKey: 'papaya', label: '木瓜', mult: 10, bg: '#FFEFD1', row: 7, col: 2 },
  { index: 18, symbol: 'papaya', betKey: 'papaya', label: '小瓜', mult: 2, isSmall: true, bg: '#FFF6E5', row: 7, col: 1 },
  { index: 19, symbol: 'star', betKey: 'star', label: '双星', mult: 30, bg: '#FFF6CC', row: 6, col: 1 },
  { index: 20, symbol: 'star', betKey: 'star', label: '小星', mult: 2, isSmall: true, bg: '#FFFBE6', row: 5, col: 1 },
  { index: 21, symbol: 'luck', label: 'LUCK', mult: 0, bg: '#E5F4FF', row: 4, col: 1 },
  { index: 22, symbol: 'apple', betKey: 'apple', label: '苹果', mult: 5, bg: '#FFE6EC', row: 3, col: 1 },
  { index: 23, symbol: 'bell', betKey: 'bell', label: '小铃', mult: 2, isSmall: true, bg: '#FFFBE0', row: 2, col: 1 },
];

const BET_ITEMS: { key: BetSymbol; label: string; mult: number }[] = [
  { key: 'bar', label: 'BAR', mult: 50 },
  { key: 'seven', label: '77', mult: 40 },
  { key: 'star', label: '双星', mult: 30 },
  { key: 'watermelon', label: '西瓜', mult: 20 },
  { key: 'bell', label: '铃铛', mult: 15 },
  { key: 'papaya', label: '木瓜', mult: 10 },
  { key: 'orange', label: '橙子', mult: 10 },
  { key: 'apple', label: '苹果', mult: 5 },
];

const BIG_THREE_INDICES = [7, 14, 19]; // 西瓜 + 双7 + 双星
const SMALL_THREE_INDICES = [6, 1, 0]; // 木瓜 + 铃铛 + 橙子
const FOUR_APPLES_INDICES = [4, 10, 16, 22]; // 4颗大苹果

const BULB_COLORS = ['#FF5C8A', '#FFE066', '#4ECDC4', '#A78BFA', '#FF9F68'];

interface CellPopup {
  id: number;
  slotIndex: number;
  text: string;
  isHit: boolean;
}

interface WinSummary {
  title: string;
  subtitle: string;
  winCoins: number;
  luckyNum: number;
  rarity: 'SSR' | 'SR' | 'S';
  special?: 'big3' | 'small3' | 'four' | 'bar';
  didWinAny: boolean;
}

interface LuckyFruitMachineProps {
  recipient: string;
  dateLabel: string;
  palette: PaletteId;
  fortune: LuckyFortune;
  onSpinWin: (slot: { label: string; rarity: 'SSR' | 'SR' | 'S'; multiplier: number }, hitGuess: boolean) => void;
  onSavePostcard: () => void;
}

const EMPTY_BETS: Record<BetSymbol, number> = {
  bar: 0,
  seven: 0,
  star: 0,
  watermelon: 0,
  bell: 0,
  papaya: 0,
  orange: 0,
  apple: 0,
};

export function LuckyFruitMachine({
  recipient,
  dateLabel,
  palette,
  fortune,
  onSpinWin,
  onSavePostcard,
}: LuckyFruitMachineProps) {
  const theme = PALETTES[palette];

  const [runnerIdx, setRunnerIdx] = useState<number | null>(0);
  const [trail, setTrail] = useState<number[]>([]);
  const [lockedIndices, setLockedIndices] = useState<number[]>([]);
  const [burstSlot, setBurstSlot] = useState<{ index: number; key: number } | null>(null);
  const [popups, setPopups] = useState<CellPopup[]>([]);
  const [punchKey, setPunchKey] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [hintNotice, setHintNotice] = useState<string | null>(null);
  const [chaseBanner, setChaseBanner] = useState<{
    special: 'big3' | 'small3' | 'four';
    title: string;
    total: number;
    hitCount: number;
    targets: number[];
    currentLabel: string;
  } | null>(null);
  const [bets, setBets] = useState<Record<BetSymbol, number>>({ ...EMPTY_BETS, apple: 1, papaya: 1 });
  const [credits, setCredits] = useState(200);
  const [lastWin, setLastWin] = useState<number>(0);
  const [winInfo, setWinInfo] = useState<WinSummary | null>(null);
  const [flashTick, setFlashTick] = useState(false);

  const timerRef = useRef<number | null>(null);
  const flashRef = useRef<number | null>(null);
  const cursorRef = useRef(0);
  const spinCountRef = useRef(0);
  const popupIdRef = useRef(1);

  const icons = useMemo<Record<SlotVisualKey, string>>(
    () => ({
      bar: spriteToDataUrl(BAR_SPRITE, 3),
      seven: spriteToDataUrl(SEVEN_SPRITE, 3),
      star: spriteToDataUrl(TWIN_STARS_SPRITE, 3),
      watermelon: spriteToDataUrl(WATERMELON_SPRITE, 3),
      bell: spriteToDataUrl(BELL_SPRITE, 3),
      papaya: spriteToDataUrl(PAPAYA_SPRITE, 3),
      orange: spriteToDataUrl(ORANGE_SPRITE, 3),
      apple: spriteToDataUrl(APPLE_SPRITE, 3),
      luck: spriteToDataUrl(LUCK_SPRITE, 3),
    }),
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (flashRef.current !== null) window.clearInterval(flashRef.current);
    };
  }, []);

  const totalBet = Object.values(bets).reduce((sum, n) => sum + n, 0);

  const spawnCellPopup = (slotIndex: number, text: string, isHit: boolean) => {
    const id = popupIdRef.current++;
    setPopups((prev) => [...prev.slice(-4), { id, slotIndex, text, isHit }]);
    setBurstSlot({ index: slotIndex, key: id });
    if (isHit) setPunchKey((k) => k + 1);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  };

  const handleAddBet = (key: BetSymbol) => {
    if (spinning) return;
    setHintNotice(null);
    setBets((prev) => {
      const cur = prev[key];
      if (cur >= 9) {
        return { ...prev, [key]: 0 };
      }
      if (totalBet + 1 > credits) {
        setHintNotice('快乐币不足，请减少押分或点清空~');
        return prev;
      }
      partyAudio.playPop(2);
      return { ...prev, [key]: cur + 1 };
    });
  };

  const handleBetAll = () => {
    if (spinning) return;
    setHintNotice(null);
    if (credits < 8) {
      setCredits(200);
    }
    setBets({
      bar: 1,
      seven: 1,
      star: 1,
      watermelon: 1,
      bell: 1,
      papaya: 1,
      orange: 1,
      apple: 1,
    });
    partyAudio.playPop(5);
  };

  const handleClearBets = () => {
    if (spinning) return;
    setHintNotice(null);
    setBets({ ...EMPTY_BETS });
  };

  const startFlashing = () => {
    if (flashRef.current !== null) window.clearInterval(flashRef.current);
    flashRef.current = window.setInterval(() => setFlashTick((v) => !v), 150);
  };

  const stopFlashing = () => {
    if (flashRef.current !== null) {
      window.clearInterval(flashRef.current);
      flashRef.current = null;
    }
    setFlashTick(false);
  };

  /**
   * Authentic sequential auto-chase bonus runner.
   * STRICT payout rule: each locked lamp ONLY pays if the player actually bet on that symbol!
   */
  const runSequentialChase = (
    special: 'big3' | 'small3' | 'four',
    targets: number[],
    effectiveBets: Record<BetSymbol, number>,
    startFrom: number,
    luckyNum: number
  ) => {
    const title =
      special === 'big3' ? '大三元' : special === 'small3' ? '小三元' : '大四喜';

    let locked: number[] = [];
    let accumulatedWin = 0;

    setLockedIndices([]);
    setLastWin(0);
    setChaseBanner({
      special,
      title,
      total: targets.length,
      hitCount: 0,
      targets,
      currentLabel: '送灯启动!',
    });

    const chaseNextTarget = (queueIdx: number, currentPos: number) => {
      const targetSlotIdx = targets[queueIdx];
      const distance = (targetSlotIdx - currentPos + ARCADE_SLOTS.length) % ARCADE_SLOTS.length;
      const totalSteps = ARCADE_SLOTS.length + (distance === 0 ? ARCADE_SLOTS.length : distance);
      let step = 0;
      const localTrail: number[] = [];

      const stepRunner = () => {
        step += 1;
        const pos = (currentPos + step) % ARCADE_SLOTS.length;
        cursorRef.current = pos;
        localTrail.unshift(pos);
        if (localTrail.length > 4) localTrail.pop();

        setRunnerIdx(pos);
        setTrail([...localTrail]);

        const remaining = totalSteps - step;
        const slowPhase = remaining <= 6;
        partyAudio.playArcadeSpinStep(step + queueIdx * 3, slowPhase);

        if (step >= totalSteps) {
          const hitSlot = ARCADE_SLOTS[targetSlotIdx];
          // FIXED: ONLY pay out if user actually placed a bet on this symbol!
          const betAmt = hitSlot.betKey ? effectiveBets[hitSlot.betKey] : 0;
          const hitPayout = betAmt > 0 ? betAmt * hitSlot.mult : 0;
          accumulatedWin += hitPayout;
          locked = [...locked, targetSlotIdx];

          setTrail([]);
          setLockedIndices(locked);
          setLastWin(accumulatedWin);
          if (hitPayout > 0) {
            setCredits((c) => c + hitPayout);
          }
          partyAudio.playBonusLockHit(queueIdx + 1);
          spawnCellPopup(
            targetSlotIdx,
            hitPayout > 0 ? `+${hitPayout}!` : '未押 +0',
            hitPayout > 0
          );

          setChaseBanner({
            special,
            title,
            total: targets.length,
            hitCount: queueIdx + 1,
            targets,
            currentLabel:
              hitPayout > 0
                ? `第${queueIdx + 1}灯命中 ${hitSlot.label} +${hitPayout}!`
                : `第${queueIdx + 1}灯停在 ${hitSlot.label} (未押分)`,
          });

          if (hitPayout > 0) {
            onSpinWin({ label: hitSlot.label, rarity: 'SR', multiplier: hitPayout }, false);
          }

          if (queueIdx + 1 < targets.length) {
            timerRef.current = window.setTimeout(() => {
              chaseNextTarget(queueIdx + 1, targetSlotIdx);
            }, 640);
          } else {
            timerRef.current = window.setTimeout(() => {
              setRunnerIdx(null);
              setChaseBanner(null);
              startFlashing();
              if (accumulatedWin > 0) {
                partyAudio.playSpecialJackpot(special);
              } else {
                partyAudio.playPop(1);
              }
              setSpinning(false);

              const subtitle =
                accumulatedWin > 0
                  ? `${title}连环送灯完成 · 共赢 +${accumulatedWin} 快乐币!`
                  : `${title}已全部亮灯，下次押中对应水果就爆分!`;

              setWinInfo({
                title: `${title} 送灯完毕`,
                subtitle,
                winCoins: accumulatedWin,
                luckyNum,
                rarity: accumulatedWin > 0 ? 'SSR' : 'S',
                special,
                didWinAny: accumulatedWin > 0,
              });
              if (accumulatedWin > 0) {
                onSpinWin({ label: `${title}大奖`, rarity: 'SSR', multiplier: accumulatedWin }, true);
              }
            }, 620);
          }
          return;
        }

        let delay = 40;
        if (remaining <= 7) {
          const ease = 8 - remaining;
          delay = 52 + ease * ease * 5.2;
        }
        timerRef.current = window.setTimeout(stepRunner, delay);
      };

      stepRunner();
    };

    partyAudio.playLuckTriggerSiren();
    timerRef.current = window.setTimeout(() => {
      chaseNextTarget(0, startFrom);
    }, 620);
  };

  const finishSpin = (landedIndex: number, effectiveBets: Record<BetSymbol, number>) => {
    const slot = ARCADE_SLOTS[landedIndex];
    const luckyNum = ((landedIndex * 11 + spinCountRef.current * 7 + new Date().getDate()) % 99) + 1;
    setTrail([]);

    if (slot.symbol === 'luck') {
      const r = Math.random();
      let special: 'big3' | 'small3' | 'four' = r < 0.4 ? 'big3' : r < 0.74 ? 'small3' : 'four';
      if (spinCountRef.current === 1) special = 'small3';
      if (spinCountRef.current === 2) special = 'big3';

      const targetIndices =
        special === 'big3'
          ? BIG_THREE_INDICES
          : special === 'small3'
            ? SMALL_THREE_INDICES
            : FOUR_APPLES_INDICES;

      setRunnerIdx(landedIndex);
      spawnCellPopup(landedIndex, 'LUCK!', true);
      runSequentialChase(special, targetIndices, effectiveBets, landedIndex, luckyNum);
      return;
    }

    // FIXED: Strict authentic arcade rule — ONLY pay out if player placed a bet on this exact symbol!
    const betAmt = slot.betKey ? effectiveBets[slot.betKey] : 0;
    const hitBet = betAmt > 0;
    const winCoins = hitBet ? betAmt * slot.mult : 0;

    setRunnerIdx(landedIndex);
    setLockedIndices([landedIndex]);
    if (winCoins > 0) {
      setCredits((c) => c + winCoins);
    }
    setLastWin(winCoins);
    setSpinning(false);
    spawnCellPopup(landedIndex, hitBet ? `+${winCoins}!` : '未押', hitBet);

    const isBar = slot.symbol === 'bar';
    const isSSR = isBar || slot.symbol === 'seven' || slot.symbol === 'star';

    if (hitBet) {
      if (isBar) {
        startFlashing();
        partyAudio.playSpecialJackpot('bar');
      } else {
        partyAudio.playJackpotFanfare(isSSR);
      }
      onSpinWin(
        { label: slot.label, rarity: isSSR ? 'SSR' : 'SR', multiplier: winCoins },
        isSSR
      );
    } else {
      partyAudio.playPop(1);
    }

    setWinInfo({
      title: hitBet ? `押中! ${slot.label}` : `未押中 · ${slot.label}`,
      subtitle: hitBet
        ? `押分 ${betAmt} × ${slot.mult} = +${winCoins} 快乐币!`
        : `你没有押「${slot.label}」，本局得分 0，再试一次!`,
      winCoins,
      luckyNum,
      rarity: hitBet ? (isSSR ? 'SSR' : 'SR') : 'S',
      special: hitBet && isBar ? 'bar' : undefined,
      didWinAny: hitBet,
    });
  };

  const handleSpin = () => {
    if (spinning) return;
    setHintNotice(null);

    // Require at least 1 real bet (no phantom scoring!)
    if (totalBet === 0) {
      setHintNotice('请先点击下方水果押分，或点「全押」!');
      partyAudio.playPop(1);
      return;
    }

    if (credits < totalBet) {
      setCredits(200);
      setHintNotice('快乐币已为你免费补满 200，再按一次启动!');
      return;
    }

    stopFlashing();
    setWinInfo(null);
    setChaseBanner(null);
    setLockedIndices([]);
    setTrail([]);

    const activeBets = { ...bets };
    setCredits((c) => c - totalBet);
    spinCountRef.current += 1;
    setSpinning(true);
    setLastWin(0);

    let targetIdx = Math.floor(Math.random() * ARCADE_SLOTS.length);
    if (spinCountRef.current <= 2 || Math.random() < 0.34) {
      targetIdx = Math.random() < 0.5 ? 9 : 21; // LUCK lamp!
    }

    const startIdx = cursorRef.current;
    const laps = 2;
    const distance = (targetIdx - startIdx + ARCADE_SLOTS.length) % ARCADE_SLOTS.length;
    const totalSteps = laps * ARCADE_SLOTS.length + distance;

    let step = 0;
    const localTrail: number[] = [];

    const tick = () => {
      step += 1;
      const nextIdx = (startIdx + step) % ARCADE_SLOTS.length;
      cursorRef.current = nextIdx;
      localTrail.unshift(nextIdx);
      if (localTrail.length > 4) localTrail.pop();

      setRunnerIdx(nextIdx);
      setTrail([...localTrail]);

      const remaining = totalSteps - step;
      const slowPhase = remaining <= 8;
      partyAudio.playArcadeSpinStep(step, slowPhase);

      if (step >= totalSteps) {
        finishSpin(nextIdx, activeBets);
        return;
      }

      let delay = 42;
      if (step < 5) {
        delay = 100 - step * 12;
      } else if (remaining <= 10) {
        const ease = 11 - remaining;
        delay = 54 + ease * ease * 4.4;
      }
      timerRef.current = window.setTimeout(tick, delay);
    };

    tick();
  };

  const isCelebrationGlow = Boolean(winInfo?.didWinAny && winInfo?.special) || Boolean(chaseBanner);

  // Decorative marquee bulb strips (top & bottom 12 bulbs)
  const bulbCount = 14;

  return (
    <div className="pointer-events-auto fixed inset-x-0 top-[66px] z-20 flex justify-center px-2.5 sm:top-[74px] sm:px-4">
      <div
        key={punchKey}
        className={`relative w-full max-w-[548px] rounded-2xl border-[3px] border-[#2d233d] p-2 sm:p-3 ${
          punchKey > 0 ? 'animate-cabinet-punch' : ''
        }`}
        style={{
          background: isCelebrationGlow
            ? 'linear-gradient(135deg, #FFE066 0%, #FF7AA2 50%, #6CE0FF 100%)'
            : 'linear-gradient(180deg, #FFE588 0%, #FFC96B 100%)',
          boxShadow: isCelebrationGlow
            ? '5px 5px 0 #2d233d, 0 0 28px rgba(255, 196, 82, 0.9), 0 0 48px rgba(255, 92, 138, 0.55)'
            : '5px 5px 0 #2d233d, 0 10px 28px rgba(45, 35, 61, 0.22)',
        }}
      >
        {/* Top Chasing Arcade Marquee Bulbs */}
        <div className="mb-1.5 flex items-center justify-between px-2">
          {Array.from({ length: bulbCount }).map((_, i) => (
            <span
              key={`tb-${i}`}
              className="animate-bulb h-2 w-2 rounded-full border border-[#2d233d] sm:h-2.5 sm:w-2.5"
              style={{
                backgroundColor: BULB_COLORS[(i + (flashTick ? 2 : 0)) % BULB_COLORS.length],
                animationDelay: `${(i * 0.08) % 0.7}s`,
                animationDuration: spinning || isCelebrationGlow ? '0.28s' : '0.85s',
              }}
            />
          ))}
        </div>

        {/* Authentic 7x7 Outer Perimeter Fruit Machine Grid */}
        <div className="grid grid-cols-7 grid-rows-7 gap-1 rounded-lg border-[2.5px] border-[#2d233d] bg-[#241b35] p-1 sm:gap-1.5 sm:p-1.5">
          {ARCADE_SLOTS.map((slot) => {
            const isRunner = runnerIdx === slot.index;
            const tailPos = trail.indexOf(slot.index); // 0 = head, 1..3 = fading comet tail
            const isLocked = lockedIndices.includes(slot.index);
            const brightLocked = isLocked && (!winInfo?.special || !flashTick);
            const isBursting = burstSlot?.index === slot.index;
            const cellPopup = popups.find((p) => p.slotIndex === slot.index);

            let cellBg = slot.bg;
            let cellShadow = 'inset 0 -2px 0 rgba(45,35,61,0.14)';
            let cellScale = 1;

            if (isRunner) {
              cellBg = '#FF4D79';
              cellShadow =
                'inset 0 0 0 2px #FFFFFF, 0 0 14px #FF4D79, 0 0 22px rgba(255, 224, 102, 0.95)';
              cellScale = 1.09;
            } else if (tailPos === 1) {
              cellBg = '#FF9E68';
              cellShadow = 'inset 0 0 0 1.5px #FFFDF7, 0 0 10px rgba(255, 158, 104, 0.85)';
              cellScale = 1.04;
            } else if (tailPos === 2) {
              cellBg = '#FFD875';
              cellShadow = '0 0 8px rgba(255, 216, 117, 0.7)';
            } else if (brightLocked) {
              cellBg = '#FFE066';
              cellShadow =
                'inset 0 0 0 2px #FF4D6D, 0 0 14px rgba(255, 224, 102, 0.95)';
              cellScale = isCelebrationGlow ? 1.05 : 1.02;
            }

            return (
              <div
                key={slot.index}
                style={{
                  gridRow: slot.row,
                  gridColumn: slot.col,
                  backgroundColor: cellBg,
                  boxShadow: cellShadow,
                  transform: `scale(${cellScale})`,
                }}
                className="relative flex aspect-square flex-col items-center justify-center rounded-sm border border-[#2d233d] p-0.5 transition-all duration-75"
              >
                {/* Shockwave lock-in ring */}
                {isBursting && (
                  <span
                    key={burstSlot.key}
                    className="animate-lock-burst pointer-events-none absolute inset-0 rounded-sm border-[3px] border-[#FFFDF7]"
                    style={{ boxShadow: '0 0 12px #FFE066' }}
                  />
                )}

                <img
                  src={icons[slot.symbol]}
                  alt={slot.label}
                  className="pixel-canvas h-5 w-5 object-contain sm:h-7 sm:w-7"
                />
                <span
                  className="font-pixel hidden text-[7px] font-bold leading-none sm:block"
                  style={{ color: isRunner ? '#FFFFFF' : '#4a3f5c' }}
                >
                  {slot.symbol === 'luck' ? '送灯' : `x${slot.mult}`}
                </span>

                {/* Floating hit score popup right over this slot */}
                {cellPopup && (
                  <span
                    className="animate-float-score font-pixel pointer-events-none absolute top-0 left-1/2 z-30 whitespace-nowrap rounded-sm border border-[#2d233d] px-1 text-[9px] font-bold sm:text-[10px]"
                    style={{
                      backgroundColor: cellPopup.isHit ? '#FFE066' : '#E5E0EB',
                      color: cellPopup.isHit ? '#D6284F' : '#4A3F5C',
                    }}
                  >
                    {cellPopup.text}
                  </span>
                )}
              </div>
            );
          })}

          {/* Center 5x5 Arcade Glass Display Window with sweeping light sheen */}
          <div className="relative col-span-5 row-span-5 flex flex-col justify-between overflow-hidden rounded-md border-2 border-[#2d233d] bg-[#fffdf7] p-2 sm:p-3">
            {/* Soft radial celebration backlight */}
            {(isCelebrationGlow || winInfo?.didWinAny) && (
              <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  background: isCelebrationGlow
                    ? 'radial-gradient(circle at 50% 45%, rgba(255,224,102,0.55) 0%, rgba(255,158,187,0.22) 45%, transparent 75%)'
                    : 'radial-gradient(circle at 50% 45%, rgba(255,224,102,0.35) 0%, transparent 70%)',
                }}
              />
            )}

            {/* Glossy diagonal sheen beam sweeping across arcade screen */}
            <div className="animate-arcade-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/55 to-transparent" />

            {/* Dual Retro LED Score Displays */}
            <div className="relative z-10 grid grid-cols-2 gap-1.5 sm:gap-2">
              <div className="rounded-sm border-2 border-[#2d233d] bg-[#241b35] px-2 py-1 text-center shadow-[inset_0_2px_0_rgba(255,255,255,0.08)]">
                <div className="font-pixel text-[8px] text-[#FFD166] sm:text-[9px]">WIN 得分</div>
                <div
                  className="font-pixel text-base font-bold leading-tight sm:text-xl"
                  style={{
                    color: lastWin > 0 ? '#FF6B93' : '#8A7E9E',
                    textShadow: lastWin > 0 ? '0 0 8px rgba(255,107,147,0.75)' : 'none',
                  }}
                >
                  {String(lastWin).padStart(4, '0')}
                </div>
              </div>
              <div className="rounded-sm border-2 border-[#2d233d] bg-[#241b35] px-2 py-1 text-center shadow-[inset_0_2px_0_rgba(255,255,255,0.08)]">
                <div className="font-pixel text-[8px] text-[#9BE0FF] sm:text-[9px]">CREDIT 币</div>
                <div
                  className="font-pixel text-base font-bold leading-tight text-[#FFE066] sm:text-xl"
                  style={{ textShadow: '0 0 8px rgba(255,224,102,0.55)' }}
                >
                  {String(credits).padStart(4, '0')}
                </div>
              </div>
            </div>

            {/* Center Result / Sequential Chase Progress / Idle Screen */}
            <div className="relative z-10 my-auto flex flex-col items-center justify-center py-1 text-center">
              {chaseBanner ? (
                <div className="animate-pop-in flex flex-col items-center">
                  <span className="font-pixel-cn rounded-sm border-2 border-[#2d233d] bg-[#FFE066] px-2.5 py-0.5 text-sm font-bold text-[#2D233D] shadow-[2px_2px_0_#2d233d] sm:text-base">
                    {chaseBanner.title} · 送灯 {chaseBanner.hitCount}/{chaseBanner.total}
                  </span>
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    {chaseBanner.targets.map((slotIdx, i) => {
                      const done = i < chaseBanner.hitCount;
                      const slot = ARCADE_SLOTS[slotIdx];
                      const hasBet = slot.betKey ? bets[slot.betKey] > 0 : false;
                      return (
                        <div
                          key={`${slotIdx}-${i}`}
                          className="flex h-9 w-9 items-center justify-center rounded-sm border-2 border-[#2d233d] transition-transform sm:h-10 sm:w-10"
                          style={{
                            backgroundColor: done
                              ? hasBet
                                ? '#FFE066'
                                : '#EAE4F0'
                              : '#f2ece0',
                            opacity: done ? 1 : 0.4,
                            transform: done ? 'scale(1.1)' : 'scale(0.95)',
                            boxShadow: done && hasBet ? '0 0 12px rgba(255,224,102,0.9)' : 'none',
                          }}
                        >
                          <img
                            src={icons[slot.symbol]}
                            alt={slot.label}
                            className="pixel-canvas h-6 w-6 object-contain"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <p
                    className="font-pixel-cn mt-2 text-xs font-bold sm:text-sm"
                    style={{ color: theme.accent }}
                  >
                    {chaseBanner.currentLabel}
                  </p>
                </div>
              ) : spinning ? (
                <>
                  <img
                    src={icons[ARCADE_SLOTS[runnerIdx ?? 0].symbol]}
                    alt=""
                    className="pixel-canvas h-10 w-10 animate-bounce object-contain sm:h-12 sm:w-12"
                  />
                  <div
                    className="font-pixel-cn mt-1 text-sm font-bold sm:text-base"
                    style={{ color: theme.accent }}
                  >
                    {ARCADE_SLOTS[runnerIdx ?? 0].label}…
                  </div>
                </>
              ) : hintNotice ? (
                <div className="animate-pop-in rounded-md border-2 border-[#2d233d] bg-[#FFE8EC] px-3 py-2 text-xs font-bold text-[#C82850]">
                  {hintNotice}
                </div>
              ) : winInfo ? (
                <div className="animate-pop-in flex flex-col items-center">
                  <span
                    className="font-pixel-cn rounded-sm border-2 border-[#2d233d] px-2.5 py-0.5 text-sm font-bold shadow-[2px_2px_0_#2d233d] sm:text-lg"
                    style={{
                      backgroundColor: !winInfo.didWinAny
                        ? '#EAE4F0'
                        : winInfo.special === 'big3' || winInfo.special === 'bar'
                          ? '#FFE066'
                          : winInfo.special === 'small3'
                            ? '#A6ECFA'
                            : '#FF9EBB',
                      color: '#2D233D',
                    }}
                  >
                    {winInfo.title}
                  </span>
                  <div
                    className="font-pixel mt-1 text-xl font-bold leading-none sm:text-2xl"
                    style={{ color: winInfo.didWinAny ? theme.accent : '#7A6C8A' }}
                  >
                    NO.{String(winInfo.luckyNum).padStart(2, '0')}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] font-bold leading-snug text-[#4a3f5c] sm:text-xs">
                    {winInfo.subtitle}
                  </p>
                </div>
              ) : (
                <>
                  <div className="font-pixel text-[10px] font-bold text-[#7a6c8a]">
                    {dateLabel} · {recipient}
                  </div>
                  <div
                    className="font-pixel-cn mt-0.5 text-lg font-bold sm:text-2xl"
                    style={{ color: theme.accent }}
                  >
                    7×7 幸运水果机
                  </div>
                  <div className="font-pixel mt-0.5 text-sm font-bold text-[#2d233d]">
                    幸运号 NO.{String(fortune.luckyNumber).padStart(2, '0')} · 已押 {totalBet}
                  </div>
                  <p className="mt-1 text-[10px] leading-tight text-[#6b5c7a] sm:text-[11px]">
                    押中哪项得哪项 · LUCK送灯连环追击!
                  </p>
                </>
              )}
            </div>

            {/* Compact Arcade Action Controls inside center */}
            <div className="relative z-10 grid grid-cols-4 gap-1 sm:gap-1.5">
              <button
                type="button"
                disabled={spinning}
                onClick={handleBetAll}
                className="pixel-btn font-pixel-cn rounded-sm bg-[#fff4d6] py-1.5 text-[10px] font-bold text-[#2d233d] disabled:opacity-60 sm:text-xs"
              >
                全押
              </button>
              <button
                type="button"
                disabled={spinning}
                onClick={handleClearBets}
                className="pixel-btn font-pixel-cn rounded-sm bg-white py-1.5 text-[10px] font-bold text-[#2d233d] disabled:opacity-60 sm:text-xs"
              >
                清空
              </button>
              <button
                type="button"
                disabled={spinning}
                onClick={handleSpin}
                className="pixel-btn font-pixel-cn col-span-2 flex items-center justify-center gap-1 rounded-sm py-1.5 text-xs font-bold disabled:opacity-70 sm:text-sm"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <Play className="h-3.5 w-3.5" />
                {chaseBanner ? '送灯连击中!' : spinning ? '转动中…' : '启动!'}
              </button>
            </div>
          </div>
        </div>

        {/* Classic 8-Symbol Bottom Bet Buttons */}
        <div className="mt-2 grid grid-cols-8 gap-1">
          {BET_ITEMS.map((item) => {
            const amt = bets[item.key];
            return (
              <button
                key={item.key}
                type="button"
                disabled={spinning}
                onClick={() => handleAddBet(item.key)}
                className="flex flex-col items-center rounded-sm border-2 border-[#2d233d] py-1 transition-all disabled:opacity-60"
                style={{
                  backgroundColor: amt > 0 ? '#FFE066' : '#FFFFFF',
                  boxShadow: amt > 0 ? 'inset 0 0 0 1px #FF4D6D, 0 0 8px rgba(255,224,102,0.75)' : 'none',
                  transform: amt > 0 ? 'translateY(-1px)' : 'none',
                }}
              >
                <span
                  className="font-pixel text-[9px] font-bold leading-none"
                  style={{ color: amt > 0 ? '#D6284F' : '#8A7E9E' }}
                >
                  {String(amt).padStart(2, '0')}
                </span>
                <img
                  src={icons[item.key]}
                  alt={item.label}
                  className="pixel-canvas my-0.5 h-5 w-5 object-contain"
                />
                <span className="font-pixel text-[7px] font-bold leading-none text-[#6b5c7a]">
                  x{item.mult}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Chasing Arcade Bulbs + rule legend */}
        <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[10px] font-bold text-[#4a3f5c]">
          <span className="truncate">
            大三元(瓜+7+星) · 小三元(木瓜+铃+橙) · 大四喜(4苹果)
          </span>
          <button
            type="button"
            onClick={onSavePostcard}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap font-bold text-[#2d233d] hover:underline"
          >
            <Download className="h-3 w-3" />
            存贺卡
          </button>
        </div>
      </div>
    </div>
  );
}
