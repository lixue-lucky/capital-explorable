import {
  MUST_SUGGESTIONS_FUNDED,
  MUST_SUGGESTIONS_ZERO,
  NEVER_SUGGESTIONS,
} from '../state/intuitionQuiz.ts';

export interface ContractCardPayload {
  missedYears: number;
  seedAmount: number;
  neverItems: string[];
  mustItems: string[];
  signerName: string;
  journeyBadgeText?: string;
}

export interface ExportCardOutcome {
  dataUrl: string;
  isWeChat: boolean;
  message: string;
}

/** Wrap CJK/Latin mixed text cleanly inside maxWidth on Canvas */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const chars = Array.from(text);
  let line = '';
  let linesDrawn = 0;

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      linesDrawn++;
      if (linesDrawn >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = chars[i];
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

/** Generate 1840x2080 (2x HiDPI) warm-paper PNG contract card locally */
export function generateAndExportContractCard(payload: ContractCardPayload): ExportCardOutcome | null {
  const { missedYears, seedAmount, neverItems, mustItems, signerName, journeyBadgeText } = payload;
  const isZero = seedAmount <= 0;
  const allMustPresets = [...MUST_SUGGESTIONS_FUNDED, ...MUST_SUGGESTIONS_ZERO];

  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;

  const displayNever =
    neverItems.length > 0 ? neverItems : ['（留白：先想清楚自己最不能碰的红线）'];
  const displayMust =
    mustItems.length > 0 ? mustItems : ['（留白：写下一条从此必须坚持的习惯）'];

  const width = 920;
  const height = 1040;
  const dpr = 2; // 1840 x 2080 crisp HiDPI PNG
  const canvas = document.createElement('canvas');
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(dpr, dpr);

  // Warm paper background + dot grid
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(43, 40, 38, 0.075)';
  for (let x = 24; x < width; x += 24) {
    for (let y = 24; y < height; y += 24) {
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main card + hard shadow
  const cx = 46;
  const cy = 46;
  const cw = width - 92;
  const ch = height - 92;
  ctx.fillStyle = '#2B2826';
  ctx.beginPath();
  ctx.roundRect(cx + 8, cy + 8, cw, ch, 24);
  ctx.fill();

  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = '#2B2826';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 24);
  ctx.fill();
  ctx.stroke();

  // Header + Date + Optional Journey Badge
  ctx.fillStyle = '#D98218';
  ctx.font = 'bold 19px "PingFang SC", "Microsoft YaHei", sans-serif';
  const headerSubtitle = journeyBadgeText
    ? `你到底有没有资本 · ${journeyBadgeText}   |   ${dateStr}`
    : `你到底有没有资本 · 行动契约卡   |   ${dateStr}`;
  ctx.fillText(headerSubtitle, cx + 44, cy + 64, cw - 280);

  ctx.fillStyle = '#2B2826';
  ctx.font = 'bold 38px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('《我的有效资本启航契约》', cx + 34, cy + 122, 530);

  // Stamp
  ctx.save();
  ctx.translate(cx + cw - 146, cy + 104);
  ctx.rotate(-0.08);
  const stampColor = isZero ? '#D98218' : '#2E8B57';
  ctx.fillStyle = isZero ? '#FEF4E2' : '#E6F4EC';
  ctx.fillRect(-102, -30, 204, 60);
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(-102, -30, 204, 60);
  ctx.fillStyle = stampColor;
  ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isZero ? '智慧先起步' : '今天就开始', 0, 10);
  ctx.restore();
  ctx.textAlign = 'left';

  // Key metrics panel
  ctx.fillStyle = isZero ? '#FEF4E2' : '#E6F4EC';
  ctx.strokeStyle = '#2B2826';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx + 44, cy + 162, cw - 88, 144, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#645D56';
  ctx.font = 'bold 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('判“无期徒刑”的启航闲钱', cx + 70, cy + 206, 360);
  ctx.fillText('曾经错过的实战成长期', cx + 468, cy + 206, 300);

  if (isZero) {
    ctx.fillStyle = '#D98218';
    ctx.font = 'bold 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('¥0 · 虚拟盘智慧起步', cx + 70, cy + 268, 360);
  } else {
    ctx.fillStyle = '#2E8B57';
    ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`¥${seedAmount.toLocaleString()}`, cx + 70, cy + 270, 360);
  }

  ctx.fillStyle = missedYears > 0 ? '#D98218' : '#2E8B57';
  if (missedYears === 0) {
    ctx.font = 'bold 38px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('从今天起！', cx + 468, cy + 270, 300);
  } else {
    ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
    const yrText = `${missedYears} 年`;
    ctx.fillText(yrText, cx + 468, cy + 270, 160);
    const yrW = ctx.measureText(yrText).width;
    ctx.fillStyle = '#645D56';
    ctx.font = 'bold 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('· 今天补上', cx + 476 + yrW, cy + 266, 150);
  }

  // Never do list
  let y = cy + 368;
  ctx.fillStyle = '#D6453A';
  ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('🚫 我给自己立的红线（绝对不能做）', cx + 44, y);
  y += 42;
  ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
  displayNever.forEach((item) => {
    const isCustomItem = neverItems.length > 0 && !NEVER_SUGGESTIONS.includes(item);
    ctx.fillStyle = '#D6453A';
    ctx.fillText('✕', cx + 48, y);
    ctx.fillStyle = neverItems.length > 0 ? '#2B2826' : '#645D56';
    y = drawWrappedText(ctx, isCustomItem ? `✨ ${item}` : item, cx + 82, y, cw - 140, 36, 2);
    y += 6;
  });

  // Must do list
  y += 22;
  ctx.fillStyle = '#2E8B57';
  ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('✅ 我从此必须坚持的事', cx + 44, y);
  y += 42;
  ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
  displayMust.forEach((item) => {
    const isCustomItem = mustItems.length > 0 && !allMustPresets.includes(item);
    ctx.fillStyle = '#2E8B57';
    ctx.fillText('✓', cx + 48, y);
    ctx.fillStyle = mustItems.length > 0 ? '#2B2826' : '#645D56';
    y = drawWrappedText(ctx, isCustomItem ? `✨ ${item}` : item, cx + 82, y, cw - 140, 36, 2);
    y += 6;
  });

  // Footer: Signer + Shareable URL + Credits
  const footY = cy + ch - 110;
  ctx.strokeStyle = 'rgba(43, 40, 38, 0.25)';
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(cx + 44, footY - 26);
  ctx.lineTo(cx + cw - 44, footY - 26);
  ctx.stroke();
  ctx.setLineDash([]);

  const displaySigner = signerName.trim() || '清醒的长期主义者';
  ctx.fillStyle = '#2B2826';
  ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('“关于资本的思考，一旦开始就不应该停止。”', cx + 44, footY + 8);

  ctx.fillStyle = '#3B6FA0';
  ctx.font = 'bold 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(
    `立誓人：${displaySigner}   ·   lixue-lucky.github.io/capital-explorable`,
    cx + 44,
    footY + 46,
    cw - 88
  );

  ctx.fillStyle = '#645D56';
  ctx.font = '15px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(
    '可玩交互实验 · 微信公众号：李雪的成长笔记   |   仅作个人观念备忘，不构成投资建议',
    cx + 44,
    footY + 78,
    cw - 88
  );

  const dataUrl = canvas.toDataURL('image/png');
  const isWeChat = /MicroMessenger/i.test(navigator.userAgent);

  if (!isWeChat) {
    try {
      const link = document.createElement('a');
      link.download = `我的有效资本启航契约-${dateStr}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Fallback to inline preview image
    }
  }

  return {
    dataUrl,
    isWeChat,
    message: isWeChat
      ? '《我的有效资本启航契约》已生成！请直接长按下方图片保存到相册或发朋友圈 👇'
      : '《我的有效资本启航契约》已生成！电脑端已自动下载，手机端可直接长按下方图片保存 👇',
  };
}
