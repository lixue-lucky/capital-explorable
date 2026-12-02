import { useState } from 'react';
import { Character } from '../components/Characters';
import { sound } from '../utils/sound';

const RULES = [
  '绝不借钱、绝不碰 130% 强平钢丝杠杆',
  '先留够 6 个月应急粮草，绝不动生活费',
  '看相对收益率与好资产，不因单价便宜买单',
  '用输得起的小仓位起步，每次踩坑认真复盘',
  '坚持长期分散，不对单一衰退烂土盲目死扛',
];

interface Scene6Props {
  onRestart: () => void;
}

export function Scene6Finale({ onRestart }: Scene6Props) {
  const [noDebt, setNoDebt] = useState(true);
  const [hasReserve, setHasReserve] = useState(true);
  const [income, setIncome] = useState(12000);
  const [expense, setExpense] = useState(7000);
  const [lockYears, setLockYears] = useState<1 | 3 | 5 | 10>(5);
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const surplus = Math.max(0, income - expense);
  const reserve6m = expense * 6;
  const yearlySeed = Math.round(surplus * 0.3) * 12;
  const ready = noDebt && hasReserve && lockYears >= 5 && yearlySeed > 0;

  const stamp = !noDebt
    ? { text: '先清高息债', tone: 'red' as const }
    : !hasReserve
      ? { text: '先存应急粮', tone: 'amber' as const }
      : lockYears < 5
        ? { text: '期限偏短', tone: 'amber' as const }
        : yearlySeed <= 0
          ? { text: '先做正结余', tone: 'amber' as const }
          : { text: '淡定阿龟就位', tone: 'green' as const };

  const handleDownloadCard = () => {
    sound.playStamp('good');
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

    const width = 920;
    const height = 1040;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
    ctx.fillText(`钱 ≠ 资本 · 互动剧场纪念卡   |   ${dateStr}`, cx + 44, cy + 66);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 40px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('我的起步资本与底线清单', cx + 44, cy + 124);

    // Stamp
    ctx.save();
    ctx.translate(cx + cw - 150, cy + 104);
    ctx.rotate(-0.08);
    const sColor = stamp.tone === 'green' ? '#2E8B57' : stamp.tone === 'red' ? '#D6453A' : '#D98218';
    ctx.fillStyle = stamp.tone === 'green' ? '#E6F4EC' : stamp.tone === 'red' ? '#FDECEA' : '#FEF4E2';
    ctx.fillRect(-108, -30, 216, 60);
    ctx.strokeStyle = sColor;
    ctx.lineWidth = 5;
    ctx.strokeRect(-108, -30, 216, 60);
    ctx.fillStyle = sColor;
    ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stamp.text, 0, 10);
    ctx.restore();
    ctx.textAlign = 'left';

    // Metrics panel
    ctx.fillStyle = ready ? '#E6F4EC' : '#FEF4E2';
    ctx.strokeStyle = '#2B2826';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx + 44, cy + 168, cw - 88, 184, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#645D56';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('年度起步闲钱参考（结余 30%）', cx + 74, cy + 214);
    ctx.fillText('计划锁定年限', cx + 500, cy + 214);

    ctx.fillStyle = ready ? '#2E8B57' : '#D98218';
    ctx.font = 'bold 48px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`¥${yearlySeed.toLocaleString()}`, cx + 74, cy + 278);
    ctx.fillStyle = '#2B2826';
    ctx.fillText(lockYears === 10 ? '10 年以上' : `${lockYears} 年`, cx + 500, cy + 278);

    ctx.fillStyle = '#645D56';
    ctx.font = '19px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(
      `6 个月应急安全线：¥${reserve6m.toLocaleString()}   |   ${noDebt ? '无高息债 ✓' : '先清高息债 !'}   |   ${hasReserve ? '应急金齐 ✓' : '先攒应急金 !'}`,
      cx + 74,
      cy + 328
    );

    // 5 Rules
    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('给自己的 5 条资本铁律', cx + 44, cy + 416);

    let y = cy + 468;
    ctx.font = '23px "PingFang SC", "Microsoft YaHei", sans-serif';
    RULES.forEach((r) => {
      ctx.fillStyle = '#2E8B57';
      ctx.fillText('🐢', cx + 44, y);
      ctx.fillStyle = '#2B2826';
      ctx.fillText(r, cx + 86, y);
      y += 48;
    });

    // Footer + Credits
    const footY = cy + ch - 114;
    ctx.strokeStyle = 'rgba(43, 40, 38, 0.25)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(cx + 44, footY - 30);
    ctx.lineTo(cx + cw - 44, footY - 30);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('“钱变成资本，从留好应急粮草、种下第一粒输得起的长期种子开始。”', cx + 44, footY + 6);

    ctx.fillStyle = '#645D56';
    ctx.font = '19px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('交互科普剧场 · GitHub @lixue-lucky · 微信公众号：李雪的成长笔记', cx + 44, footY + 48);
    ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('注：本卡片纯本地生成，仅作科普备忘，不构成任何具体投资建议。', cx + 44, footY + 80);

    const link = document.createElement('a');
    link.download = `钱不等于资本-纪念卡-${dateStr}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setExportMsg(`已保存《钱不等于资本-纪念卡-${dateStr}.png》！`);
    window.setTimeout(() => setExportMsg(null), 4000);
  };

  return (
    <div>
      <div className="stage-canvas weather-sunny">
        {/* Top Turtle companion + diagnosis */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Character id="turtle" mood={ready ? 'happy' : 'idle'} size={66} />
            <div>
              <div style={{ fontSize: 12, color: 'var(--ink-soft)', fontWeight: 700 }}>
                纯本地计算（不上传数据）· 年度起步闲钱参考
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: ready ? 'var(--green)' : 'var(--amber)' }}>
                ¥{yearlySeed.toLocaleString()}
                <span style={{ fontSize: 12, color: 'var(--ink-soft)', fontWeight: 600, marginLeft: 6 }}>
                  （6个月应急线 ¥{reserve6m.toLocaleString()}）
                </span>
              </div>
            </div>
          </div>
          <span className={`stamp-badge stamp-${stamp.tone}`}>{stamp.text}</span>
        </div>

        {/* Two compact safety switches */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              background: noDebt ? 'var(--green-soft)' : 'var(--red-soft)',
              borderColor: noDebt ? 'var(--green)' : 'var(--red)',
            }}
            onClick={() => {
              sound.playClick();
              setNoDebt((v) => !v);
            }}
          >
            {noDebt ? '✅ 无高息消费贷/网贷' : '⚠️ 目前有高息债（建议先还清）'}
          </button>

          <button
            type="button"
            className="btn btn-sm"
            style={{
              background: hasReserve ? 'var(--green-soft)' : 'var(--amber-soft)',
              borderColor: hasReserve ? 'var(--green)' : 'var(--amber)',
            }}
            onClick={() => {
              sound.playClick();
              setHasReserve((v) => !v);
            }}
          >
            {hasReserve ? '✅ 已备 6 个月应急备用金' : '⚠️ 应急备用金未攒齐'}
          </button>
        </div>

        {/* 2 Compact Sliders + Lock Years */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800, marginBottom: 4 }}>
              <span>每月税后收入</span>
              <span className="text-amber">¥{income.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={3000}
              max={60000}
              step={1000}
              value={income}
              onChange={(e) => {
                sound.playTick();
                setIncome(Number(e.target.value));
              }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800, marginBottom: 4 }}>
              <span>每月必要生活支出</span>
              <span className="text-blue">¥{expense.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={1500}
              max={40000}
              step={500}
              value={expense}
              onChange={(e) => {
                sound.playTick();
                setExpense(Number(e.target.value));
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 14 }}>
          <span style={{ fontSize: 13, fontWeight: 800 }}>这笔钱能安心放多久：</span>
          {([1, 3, 5, 10] as const).map((yr) => (
            <button
              key={yr}
              type="button"
              className="btn btn-sm"
              style={{
                background: lockYears === yr ? (yr >= 5 ? 'var(--green-soft)' : 'var(--amber-soft)') : undefined,
                borderColor: lockYears === yr ? (yr >= 5 ? 'var(--green)' : 'var(--amber)') : undefined,
              }}
              onClick={() => {
                sound.playClick();
                setLockYears(yr);
              }}
            >
              {yr === 10 ? '10年以上' : `${yr}年`}
            </button>
          ))}
        </div>

        {/* Export button */}
        <button type="button" className="btn btn-green" style={{ width: '100%' }} onClick={handleDownloadCard}>
          🖼️ 保存我的《钱 ≠ 资本》淡定阿龟纪念卡（PNG）
        </button>

        {exportMsg && (
          <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: 'var(--green)', marginTop: 8 }}>
            {exportMsg}
          </div>
        )}
      </div>

      {/* Epilogue credits */}
      <div className="narrative-deck">
        <p className="subtitle-text" style={{ fontSize: 16 }}>
          <strong>“钱变成资本，不是等你暴富那一天；而是从留好应急粮草、种下第一粒输得起的长期种子那一刻开始的。”</strong>
        </p>

        <div className="action-row" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              sound.playPageTurn();
              onRestart();
            }}
          >
            ↺ 回到封面重玩一遍
          </button>
        </div>

        <div style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.8 }}>
          <div>
            作者：
            <a href="https://github.com/lixue-lucky" target="_blank" rel="noreferrer" style={{ color: 'var(--blue)', fontWeight: 700 }}>
              GitHub @lixue-lucky
            </a>{' '}
            · 微信公众号：<strong>李雪的成长笔记</strong>
          </div>
          <div>
            受{' '}
            <a href="https://explorabl.es/" target="_blank" rel="noreferrer" style={{ color: 'var(--blue)', fontWeight: 700 }}>
              Explorable Explanations
            </a>{' '}
            与{' '}
            <a href="https://github.com/ncase" target="_blank" rel="noreferrer" style={{ color: 'var(--blue)', fontWeight: 700 }}>
              Nicky Case
            </a>{' '}
            的互动科普精神，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发。
          </div>
          <div style={{ opacity: 0.8 }}>
            免责声明：本互动剧场仅用于金融与数学机制科普演示，不构成任何具体投资建议。
          </div>
        </div>
      </div>
    </div>
  );
}
