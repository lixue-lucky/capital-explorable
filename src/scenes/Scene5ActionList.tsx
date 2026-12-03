import { useState } from 'react';
import { Character } from '../components/Characters';
import { sound } from '../utils/sound';

const NEVER_SUGGESTIONS = [
  '绝不借钱投资，不碰高息杠杆',
  '绝不用生活费假装资本',
  '绝不听消息追涨杀跌',
  '绝不因单价便宜买垃圾股',
];

const MUST_SUGGESTIONS = [
  '盯紧盈亏比例，不纠结绝对值',
  '闲钱判无期徒刑，忘掉短期波动',
  '每笔操作写下买入理由并复盘',
  '持续学习，只买看得懂的好资产',
];

const FUNDED_NEXT_STEPS = [
  { id: 'isolate', label: '📦 隔出独立的“长期闲钱账户”，与生活费物理隔离' },
  { id: 'learn', label: '📚 先放货币基金，花 30 天读懂 1 本经典投资书/宽基常识' },
  { id: 'practice', label: '🧪 拿起步金的 10% 极小额试水，写下第一篇实战复盘日记' },
  { id: 'custom', label: '✍️ 自定义我的明天第一步…' },
] as const;

const ZERO_NEXT_STEPS = [
  { id: 'journal', label: '📒 建一份《观察复盘日记》，用模拟盘零成本记录第一笔“买入理由”' },
  { id: 'read', label: '📚 花 30 天读懂 1 本经典投资书或宽基指数常识' },
  { id: 'save', label: '🐷 制定每月定额存钱计划，攒出自己的第一笔应急钱' },
  { id: 'custom', label: '✍️ 自定义我的明天第一步…' },
] as const;

type NextStepId =
  | (typeof FUNDED_NEXT_STEPS)[number]['id']
  | (typeof ZERO_NEXT_STEPS)[number]['id'];

interface Scene5Props {
  onRestart: () => void;
}

/** Helper to wrap CJK/Latin mixed text cleanly inside maxWidth on Canvas */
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

export function Scene5ActionList({ onRestart }: Scene5Props) {
  const [missedYears, setMissedYears] = useState(3);
  const [seedAmount, setSeedAmount] = useState(5000);

  // User-authored rules (max 3 each)
  const [neverItems, setNeverItems] = useState<string[]>([]);
  const [neverDraft, setNeverDraft] = useState('');

  const [mustItems, setMustItems] = useState<string[]>([]);
  const [mustDraft, setMustDraft] = useState('');

  // Concrete "What do I do tomorrow?" bridge (linked with seedAmount === 0)
  const [nextStepId, setNextStepId] = useState<NextStepId>('isolate');
  const [customNextStep, setCustomNextStep] = useState('');
  const [signerName, setSignerName] = useState('');

  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const isZero = seedAmount === 0;
  const activeStepOptions = isZero ? ZERO_NEXT_STEPS : FUNDED_NEXT_STEPS;

  const handleSeedChange = (nextVal: number) => {
    sound.playTick();
    const wasZero = seedAmount === 0;
    const willBeZero = nextVal === 0;
    setSeedAmount(nextVal);
    if (!wasZero && willBeZero && nextStepId !== 'custom') {
      setNextStepId('journal');
    } else if (wasZero && !willBeZero && nextStepId !== 'custom') {
      setNextStepId('isolate');
    }
  };

  const addNever = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || neverItems.includes(trimmed) || neverItems.length >= 3) return;
    sound.playClick();
    setNeverItems((prev) => [...prev, trimmed]);
    setNeverDraft('');
  };

  const removeNever = (idx: number) => {
    sound.playClick();
    setNeverItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const addMust = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || mustItems.includes(trimmed) || mustItems.length >= 3) return;
    sound.playClick();
    setMustItems((prev) => [...prev, trimmed]);
    setMustDraft('');
  };

  const removeMust = (idx: number) => {
    sound.playClick();
    setMustItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const resolvedNextStep = (() => {
    if (nextStepId === 'custom') {
      return (
        customNextStep.trim() ||
        (isZero
          ? '用模拟盘和观察笔记练眼力，同时攒下第一笔应急钱'
          : '先隔出一笔长期闲钱，开启自己的实战学习')
      );
    }
    const found = activeStepOptions.find((s) => s.id === nextStepId);
    return found ? found.label : activeStepOptions[0].label;
  })();

  const handleDownloadCard = () => {
    sound.playStamp('good');
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

    const finalNever = [...neverItems];
    if (neverDraft.trim() && !finalNever.includes(neverDraft.trim()) && finalNever.length < 3) {
      finalNever.push(neverDraft.trim());
    }
    const finalMust = [...mustItems];
    if (mustDraft.trim() && !finalMust.includes(mustDraft.trim()) && finalMust.length < 3) {
      finalMust.push(mustDraft.trim());
    }

    const displayNever = finalNever.length > 0 ? finalNever : ['（留白：先想清楚自己最不能碰的红线）'];
    const displayMust = finalMust.length > 0 ? finalMust : ['（留白：写下一条从此必须坚持的习惯）'];

    const width = 920;
    const height = 1220;
    const dpr = 2; // 1840 x 2440 crisp HiDPI PNG
    const canvas = document.createElement('canvas');
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Warm paper background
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

    // Header + Date
    ctx.fillStyle = '#D98218';
    ctx.font = 'bold 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`你到底有没有资本 · 行动契约卡   |   ${dateStr}`, cx + 44, cy + 64);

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
    ctx.fillText('启航本金', cx + 70, cy + 206, 360);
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

    // Never do list (mark user-authored custom items with ✨)
    let y = cy + 362;
    ctx.fillStyle = '#D6453A';
    ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('🚫 我给自己立的红线（绝对不能做）', cx + 44, y);
    y += 40;
    ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
    displayNever.forEach((item) => {
      const isCustomItem = finalNever.length > 0 && !NEVER_SUGGESTIONS.includes(item);
      ctx.fillStyle = '#D6453A';
      ctx.fillText('✕', cx + 48, y);
      ctx.fillStyle = finalNever.length > 0 ? '#2B2826' : '#645D56';
      y = drawWrappedText(ctx, isCustomItem ? `✨ ${item}` : item, cx + 82, y, cw - 140, 34, 2);
      y += 6;
    });

    // Must do list (mark user-authored custom items with ✨)
    y += 16;
    ctx.fillStyle = '#2E8B57';
    ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('✅ 我从此必须坚持的事', cx + 44, y);
    y += 40;
    ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
    displayMust.forEach((item) => {
      const isCustomItem = finalMust.length > 0 && !MUST_SUGGESTIONS.includes(item);
      ctx.fillStyle = '#2E8B57';
      ctx.fillText('✓', cx + 48, y);
      ctx.fillStyle = finalMust.length > 0 ? '#2B2826' : '#645D56';
      y = drawWrappedText(ctx, isCustomItem ? `✨ ${item}` : item, cx + 82, y, cw - 140, 34, 2);
      y += 6;
    });

    // Tomorrow's concrete step box
    const stepBoxY = Math.max(y + 16, cy + ch - 278);
    ctx.fillStyle = '#E9F1F8';
    ctx.strokeStyle = '#3B6FA0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx + 44, stepBoxY, cw - 88, 120, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3B6FA0';
    ctx.font = 'bold 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('🚀 明天就能迈出的第 1 小步', cx + 68, stepBoxY + 38);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    drawWrappedText(ctx, resolvedNextStep, cx + 68, stepBoxY + 76, cw - 136, 30, 2);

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
      '交互科普剧场 · 微信公众号：李雪的成长笔记   |   仅作个人观念备忘，不构成投资建议',
      cx + 44,
      footY + 78,
      cw - 88
    );

    const dataUrl = canvas.toDataURL('image/png');
    setPreviewUrl(dataUrl);

    const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
    if (isWeChat) {
      setExportMsg('《我的有效资本启航契约》已生成！请直接长按下方图片保存到相册或发朋友圈 👇');
    } else {
      try {
        const link = document.createElement('a');
        link.download = `我的有效资本启航契约-${dateStr}.png`;
        link.href = dataUrl;
        link.click();
      } catch {
        // Fallback to inline preview image below
      }
      setExportMsg('《我的有效资本启航契约》已生成！电脑端已自动下载，手机端可直接长按下方图片保存 👇');
    }
  };

  return (
    <div>
      <div className="stage-canvas weather-sunny">
        {/* Top companion */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <Character id="turtle" mood="happy" size={62} />
          <div>
            <div style={{ fontSize: 16, fontWeight: 900 }}>亲手写下你的资本契约——写下来的，才真正属于你</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>纯浏览器本地生成，不上传任何文字与数字</div>
          </div>
        </div>

        {/* Question 1: Missed years */}
        <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.25)', borderRadius: 12, padding: '10px 14px', marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
            <span>① 如果 ¥5,000 就能起步，你最早几年前其实就能开始？</span>
            <span className="text-amber">{missedYears === 0 ? '就是今年' : `${missedYears} 年前`}</span>
          </div>
          <input
            type="range"
            min={0}
            max={15}
            step={1}
            value={missedYears}
            onChange={(e) => {
              sound.playTick();
              setMissedYears(Number(e.target.value));
            }}
          />
          <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>
            {missedYears === 0
              ? '太棒了！你现在就站在起跑线上，一秒钟都没浪费。'
              : `你其实已经悄悄错过了 ${missedYears} 年的实战成长期——那都是你有限生命的一部分！好消息是，第二好的开始时间就是今天。`}
          </div>
        </div>

        {/* Question 2: Seed amount with 3-tier tailored feedback */}
        <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.25)', borderRadius: 12, padding: '10px 14px', marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
            <span>② 留好日常应急钱后，今天你敢给多少钱判“无期徒刑”？</span>
            <span className={isZero ? 'text-amber' : 'text-green'}>
              {isZero ? '¥0 · 智慧先起步' : `¥${seedAmount.toLocaleString()}`}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100000}
            step={500}
            value={seedAmount}
            onChange={(e) => handleSeedChange(Number(e.target.value))}
          />
          <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>
            {isZero
              ? '没关系！钱还没攒够，智慧可以先起步——今天先用「模拟盘 + 观察笔记」练脑子里的眼力，同时攒下第一笔应急钱。'
              : seedAmount < 5000
                ? '哪怕只有几百、几千块，真金白银带来的心跳感也是模拟盘练不出来的——这就是你最便宜、也最好的实战教练。'
                : '很好！这就是你第一笔真正的有效资本——从现在起，心平气和忘掉它的短期涨跌。'}
          </div>
        </div>

        {/* Question 3: Self-authored Never Do & Must Do with inspiration chips */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10, marginBottom: 12 }}>
          {/* Never Do builder */}
          <div style={{ background: 'var(--red-soft)', border: '1.5px solid var(--red)', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 900, color: 'var(--red)', marginBottom: 6 }}>
              <span>③ 🚫 绝对不能做（亲手写或点灵感）</span>
              <span>{neverItems.length}/3</span>
            </div>

            {neverItems.map((item, idx) => {
              const isCustomItem = !NEVER_SUGGESTIONS.includes(item);
              return (
                <div
                  key={`${item}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    padding: '5px 8px',
                    marginBottom: 5,
                    background: '#FFFDF8',
                    border: '1.5px solid rgba(214,69,58,0.45)',
                    borderRadius: 8,
                    fontSize: 12.5,
                    fontWeight: 700,
                  }}
                >
                  <span>
                    ✕ {isCustomItem ? '✨ ' : ''}
                    {item}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNever(idx)}
                    aria-label="删除此条"
                    style={{ border: 'none', background: 'transparent', color: 'var(--ink-soft)', cursor: 'pointer', fontSize: 13, padding: '0 2px' }}
                  >
                    ×
                  </button>
                </div>
              );
            })}

            {neverItems.length < 3 && (
              <div style={{ display: 'flex', gap: 5, marginBottom: 6 }}>
                <input
                  type="text"
                  value={neverDraft}
                  onChange={(e) => setNeverDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addNever(neverDraft);
                    }
                  }}
                  maxLength={28}
                  placeholder="写下你最不能碰的一条红线…"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '6px 8px',
                    fontSize: 12.5,
                    fontFamily: 'inherit',
                    background: '#FFFDF8',
                    border: '1.5px solid var(--red)',
                    borderRadius: 8,
                    color: 'var(--ink)',
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => addNever(neverDraft)}
                  disabled={!neverDraft.trim()}
                >
                  添加
                </button>
              </div>
            )}

            {neverItems.length < 3 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {NEVER_SUGGESTIONS.filter((s) => !neverItems.includes(s)).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => addNever(sug)}
                    style={{
                      border: '1px dashed rgba(214,69,58,0.55)',
                      background: 'rgba(255,253,248,0.75)',
                      color: '#9b2d24',
                      borderRadius: 999,
                      padding: '2px 8px',
                      fontSize: 11,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Must Do builder */}
          <div style={{ background: 'var(--green-soft)', border: '1.5px solid var(--green)', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 900, color: 'var(--green)', marginBottom: 6 }}>
              <span>③ ✅ 从此必须做（亲手写或点灵感）</span>
              <span>{mustItems.length}/3</span>
            </div>

            {mustItems.map((item, idx) => {
              const isCustomItem = !MUST_SUGGESTIONS.includes(item);
              return (
                <div
                  key={`${item}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    padding: '5px 8px',
                    marginBottom: 5,
                    background: '#FFFDF8',
                    border: '1.5px solid rgba(46,139,87,0.45)',
                    borderRadius: 8,
                    fontSize: 12.5,
                    fontWeight: 700,
                  }}
                >
                  <span>
                    ✓ {isCustomItem ? '✨ ' : ''}
                    {item}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeMust(idx)}
                    aria-label="删除此条"
                    style={{ border: 'none', background: 'transparent', color: 'var(--ink-soft)', cursor: 'pointer', fontSize: 13, padding: '0 2px' }}
                  >
                    ×
                  </button>
                </div>
              );
            })}

            {mustItems.length < 3 && (
              <div style={{ display: 'flex', gap: 5, marginBottom: 6 }}>
                <input
                  type="text"
                  value={mustDraft}
                  onChange={(e) => setMustDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addMust(mustDraft);
                    }
                  }}
                  maxLength={28}
                  placeholder="写下你从此要坚持的一个习惯…"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '6px 8px',
                    fontSize: 12.5,
                    fontFamily: 'inherit',
                    background: '#FFFDF8',
                    border: '1.5px solid var(--green)',
                    borderRadius: 8,
                    color: 'var(--ink)',
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => addMust(mustDraft)}
                  disabled={!mustDraft.trim()}
                >
                  添加
                </button>
              </div>
            )}

            {mustItems.length < 3 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {MUST_SUGGESTIONS.filter((s) => !mustItems.includes(s)).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => addMust(sug)}
                    style={{
                      border: '1px dashed rgba(46,139,87,0.55)',
                      background: 'rgba(255,253,248,0.75)',
                      color: '#1e643d',
                      borderRadius: 999,
                      padding: '2px 8px',
                      fontSize: 11,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Question 4: Tomorrow's concrete step (auto-adapts to ¥0 state!) */}
        <div style={{ background: 'var(--blue-soft)', border: '1.5px solid var(--blue)', borderRadius: 12, padding: '10px 14px', marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--blue)', marginBottom: 8 }}>
            {isZero
              ? '④ 零元也能先练智慧！选一个「明天就能迈出的第 1 小步」：'
              : '④ 知道今天就能开始了，然后呢？选一个「明天就能迈出的第 1 小步」：'}
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {activeStepOptions.map((st) => {
              const active = nextStepId === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setNextStepId(st.id);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '7px 10px',
                    fontSize: 12.5,
                    fontWeight: active ? 800 : 600,
                    fontFamily: 'inherit',
                    color: 'var(--ink)',
                    background: active ? '#FFFDF8' : 'rgba(255,253,248,0.55)',
                    border: `1.5px solid ${active ? 'var(--blue)' : 'rgba(59,111,160,0.3)'}`,
                    borderRadius: 8,
                    cursor: 'pointer',
                  }}
                >
                  {active ? '● ' : '○ '}
                  {st.label}
                </button>
              );
            })}
          </div>
          {nextStepId === 'custom' && (
            <input
              type="text"
              value={customNextStep}
              onChange={(e) => setCustomNextStep(e.target.value)}
              maxLength={36}
              placeholder="写下你明天准备做的第一件小事（例如：整理收支账单、读《聪明的投资者》）"
              style={{
                width: '100%',
                marginTop: 8,
                padding: '7px 10px',
                fontSize: 12.5,
                fontFamily: 'inherit',
                background: '#FFFDF8',
                border: '1.5px solid var(--blue)',
                borderRadius: 8,
                color: 'var(--ink)',
              }}
            />
          )}
        </div>

        {/* Optional signature + Export button */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <input
            type="text"
            value={signerName}
            onChange={(e) => setSignerName(e.target.value)}
            maxLength={12}
            placeholder="立誓人昵称（选填）"
            style={{
              width: 156,
              padding: '10px 12px',
              fontSize: 13.5,
              fontFamily: 'inherit',
              background: 'var(--paper)',
              border: '2px solid var(--ink-border)',
              borderRadius: 12,
              color: 'var(--ink)',
            }}
          />
          <button type="button" className="btn btn-green" style={{ flex: 1, minWidth: 210 }} onClick={handleDownloadCard}>
            🖼️ 生成我的《有效资本启航契约》PNG
          </button>
        </div>

        {exportMsg && (
          <div style={{ marginTop: 10, textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: 'var(--green)' }}>
            {exportMsg}
          </div>
        )}

        {previewUrl && (
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <img
              src={previewUrl}
              alt="《我的有效资本启航契约》PNG 预览"
              style={{
                width: '100%',
                maxWidth: 420,
                height: 'auto',
                borderRadius: 12,
                border: '2px solid var(--ink-border)',
                boxShadow: '3px 3px 0 var(--ink-border)',
              }}
            />
          </div>
        )}
      </div>

      {/* Epilogue */}
      <div className="narrative-deck">
        <p className="subtitle-text" style={{ fontSize: 16 }}>
          <strong>“关于资本的思考，一旦开始就不应该停止。”</strong>
        </p>

        <div className="action-row">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              sound.playPageTurn();
              onRestart();
            }}
          >
            ↺ 重新开始玩一遍
          </button>
        </div>
      </div>
    </div>
  );
}
