import { Check, Copy, Download, RotateCcw, X } from 'lucide-react';
import { useMemo } from 'react';
import {
  CROWN_SPRITE,
  FLOWER_HAT_SPRITE,
  getAnimalSprite,
  spriteToDataUrl,
  STRAWBERRY_HAT_SPRITE,
} from '../engine/pixelSprites';
import {
  ANIMALS,
  type BirthdayConfig,
  BLESSING_TEMPLATES,
  getDefaultConfig,
  HAT_OPTIONS,
  PALETTES,
  type PaletteId,
} from '../types/birthday';

interface CustomizerDrawerProps {
  open: boolean;
  onClose: () => void;
  config: BirthdayConfig;
  onChange: (next: BirthdayConfig) => void;
  onCopyShareLink: () => void;
  onExportPoster: () => void;
  copied: boolean;
}

const PALETTE_LIST: PaletteId[] = ['meadow', 'peach', 'strawberry', 'seasalt'];

export function CustomizerDrawer({
  open,
  onClose,
  config,
  onChange,
  onCopyShareLink,
  onExportPoster,
  copied,
}: CustomizerDrawerProps) {
  const theme = PALETTES[config.palette];

  const animalPreviews = useMemo(() => {
    const map: Record<string, string> = {};
    ANIMALS.forEach((a) => {
      map[a.id] = spriteToDataUrl(getAnimalSprite(a.id, false, true), 3);
    });
    return map;
  }, []);

  const hatPreviews = useMemo(
    () => ({
      crown: spriteToDataUrl(CROWN_SPRITE, 3),
      strawberry: spriteToDataUrl(STRAWBERRY_HAT_SPRITE, 3),
      flower: spriteToDataUrl(FLOWER_HAT_SPRITE, 3),
    }),
    []
  );

  if (!open) return null;

  const update = <K extends keyof BirthdayConfig>(key: K, value: BirthdayConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const applyTemplate = (id: string) => {
    const tpl = BLESSING_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    onChange({ ...config, headline: tpl.headline, message: tpl.message });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="定制像素生日贺卡"
    >
      <button
        type="button"
        aria-label="关闭定制面板"
        onClick={onClose}
        className="flex-1 bg-[#2d233d]/35 backdrop-blur-[2px]"
      />

      <aside className="relative flex h-full w-full max-w-[400px] flex-col border-l-[3px] border-[#2d233d] bg-[#fffdf7] text-[#2d233d] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#2d233d] bg-[#fff4d6] px-5 py-4">
          <div>
            <h2 className="font-pixel-cn text-lg font-bold text-[#2d233d]">定制派对贺卡</h2>
            <p className="text-xs text-[#6b5c7a]">修改后实时同步至草坪与分享链接</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="pixel-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white text-[#2d233d]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="drawer-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Recipient & Headline */}
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#4a3f5c]">寿星昵称</span>
              <input
                type="text"
                maxLength={10}
                value={config.recipient}
                onChange={(e) => update('recipient', e.target.value)}
                placeholder="小寿星"
                className="pixel-input w-full rounded-md px-3 py-2 text-sm text-[#2d233d]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#4a3f5c]">祝福标题</span>
              <input
                type="text"
                maxLength={8}
                value={config.headline}
                onChange={(e) => update('headline', e.target.value)}
                placeholder="生日快乐!"
                className="pixel-input w-full rounded-md px-3 py-2 text-sm text-[#2d233d]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#4a3f5c]">你的署名</span>
              <input
                type="text"
                maxLength={12}
                value={config.sender}
                onChange={(e) => update('sender', e.target.value)}
                placeholder="派对好友"
                className="pixel-input w-full rounded-md px-3 py-2 text-sm text-[#2d233d]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#4a3f5c]">日期</span>
              <input
                type="text"
                maxLength={14}
                value={config.dateLabel}
                onChange={(e) => update('dateLabel', e.target.value)}
                placeholder="2026.12.22"
                className="pixel-input font-pixel w-full rounded-md px-3 py-2 text-sm text-[#2d233d]"
              />
            </label>
          </div>

          {/* Animal Squad Lead Picker */}
          <div className="space-y-2 border-t-2 border-dashed border-[#e2d9c8] pt-4">
            <h3 className="text-xs font-bold text-[#4a3f5c]">选择 C 位动物小伙伴</h3>
            <div className="grid grid-cols-5 gap-2">
              {ANIMALS.map((a) => {
                const active = config.heroAnimal === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => update('heroAnimal', a.id)}
                    className="pixel-btn flex flex-col items-center gap-1 rounded-md p-1.5"
                    style={{
                      backgroundColor: active ? '#fff0c2' : '#ffffff',
                      borderColor: active ? theme.accent : '#2d233d',
                    }}
                  >
                    <img
                      src={animalPreviews[a.id]}
                      alt={a.name}
                      className="pixel-canvas h-10 w-10 object-contain"
                    />
                    <span className="truncate text-[10px] font-bold text-[#2d233d]">{a.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hat Dress-Up Selector */}
          <div className="space-y-2 border-t-2 border-dashed border-[#e2d9c8] pt-4">
            <h3 className="text-xs font-bold text-[#4a3f5c]">小动物头饰装扮</h3>
            <div className="grid grid-cols-4 gap-2">
              {HAT_OPTIONS.map((h) => {
                const active = config.hat === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => update('hat', h.id)}
                    className="pixel-btn flex flex-col items-center gap-1 rounded-md p-2"
                    style={{
                      backgroundColor: active ? '#fff0c2' : '#ffffff',
                      borderColor: active ? theme.accent : '#2d233d',
                    }}
                  >
                    {h.id === 'party' ? (
                      <span
                        className="h-6 w-6 rounded-sm border-2 border-[#2d233d]"
                        style={{ background: 'linear-gradient(135deg, #FF6B93 50%, #FFE066 50%)' }}
                      />
                    ) : (
                      <img
                        src={hatPreviews[h.id]}
                        alt={h.name}
                        className="pixel-canvas h-6 w-7 object-contain"
                      />
                    )}
                    <span className="truncate text-[10px] font-bold text-[#2d233d]">{h.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Danmaku toggle */}
          <div className="flex items-center justify-between border-t-2 border-dashed border-[#e2d9c8] pt-4">
            <div>
              <h3 className="text-xs font-bold text-[#4a3f5c]">天空祝福弹幕墙</h3>
              <p className="text-[10px] text-[#7a6c8a]">飘过好友祝福便利贴</p>
            </div>
            <button
              type="button"
              onClick={() => update('showDanmaku', !config.showDanmaku)}
              className="pixel-btn whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-bold"
              style={{
                backgroundColor: config.showDanmaku ? theme.accent : '#ffffff',
                color: config.showDanmaku ? theme.accentText : '#4a3f5c',
              }}
            >
              {config.showDanmaku ? '已开启' : '已隐藏'}
            </button>
          </div>

          {/* Daylight Themes */}
          <div className="space-y-2 border-t-2 border-dashed border-[#e2d9c8] pt-4">
            <h3 className="text-xs font-bold text-[#4a3f5c]">晴日派对配色</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {PALETTE_LIST.map((pid) => {
                const p = PALETTES[pid];
                const active = config.palette === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => update('palette', pid)}
                    className="pixel-btn flex items-center gap-2.5 rounded-md px-3 py-2 text-left"
                    style={{
                      backgroundColor: active ? '#fff8e1' : '#ffffff',
                      borderColor: active ? p.accent : '#2d233d',
                    }}
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 overflow-hidden rounded-sm border-2 border-[#2d233d]"
                      style={{
                        background: `linear-gradient(180deg, ${p.skyTop} 0%, ${p.skyBottom} 55%, ${p.grassTop} 55%, ${p.grassMid} 100%)`,
                      }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-[#2d233d]">{p.name}</span>
                      <span className="block truncate text-[10px] text-[#7a6c8a]">{p.subtitle}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Blessing message & templates */}
          <div className="space-y-2 border-t-2 border-dashed border-[#e2d9c8] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#4a3f5c]">生日祝福文案</h3>
              <span className="font-pixel text-[11px] text-[#7a6c8a]">
                {config.message.length}/100
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BLESSING_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl.id)}
                  className="pixel-btn whitespace-nowrap shrink-0 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-[#2d233d]"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              maxLength={100}
              value={config.message}
              onChange={(e) => update('message', e.target.value)}
              placeholder="写下你的生日祝福…"
              className="pixel-input w-full resize-none rounded-md px-3 py-2 text-sm leading-relaxed text-[#2d233d]"
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="space-y-2 border-t-2 border-[#2d233d] bg-[#faf4e6] px-5 py-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCopyShareLink}
              className="pixel-btn flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2.5 text-xs font-bold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? '已复制!' : '复制分享链接'}
            </button>
            <button
              type="button"
              onClick={onExportPoster}
              className="pixel-btn flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-white px-3 py-2.5 text-xs font-bold text-[#2d233d]"
            >
              <Download className="h-3.5 w-3.5" />
              保存像素贺卡
            </button>
          </div>
          <button
            type="button"
            onClick={() => onChange(getDefaultConfig())}
            className="flex w-full items-center justify-center gap-1 py-1 text-xs text-[#6b5c7a] hover:text-[#2d233d]"
          >
            <RotateCcw className="h-3 w-3" />
            恢复默认内容
          </button>
        </div>
      </aside>
    </div>
  );
}
