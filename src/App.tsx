import {
  Download,
  Flame,
  Gift,
  Link2,
  MessageSquarePlus,
  Mic,
  MicOff,
  Music,
  PartyPopper,
  Play,
  RotateCcw,
  Send,
  Share2,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CustomizerDrawer } from './components/CustomizerDrawer';
import { LuckyFruitMachine } from './components/LuckyFruitMachine';
import { ShareCardModal } from './components/ShareCardModal';
import { type PartyStats, PixelPartyEngine } from './engine/pixelPartyEngine';
import {
  type BirthdayConfig,
  computeLuckyFortune,
  encodeConfigToShareUrl,
  loadHighScore,
  loadInitialConfig,
  MODE_TABS,
  PALETTES,
  type PaletteId,
  type PartyMode,
  saveConfigLocally,
  saveHighScore,
  type SongStyle,
} from './types/birthday';
import { partyAudio, type SongProgressState } from './utils/audio';

const PALETTE_ORDER: PaletteId[] = ['meadow', 'peach', 'strawberry', 'seasalt'];

const EMPTY_STATS: PartyStats = {
  score: 0,
  balloonsPopped: 0,
  giftsOpened: 0,
  combo: 0,
  timeLeft: 30,
  gameActive: false,
  gameOver: false,
};

export default function App() {
  const initialRef = useRef<{ config: BirthdayConfig; isShared: boolean } | null>(null);
  if (!initialRef.current) {
    initialRef.current = loadInitialConfig();
  }

  const [config, setConfig] = useState<BirthdayConfig>(initialRef.current.config);
  const [mode, setMode] = useState<PartyMode>('party');
  const [candlesLit, setCandlesLit] = useState(true);
  const [songState, setSongState] = useState<SongProgressState>(() => partyAudio.getProgress());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [stats, setStats] = useState<PartyStats>(EMPTY_STATS);
  const [highScore, setHighScore] = useState<number>(() => loadHighScore());
  const [micActive, setMicActive] = useState(false);
  const [fortuneOffset, setFortuneOffset] = useState(0);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [posterPreviewUrl, setPosterPreviewUrl] = useState('');
  const [wishComposerOpen, setWishComposerOpen] = useState(false);
  const [wishDraft, setWishDraft] = useState('');
  const [showGiftReveal, setShowGiftReveal] = useState<boolean>(initialRef.current.isShared);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PixelPartyEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micRafRef = useRef<number | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);

  const theme = PALETTES[config.palette];

  const fortune = useMemo(
    () => computeLuckyFortune(config.recipient, config.dateLabel, fortuneOffset),
    [config.recipient, config.dateLabel, fortuneOffset]
  );

  const karaokeLines = useMemo(
    () => [
      '祝你生日快乐 ～',
      '祝你生日快乐 ～',
      `祝亲爱的「${config.recipient || '小寿星'}」生日快乐 ～`,
      '祝你生日快乐 !',
    ],
    [config.recipient]
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const stopMic = useCallback(() => {
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new PixelPartyEngine(canvas, initialRef.current!.config, {
      onStatsChange: (next) => {
        setStats(next);
        if (next.gameOver && next.score > 0) {
          setHighScore((prev) => {
            if (next.score > prev) {
              saveHighScore(next.score);
              return next.score;
            }
            return prev;
          });
        }
      },
      onCandlesChange: (lit) => {
        setCandlesLit(lit);
        if (!lit) stopMic();
      },
      onAnimalClick: () => {},
    });
    engineRef.current = engine;

    const unsubBeat = partyAudio.onBeat((freq) => {
      engine.pulseMusicBeat(freq);
    });
    const unsubProgress = partyAudio.onProgress((st) => {
      setSongState(st);
    });

    return () => {
      unsubBeat();
      unsubProgress();
      stopMic();
      partyAudio.stopMusic();
      engine.destroy();
      engineRef.current = null;
    };
  }, [stopMic]);

  useEffect(() => {
    engineRef.current?.updateConfig(config);
    saveConfigLocally(config);
  }, [config]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' && mode === 'cake') {
        e.preventDefault();
        if (candlesLit) {
          engineRef.current?.blowOutCandles();
          showToast('心愿已许下，彩虹出现啦!');
        } else {
          engineRef.current?.relightCandles();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, candlesLit, showToast]);

  const handleModeChange = (next: PartyMode) => {
    setMode(next);
    engineRef.current?.setMode(next);
    if (next !== 'cake') stopMic();
    if (next === 'minigame') {
      showToast('30秒开始! 快戳气球和礼盒!');
    }
  };

  const handleToggleMusic = () => {
    const on = partyAudio.toggleMusic();
    showToast(on ? '小动物们开始唱生日歌咯 ♪' : '生日歌已暂停');
  };

  const handleSwitchSongStyle = () => {
    const next: SongStyle = songState.style === 'chiptune' ? 'musicbox' : 'chiptune';
    partyAudio.setStyle(next);
    showToast(next === 'musicbox' ? '已切换：温柔八音盒版 ♪' : '已切换：8-bit 派对版 ♪');
    if (!songState.playing) {
      partyAudio.startMusic();
    }
  };

  const handleFruitSpinWin = (
    slot: { label: string; rarity: 'SSR' | 'SR' | 'S'; multiplier: number },
    hitGuess: boolean
  ) => {
    setFortuneOffset((prev) => prev + 1);
    const isGrand = slot.rarity === 'SSR' || hitGuess;
    engineRef.current?.triggerFortuneBurst(isGrand);
    showToast(
      hitGuess
        ? `押中「${slot.label}」! 双倍好运 + 彩虹现身!`
        : `命中「${slot.label}」x${slot.multiplier}!`
    );
  };

  const handleBlowCandles = () => {
    engineRef.current?.blowOutCandles();
    showToast('心愿已许下，彩虹出现啦!');
  };

  const handleToggleMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('当前浏览器不支持麦克风，请直接点击吹灭按钮');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const actx = new AudioCtx();
      const source = actx.createMediaStreamSource(stream);
      const analyser = actx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      micStreamRef.current = stream;
      micCtxRef.current = actx;
      setMicActive(true);
      showToast('对着麦克风轻轻吹气吧~');

      const data = new Uint8Array(analyser.frequencyBinCount);
      let loudFrames = 0;

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        const n = Math.min(28, data.length);
        for (let i = 1; i < n; i += 1) sum += data[i];
        if (sum / n > 60) {
          loudFrames += 1;
          if (loudFrames >= 5) {
            handleBlowCandles();
            stopMic();
            return;
          }
        } else {
          loudFrames = Math.max(0, loudFrames - 1);
        }
        micRafRef.current = requestAnimationFrame(tick);
      };
      micRafRef.current = requestAnimationFrame(tick);
    } catch {
      showToast('未允许麦克风权限，点按钮吹灭也可以喔');
    }
  };

  const handleCopyShareLink = async () => {
    const url = encodeConfigToShareUrl(config);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    showToast('已复制贺卡链接，快发给小寿星吧!');
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleExportPoster = () => {
    const url = engineRef.current?.exportPostcardDataUrl(config, fortune);
    if (!url) return;
    const a = document.createElement('a');
    const safe = (config.recipient || '生日快乐').replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '');
    a.download = `像素生日贺卡_${safe}.png`;
    a.href = url;
    a.click();
    showToast('含幸运数字的像素贺卡已保存!');
  };

  const handleOpenShareModal = () => {
    const url = engineRef.current?.exportPostcardDataUrl(config, fortune) || '';
    setPosterPreviewUrl(url);
    setShareModalOpen(true);
  };

  const handleUnwrapSharedGift = () => {
    setShowGiftReveal(false);
    partyAudio.startMusic();
    engineRef.current?.triggerPartySalvo();
    showToast(`生日快乐，${config.recipient}! 一起庆祝吧~`);
  };

  const handleSubmitDanmaku = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wishDraft.trim().slice(0, 18);
    if (!cleaned) return;
    setConfig((prev) => ({
      ...prev,
      showDanmaku: true,
      wishes: [cleaned, ...prev.wishes.slice(0, 15)],
    }));
    engineRef.current?.sendDanmakuWish(cleaned);
    if (mode !== 'party') {
      handleModeChange('party');
    }
    setWishDraft('');
    setWishComposerOpen(false);
    showToast('祝福弹幕已飞上天空!');
  };

  const handlePaletteSelect = (pid: PaletteId) => {
    setConfig((prev) => ({ ...prev, palette: pid }));
    engineRef.current?.setPalette(pid);
  };

  const currentTab = MODE_TABS.find((t) => t.id === mode) ?? MODE_TABS[0];

  return (
    <div
      className="relative h-full w-full overflow-hidden text-[#2d233d]"
      style={{ backgroundColor: theme.skyTop }}
    >
      {/* Full-viewport crisp pixel party canvas */}
      <canvas
        ref={canvasRef}
        className="pixel-canvas absolute inset-0 block h-full w-full cursor-pointer touch-none"
        aria-label="像素生日派对互动草坪"
      />

      {/* 3-Zone Clean Top Navigation Bar */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-7 sm:py-4">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => handleModeChange('party')}
          className="pixel-card-sm font-pixel-cn whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-sm font-bold text-[#2d233d] sm:text-base"
        >
          像素生日趴
        </button>

        {/* Zone 2: 4 concise single-line mode links */}
        <nav
          aria-label="派对模式"
          className="hidden items-center gap-1.5 rounded-md border-2 border-[#2d233d] bg-[#fffdf7]/95 p-1 shadow-[2px_2px_0_#2d233d] md:flex"
        >
          {MODE_TABS.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleModeChange(tab.id)}
                className="font-pixel-cn whitespace-nowrap shrink-0 rounded-sm px-3 py-1.5 text-xs font-bold transition-colors"
                style={
                  active
                    ? { backgroundColor: theme.accent, color: theme.accentText }
                    : { color: '#4a3f5c' }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action CTA */}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="pixel-btn font-pixel-cn whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-xs font-bold sm:text-sm"
          style={{ backgroundColor: theme.accent, color: theme.accentText }}
        >
          定制贺卡
        </button>
      </header>

      {/* Mobile mode tabs */}
      <nav
        aria-label="移动端模式切换"
        className="relative z-20 mx-auto flex w-fit items-center gap-1 rounded-md border-2 border-[#2d233d] bg-[#fffdf7]/95 p-1 shadow-[2px_2px_0_#2d233d] md:hidden"
      >
        {MODE_TABS.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleModeChange(tab.id)}
              className="font-pixel-cn whitespace-nowrap shrink-0 rounded-sm px-2 py-1 text-[11px] font-bold"
              style={
                active
                  ? { backgroundColor: theme.accent, color: theme.accentText }
                  : { color: '#4a3f5c' }
              }
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Compact Sunny Birthday Banner Card (upper sky — never blocks animals or cake!) */}
      {(mode === 'party' || mode === 'cake') && (
        <div className="pointer-events-none fixed inset-x-0 top-[76px] z-10 flex justify-center px-4 sm:top-[84px]">
          <div className="pixel-card animate-pop-in max-w-md rounded-lg px-5 py-3 text-center sm:max-w-lg sm:px-7 sm:py-3.5">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-[#7a6c8a]">
              <span className="font-pixel">{config.dateLabel}</span>
              <span aria-hidden="true">·</span>
              <span>致 {config.recipient}</span>
              <span aria-hidden="true">·</span>
              <span className="font-pixel" style={{ color: theme.accent }}>
                幸运数 {String(fortune.luckyNumber).padStart(2, '0')}
              </span>
            </div>
            <h1
              className="font-pixel-cn mt-0.5 font-bold tracking-wide"
              style={{
                fontSize: 'clamp(1.4rem, 3.2vw, 2.05rem)',
                color: theme.accent,
                lineHeight: 1.2,
              }}
            >
              {mode === 'cake'
                ? candlesLit
                  ? '许个愿，吹灭蜡烛吧!'
                  : '心愿达成，生日快乐!'
                : config.headline}
            </h1>
            {mode === 'party' && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4a3f5c] sm:text-[13px]">
                {config.message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Classic Pixel Fruit Machine Marquee View */}
      {mode === 'fortune' && (
        <LuckyFruitMachine
          recipient={config.recipient}
          dateLabel={config.dateLabel}
          palette={config.palette}
          fortune={fortune}
          onSpinWin={handleFruitSpinWin}
          onSavePostcard={handleOpenShareModal}
        />
      )}

      {/* Mini-game live HUD */}
      {mode === 'minigame' && (
        <div className="pointer-events-none fixed inset-x-0 top-[76px] z-10 flex justify-center px-4 sm:top-[84px]">
          <div className="pixel-card flex items-center gap-4 rounded-lg px-4 py-2 sm:gap-6 sm:px-6 sm:py-2.5">
            <div className="text-center">
              <div className="text-[10px] font-bold text-[#7a6c8a]">剩余时间</div>
              <div
                className="font-pixel text-lg font-bold sm:text-xl"
                style={{ color: stats.timeLeft <= 6 ? '#E11D48' : '#2d233d' }}
              >
                {Math.ceil(stats.timeLeft)}s
              </div>
            </div>
            <div className="h-7 w-[2px] bg-[#e6dfd0]" aria-hidden="true" />
            <div className="text-center">
              <div className="text-[10px] font-bold text-[#7a6c8a]">派对得分</div>
              <div className="font-pixel text-lg font-bold sm:text-xl" style={{ color: theme.accent }}>
                {stats.score}
              </div>
            </div>
            <div className="h-7 w-[2px] bg-[#e6dfd0]" aria-hidden="true" />
            <div className="text-center">
              <div className="text-[10px] font-bold text-[#7a6c8a]">气球</div>
              <div className="font-pixel text-lg font-bold text-[#2d233d] sm:text-xl">
                {stats.balloonsPopped}
              </div>
            </div>
            <div className="hidden h-7 w-[2px] bg-[#e6dfd0] sm:block" aria-hidden="true" />
            <div className="hidden text-center sm:block">
              <div className="text-[10px] font-bold text-[#7a6c8a]">最高分</div>
              <div className="font-pixel text-lg font-bold text-[#D97706] sm:text-xl">
                {highScore}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mini-game end summary card */}
      {mode === 'minigame' && stats.gameOver && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2d233d]/30 px-4 backdrop-blur-[2px]">
          <div className="pixel-card animate-pop-in w-full max-w-sm rounded-xl p-6 text-center">
            <h2
              className="font-pixel-cn text-2xl font-bold"
              style={{ color: theme.accent }}
            >
              派对挑战完成!
            </h2>
            <p className="mt-1 text-xs text-[#6b5c7a]">小动物们为你献上最热烈的礼花!</p>

            <div className="my-5 grid grid-cols-3 gap-2">
              <div className="rounded-md border-2 border-[#2d233d] bg-[#fff4d6] p-2.5">
                <div className="text-[10px] font-bold text-[#6b5c7a]">总得分</div>
                <div className="font-pixel mt-0.5 text-xl font-bold text-[#2d233d]">{stats.score}</div>
              </div>
              <div className="rounded-md border-2 border-[#2d233d] bg-[#ffe6ef] p-2.5">
                <div className="text-[10px] font-bold text-[#6b5c7a]">戳破气球</div>
                <div className="font-pixel mt-0.5 text-xl font-bold text-[#2d233d]">{stats.balloonsPopped}</div>
              </div>
              <div className="rounded-md border-2 border-[#2d233d] bg-[#e3f7ff] p-2.5">
                <div className="text-[10px] font-bold text-[#6b5c7a]">开启礼盒</div>
                <div className="font-pixel mt-0.5 text-xl font-bold text-[#2d233d]">{stats.giftsOpened}</div>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.startMiniGame()}
                className="pixel-btn font-pixel-cn flex flex-1 items-center justify-center gap-1.5 rounded-md py-2.5 text-sm font-bold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <Play className="h-4 w-4" />
                再玩一局
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('party')}
                className="pixel-btn font-pixel-cn flex-1 rounded-md bg-white py-2.5 text-sm font-bold text-[#2d233d]"
              >
                返回草坪
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pixel-card-sm animate-pop-in font-pixel-cn pointer-events-none fixed top-[175px] left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-bold text-[#2d233d] sm:top-[185px]"
        >
          {toast}
        </div>
      )}

      {/* Bottom Interactive Party Dock + Live Karaoke Birthday Song Bar */}
      <footer className="fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-3 sm:px-6 sm:pb-5">
        {/* Inline quick danmaku wish composer */}
        {wishComposerOpen && (
          <form
            onSubmit={handleSubmitDanmaku}
            className="pixel-card animate-pop-in flex w-full max-w-md items-center gap-2 rounded-lg p-2"
          >
            <input
              type="text"
              maxLength={18}
              autoFocus
              value={wishDraft}
              onChange={(e) => setWishDraft(e.target.value)}
              placeholder="写一句祝福弹幕飞上晴空…"
              className="pixel-input min-w-0 flex-1 rounded-md px-3 py-1.5 text-xs text-[#2d233d] sm:text-sm"
            />
            <button
              type="submit"
              className="pixel-btn font-pixel-cn flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-bold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              <Send className="h-3.5 w-3.5" />
              发射
            </button>
          </form>
        )}

        {/* Live Karaoke Lyrics Strip when Happy Birthday is playing */}
        {songState.playing && !wishComposerOpen && (
          <div className="pixel-card-sm animate-pop-in flex max-w-md items-center gap-2.5 rounded-md bg-[#fff8e1] px-3.5 py-1.5">
            <Music className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
            <span className="font-pixel-cn truncate text-xs font-bold text-[#2d233d] sm:text-sm">
              {karaokeLines[songState.lineIndex]}
            </span>
            <button
              type="button"
              onClick={handleSwitchSongStyle}
              className="shrink-0 whitespace-nowrap rounded-sm border border-[#2d233d] bg-white px-2 py-0.5 text-[10px] font-bold text-[#4a3f5c] hover:bg-[#fff0c2]"
            >
              {songState.style === 'chiptune' ? '8-bit' : '八音盒'}
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleToggleMusic}
            className="pixel-btn font-pixel-cn flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-bold sm:px-4 sm:py-2.5 sm:text-sm"
            style={
              songState.playing
                ? { backgroundColor: '#fff0c2', color: '#2d233d' }
                : { backgroundColor: theme.accent, color: theme.accentText }
            }
          >
            {songState.playing ? <Volume2 className="h-4 w-4" /> : <Music className="h-4 w-4" />}
            {songState.playing ? '合唱中' : '唱生日歌'}
          </button>

          <button
            type="button"
            onClick={() => {
              engineRef.current?.triggerPartySalvo();
              showToast('礼花发射! 砰砰砰~');
            }}
            className="pixel-btn font-pixel-cn flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#ffecf2] px-3 py-2 text-xs font-bold text-[#2d233d] sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <PartyPopper className="h-4 w-4" style={{ color: theme.accent }} />
            放礼花
          </button>

          <button
            type="button"
            onClick={() => {
              engineRef.current?.spawnGiftBox();
              showToast('空投一个生日礼盒! 快点开看看~');
            }}
            className="pixel-btn font-pixel-cn flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#ffe066] px-3 py-2 text-xs font-bold text-[#2d233d] sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Gift className="h-4 w-4" />
            丢礼物
          </button>

          <button
            type="button"
            onClick={() => setWishComposerOpen((v) => !v)}
            className="pixel-btn font-pixel-cn flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#e5f8ff] px-3 py-2 text-xs font-bold text-[#2d233d] sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <MessageSquarePlus className="h-4 w-4" />
            发弹幕
          </button>

          {candlesLit ? (
            <button
              type="button"
              onClick={handleBlowCandles}
              className="pixel-btn font-pixel-cn flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#fffdf7] px-3 py-2 text-xs font-bold text-[#2d233d] sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Wind className="h-4 w-4" />
              吹蜡烛
            </button>
          ) : (
            <button
              type="button"
              onClick={() => engineRef.current?.relightCandles()}
              className="pixel-btn font-pixel-cn flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#fffdf7] px-3 py-2 text-xs font-bold text-[#2d233d] sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Flame className="h-4 w-4 text-[#FF8C42]" />
              点蜡烛
            </button>
          )}

          {mode === 'cake' && candlesLit && (
            <button
              type="button"
              onClick={handleToggleMic}
              className="pixel-btn font-pixel-cn flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-bold sm:py-2.5 sm:text-sm"
              style={{
                backgroundColor: micActive ? '#ffecf2' : '#fffdf7',
                color: micActive ? theme.accent : '#2d233d',
              }}
            >
              {micActive ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              {micActive ? '聆听中…' : '对着吹气'}
            </button>
          )}

          {mode === 'minigame' && !stats.gameOver && (
            <button
              type="button"
              onClick={() => engineRef.current?.startMiniGame()}
              className="pixel-btn font-pixel-cn flex items-center gap-1 whitespace-nowrap rounded-md bg-[#fffdf7] px-3 py-2 text-xs font-bold text-[#2d233d] sm:py-2.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重开
            </button>
          )}
        </div>

        {/* Utility strip: subtle hint + daylight theme dots + audio/share/save */}
        <div className="pixel-card-sm flex w-full max-w-2xl items-center justify-between gap-3 rounded-md px-3.5 py-1.5 text-[11px] font-medium text-[#5e516e]">
          <span className="hidden truncate sm:inline">{currentTab.hint}</span>

          <div className="mx-auto flex items-center gap-2.5 sm:mx-0">
            <div className="flex items-center gap-1.5" role="group" aria-label="切换白天主题">
              {PALETTE_ORDER.map((pid) => {
                const p = PALETTES[pid];
                const active = config.palette === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    title={p.name}
                    aria-label={`切换主题：${p.name}`}
                    onClick={() => handlePaletteSelect(pid)}
                    className="h-4 w-4 rounded-sm border-2 border-[#2d233d] transition-transform hover:scale-110"
                    style={{
                      backgroundColor: p.skyTop,
                      boxShadow: active ? `0 0 0 2px ${p.accent}` : 'none',
                    }}
                  />
                );
              })}
            </div>

            <span className="h-3.5 w-[2px] bg-[#e2d9c8]" aria-hidden="true" />

            <button
              type="button"
              onClick={handleToggleMusic}
              title={songState.playing ? '暂停音乐' : '播放生日歌'}
              aria-label={songState.playing ? '暂停音乐' : '播放生日歌'}
              className="flex h-7 w-7 items-center justify-center rounded-sm text-[#2d233d] hover:bg-[#fff0c2]"
            >
              {songState.playing ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              title="复制分享链接"
              aria-label="复制分享链接"
              className="flex h-7 w-7 items-center justify-center rounded-sm text-[#2d233d] hover:bg-[#fff0c2]"
            >
              <Link2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleOpenShareModal}
              title="预览并分享像素贺卡"
              aria-label="预览并分享像素贺卡"
              className="flex h-7 w-7 items-center justify-center rounded-sm text-[#2d233d] hover:bg-[#fff0c2]"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleExportPoster}
              title="直接保存像素贺卡"
              aria-label="直接保存像素贺卡"
              className="flex h-7 w-7 items-center justify-center rounded-sm text-[#2d233d] hover:bg-[#fff0c2]"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Arrival unwrap overlay for recipients opening a shared link */}
      {showGiftReveal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d233d]/35 px-4 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label="拆开专属生日祝福"
        >
          <div className="pixel-card animate-pop-in w-full max-w-sm rounded-xl p-6 text-center">
            <p className="font-pixel text-xs font-bold text-[#7a6c8a]">{config.dateLabel}</p>
            <h2
              className="font-pixel-cn mt-2 text-2xl font-bold"
              style={{ color: theme.accent }}
            >
              你收到一份生日派对!
            </h2>
            <p className="mt-2 text-sm text-[#4a3f5c]">
              <strong>{config.sender}</strong> 为 <strong>{config.recipient}</strong> 准备了像素蛋糕、生日歌和幸运水果机
            </p>
            <button
              type="button"
              onClick={handleUnwrapSharedGift}
              className="pixel-btn font-pixel-cn mt-5 flex w-full items-center justify-center gap-2 rounded-md py-3 text-base font-bold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              <Gift className="h-5 w-5" />
              拆开祝福，奏响生日歌!
            </button>
          </div>
        </div>
      )}

      {/* Share Polaroid Preview Modal */}
      <ShareCardModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        posterUrl={posterPreviewUrl}
        config={config}
        fortune={fortune}
        onDownload={handleExportPoster}
        onCopyLink={handleCopyShareLink}
        linkCopied={copied}
      />

      {/* Customization Drawer */}
      <CustomizerDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        config={config}
        onChange={setConfig}
        onCopyShareLink={handleCopyShareLink}
        onExportPoster={handleOpenShareModal}
        copied={copied}
      />
    </div>
  );
}
