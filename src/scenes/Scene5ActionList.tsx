import { useState } from 'react';
import { Character } from '../components/Characters';
import { sound } from '../utils/sound';

const NEVER_DO = [
  '绝不借钱投资，不碰高息杠杆',
  '绝不用随时要花的生活费假装资本',
  '绝不因单价“便宜”乱买垃圾资产',
];

const MUST_DO = [
  '把注意力放在「盈亏比例」而不是绝对金额',
  '先留好应急钱，给多余闲钱判“无期徒刑”',
  '尽早用小额资金实战复盘，养成长期思考习惯',
];

interface Scene5Props {
  onRestart: () => void;
}

export function Scene5ActionList({ onRestart }: Scene5Props) {
  const [missedYears, setMissedYears] = useState(3);
  const [seedAmount, setSeedAmount] = useState(5000);
  const [neverChecked, setNeverChecked] = useState<boolean[]>([true, true, true]);
  const [mustChecked, setMustChecked] = useState<boolean[]>([true, true, true]);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const toggleNever = (idx: number) => {
    sound.playClick();
    setNeverChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const toggleMust = (idx: number) => {
    sound.playClick();
    setMustChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const handleDownloadCard = () => {
    sound.playStamp('good');
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

    const selectedNever = NEVER_DO.filter((_, i) => neverChecked[i]);
    const selectedMust = MUST_DO.filter((_, i) => mustChecked[i]);

    const width = 920;
    const height = 1040;
    const dpr = 2; // 2x HiDPI crisp PNG for mobile Retina screens (1840x2080)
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

    // Header
    ctx.fillStyle = '#D98218';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`你到底有没有资本 · 行动清单纪念卡   |   ${dateStr}`, cx + 44, cy + 66);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 40px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('我的有效资本起步单', cx + 44, cy + 124);

    // Stamp
    ctx.save();
    ctx.translate(cx + cw - 148, cy + 104);
    ctx.rotate(-0.08);
    const stampColor = seedAmount === 0 ? '#D98218' : '#2E8B57';
    ctx.fillStyle = seedAmount === 0 ? '#FEF4E2' : '#E6F4EC';
    ctx.fillRect(-102, -30, 204, 60);
    ctx.strokeStyle = stampColor;
    ctx.lineWidth = 5;
    ctx.strokeRect(-102, -30, 204, 60);
    ctx.fillStyle = stampColor;
    ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(seedAmount === 0 ? '先攒应急钱' : '今天就开始', 0, 10);
    ctx.restore();
    ctx.textAlign = 'left';

    // Key metrics panel
    ctx.fillStyle = seedAmount === 0 ? '#FEF4E2' : '#E6F4EC';
    ctx.strokeStyle = '#2B2826';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx + 44, cy + 168, cw - 88, 152, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#645D56';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('第一笔“无期徒刑”起步资金', cx + 70, cy + 214, 360);
    ctx.fillText('曾经错过的实战成长期', cx + 468, cy + 214, 300);

    ctx.fillStyle = seedAmount === 0 ? '#D98218' : '#2E8B57';
    ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(seedAmount === 0 ? '先攒应急钱' : `¥${seedAmount.toLocaleString()}`, cx + 70, cy + 278, 360);

    ctx.fillStyle = missedYears > 0 ? '#D98218' : '#2E8B57';
    if (missedYears === 0) {
      ctx.font = 'bold 40px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('从今天起！', cx + 468, cy + 278, 300);
    } else {
      ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
      const yrText = `${missedYears} 年`;
      ctx.fillText(yrText, cx + 468, cy + 278, 160);
      const yrW = ctx.measureText(yrText).width;
      ctx.fillStyle = '#645D56';
      ctx.font = 'bold 20px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('· 今天补上', cx + 476 + yrW, cy + 274, 150);
    }

    // Never do list
    let y = cy + 382;
    ctx.fillStyle = '#D6453A';
    ctx.font = 'bold 25px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('🚫 绝对不能做的事', cx + 44, y);
    y += 42;
    ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
    if (selectedNever.length === 0) {
      ctx.fillStyle = '#645D56';
      ctx.fillText('（未勾选）', cx + 48, y);
      y += 42;
    } else {
      selectedNever.forEach((item) => {
        ctx.fillStyle = '#D6453A';
        ctx.fillText('✕', cx + 48, y);
        ctx.fillStyle = '#2B2826';
        ctx.fillText(item, cx + 84, y);
        y += 42;
      });
    }

    // Must do list
    y += 24;
    ctx.fillStyle = '#2E8B57';
    ctx.font = 'bold 25px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('✅ 从此必须做的事', cx + 44, y);
    y += 42;
    ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
    if (selectedMust.length === 0) {
      ctx.fillStyle = '#645D56';
      ctx.fillText('（未勾选）', cx + 48, y);
      y += 42;
    } else {
      selectedMust.forEach((item) => {
        ctx.fillStyle = '#2E8B57';
        ctx.fillText('✓', cx + 48, y);
        ctx.fillStyle = '#2B2826';
        ctx.fillText(item, cx + 84, y);
        y += 42;
      });
    }

    // Footer + Credits
    const footY = cy + ch - 110;
    ctx.strokeStyle = 'rgba(43, 40, 38, 0.25)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(cx + 44, footY - 28);
    ctx.lineTo(cx + cw - 44, footY - 28);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('“关于资本的思考，一旦开始就不应该停止。”', cx + 44, footY + 8);

    ctx.fillStyle = '#645D56';
    ctx.font = '19px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('交互科普剧场 · GitHub @lixue-lucky · 微信公众号：李雪的成长笔记', cx + 44, footY + 48);
    ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('注：本卡片纯本地生成，仅作观念备忘，不构成任何具体投资建议。', cx + 44, footY + 78);

    const dataUrl = canvas.toDataURL('image/png');
    setPreviewUrl(dataUrl);

    const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
    if (isWeChat) {
      setExportMsg('高清卡片已生成！请直接长按下方图片保存到相册或转发给朋友 👇');
    } else {
      try {
        const link = document.createElement('a');
        link.download = `你到底有没有资本-行动单-${dateStr}.png`;
        link.href = dataUrl;
        link.click();
      } catch {
        // Fallback to inline preview image below
      }
      setExportMsg('高清卡片已生成！电脑端已自动下载，手机端也可直接长按下方图片保存 👇');
    }
  };

  return (
    <div>
      <div className="stage-canvas weather-sunny">
        {/* Top companion + 2 soulful sliders */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <Character id="turtle" mood="happy" size={64} />
          <div>
            <div style={{ fontSize: 16, fontWeight: 900 }}>知道没用，做到才行——30 秒拉一张你的严肃清单</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>纯浏览器本地计算，不上传任何数字</div>
          </div>
        </div>

        {/* Question 1: Missed years */}
        <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.25)', borderRadius: 12, padding: '10px 14px', marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
            <span>① 如果 ¥5,000 就能正儿八经开始，你最早几年前其实就能起步？</span>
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

        {/* Question 2: Amount for life sentence */}
        <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.25)', borderRadius: 12, padding: '10px 14px', marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
            <span>② 留好日常应急钱后，今天你敢给多少钱判“无期徒刑”？</span>
            <span className={seedAmount === 0 ? 'text-amber' : 'text-green'}>¥{seedAmount.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100000}
            step={1000}
            value={seedAmount}
            onChange={(e) => {
              sound.playTick();
              setSeedAmount(Number(e.target.value));
            }}
          />
          <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>
            {seedAmount === 0
              ? '没关系，先从每月攒下第一笔应急钱开始，把安全垫打牢就是最好的起步。'
              : seedAmount < 5000
                ? '很轻盈的练手起点！几千块正好低成本磨炼盈亏比例与心态。'
                : seedAmount <= 20000
                  ? '很好！这就是你第一笔真正的有效资本——从现在起，心平气和忘掉它的短期涨跌。'
                  : '相当扎实的起步资本！请务必确认这笔钱放很多年，也完全不影响日常吃住行。'}
          </div>
        </div>

        {/* Question 3: Never do vs Must do */}
        <div style={{ fontSize: 12, color: 'var(--ink-soft)', fontWeight: 700, marginBottom: 6 }}>
          ③ 确认你的严肃承诺（已勾 {neverChecked.filter(Boolean).length + mustChecked.filter(Boolean).length} / 6 条，取消勾选会实时同步到导出的 PNG）：
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10, marginBottom: 14 }}>
          <div style={{ background: 'var(--red-soft)', border: '1.5px solid var(--red)', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--red)', marginBottom: 6 }}>🚫 绝对不能做</div>
            {NEVER_DO.map((item, idx) => (
              <label key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12.5, marginBottom: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={neverChecked[idx]} onChange={() => toggleNever(idx)} style={{ marginTop: 3, accentColor: 'var(--red)' }} />
                <span>{item}</span>
              </label>
            ))}
          </div>

          <div style={{ background: 'var(--green-soft)', border: '1.5px solid var(--green)', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--green)', marginBottom: 6 }}>✅ 从此必须做</div>
            {MUST_DO.map((item, idx) => (
              <label key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12.5, marginBottom: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={mustChecked[idx]} onChange={() => toggleMust(idx)} style={{ marginTop: 3, accentColor: 'var(--green)' }} />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="button" className="btn btn-green" style={{ width: '100%' }} onClick={handleDownloadCard}>
          🖼️ 保存我的《你到底有没有资本》行动清单卡（PNG）
        </button>

        {exportMsg && (
          <div style={{ marginTop: 10, textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: 'var(--green)' }}>
            {exportMsg}
          </div>
        )}

        {previewUrl && (
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <img
              src={previewUrl}
              alt="我的《你到底有没有资本》行动清单卡预览"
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
