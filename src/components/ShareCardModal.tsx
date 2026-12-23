import { Check, Copy, Download, Link2, X } from 'lucide-react';
import { useState } from 'react';
import {
  type BirthdayConfig,
  type LuckyFortune,
  PALETTES,
} from '../types/birthday';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  posterUrl: string;
  config: BirthdayConfig;
  fortune: LuckyFortune;
  onDownload: () => void;
  onCopyLink: () => void;
  linkCopied: boolean;
}

export function ShareCardModal({
  open,
  onClose,
  posterUrl,
  config,
  fortune,
  onDownload,
  onCopyLink,
  linkCopied,
}: ShareCardModalProps) {
  const [captionCopied, setCaptionCopied] = useState(false);
  const theme = PALETTES[config.palette];

  if (!open) return null;

  const caption = `今天是「${config.recipient}」的像素生日趴 🎂 小动物们准备了蛋糕、礼花和今日幸运数字 NO.${String(
    fortune.luckyNumber
  ).padStart(2, '0')}（${fortune.luckyColorName}）！点开就能吹蜡烛许愿、戳气球、发弹幕祝福～`;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = caption;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCaptionCopied(true);
    window.setTimeout(() => setCaptionCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d233d]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="分享像素生日贺卡"
    >
      <div className="pixel-card animate-pop-in flex max-h-[92vh] w-full max-w-[440px] flex-col overflow-hidden rounded-xl bg-[#fffdf7]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#2d233d] bg-[#fff4d6] px-5 py-3.5">
          <div>
            <h2 className="font-pixel-cn text-base font-bold text-[#2d233d]">
              像素拍立得 · 一键分享
            </h2>
            <p className="text-[11px] text-[#6b5c7a]">保存图片或复制链接，把整座派对送给TA</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭分享弹窗"
            className="pixel-btn flex h-8 w-8 items-center justify-center rounded-md bg-white text-[#2d233d]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="drawer-scroll flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Crisp Polaroid preview */}
          <div className="flex justify-center rounded-lg border-2 border-dashed border-[#dfd5c4] bg-[#faf4e6] p-3">
            {posterUrl ? (
              <img
                src={posterUrl}
                alt={`${config.recipient}的像素生日贺卡预览`}
                className="max-h-[340px] w-auto rounded-sm border-2 border-[#2d233d] shadow-[4px_4px_0_#2d233d]"
              />
            ) : (
              <div className="py-12 text-xs text-[#6b5c7a]">正在生成贺卡预览…</div>
            )}
          </div>

          {/* Ready-to-send social caption */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#4a3f5c]">配文模板（发微信/朋友圈）</span>
              <button
                type="button"
                onClick={handleCopyCaption}
                className="flex items-center gap-1 text-xs font-bold transition-opacity hover:opacity-80"
                style={{ color: theme.accent }}
              >
                {captionCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {captionCopied ? '已复制配文!' : '复制配文'}
              </button>
            </div>
            <div className="rounded-md border-2 border-[#2d233d] bg-white px-3 py-2.5 text-xs leading-relaxed text-[#4a3f5c]">
              {caption}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-2.5 border-t-2 border-[#2d233d] bg-[#faf4e6] px-5 py-3.5">
          <button
            type="button"
            onClick={onDownload}
            className="pixel-btn font-pixel-cn flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2.5 text-xs font-bold"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <Download className="h-4 w-4" />
            保存高清贺卡
          </button>
          <button
            type="button"
            onClick={onCopyLink}
            className="pixel-btn font-pixel-cn flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-white px-3 py-2.5 text-xs font-bold text-[#2d233d]"
          >
            {linkCopied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            {linkCopied ? '链接已复制!' : '复制派对链接'}
          </button>
        </div>
      </div>
    </div>
  );
}
