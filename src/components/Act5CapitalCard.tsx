import { useState } from 'react';
import { sound } from '../utils/sound';

const DEFAULT_RULES = [
  '绝不借钱、绝不加融资杠杆投资',
  '先留足 3~6 个月应急备用金，绝不动用生活费',
  '看相对收益率与资产质地，不因“单价便宜”买单',
  '用输得起的小仓位起步练手，每次踩坑认真复盘',
  '坚持长期分散思维，不对单一衰退标的盲目死扛',
];

export function Act5CapitalCard() {
  const [noHighDebt, setNoHighDebt] = useState(true);
  const [hasEmergencyFund, setHasEmergencyFund] = useState(true);

  const [monthlyIncome, setMonthlyIncome] = useState(12000);
  const [monthlyExpense, setMonthlyExpense] = useState(7000);
  const [investRatio, setInvestRatio] = useState(30);
  const [lockYears, setLockYears] = useState<1 | 3 | 5 | 10>(5);

  const [checkedRules, setCheckedRules] = useState<boolean[]>([true, true, true, true, true]);
  const [customRule, setCustomRule] = useState('');
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const monthlySurplus = Math.max(0, monthlyIncome - monthlyExpense);
  const monthlyCapital = Math.round((monthlySurplus * investRatio) / 100);
  const yearlyCapital = monthlyCapital * 12;

  const safetyPassed = noHighDebt && hasEmergencyFund;
  const horizonPassed = lockYears >= 5;
  const isReady = safetyPassed && horizonPassed && yearlyCapital > 0;

  const diagnosis = (() => {
    if (!noHighDebt) {
      return {
        tone: 'red' as const,
        stamp: '先清高息债',
        text: '你目前有高息消费贷/网贷——先还清年化 10%+ 的债务，本身就是稳稳赚取同等无风险收益，优先级高于一切投资！',
      };
    }
    if (!hasEmergencyFund) {
      return {
        tone: 'amber' as const,
        stamp: '先存应急粮',
        text: '请先用每月结余攒够 3~6 个月必要生活费放进高流动性安全桶，应急粮草备齐后再开始种“资本种子”。',
      };
    }
    if (monthlySurplus === 0) {
      return {
        tone: 'amber' as const,
        stamp: '先做正现金流',
        text: '当前每月支出已覆盖收入。现阶段回报率最高的“投资”是提升主业收入、梳理必要开支，先腾出正向结余。',
      };
    }
    if (!horizonPassed) {
      return {
        tone: 'amber' as const,
        stamp: '期限偏短',
        text: `你的锁定年限为 ${lockYears} 年，这笔钱更适合放在货币基金/稳健现金管理里；建议适当调低比例，换取 5 年以上安心期限。`,
      };
    }
    return {
      tone: 'green' as const,
      stamp: '有效资本就位',
      text: `恭喜！扣除安全垫后，你每年其实拥有约 ¥${yearlyCapital.toLocaleString()} 的长期闲钱（每月 ¥${monthlyCapital.toLocaleString()}），完全足够开启低成本实战与复利之路。`,
    };
  })();

  const toggleRule = (idx: number) => {
    sound.playClick();
    setCheckedRules((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  /** Render warm-paper sketch card to 2x HiDPI PNG purely on client Canvas */
  const handleDownloadCard = () => {
    sound.playStamp('good');
    const selectedRules = DEFAULT_RULES.filter((_, i) => checkedRules[i]);
    if (customRule.trim()) selectedRules.push(customRule.trim());

    const width = 900;
    const height = 1040 + Math.max(0, selectedRules.length - 5) * 44;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm paper background
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(0, 0, width, height);

    // Subtle dot grid
    ctx.fillStyle = 'rgba(58, 53, 50, 0.09)';
    for (let x = 24; x < width; x += 24) {
      for (let y = 24; y < height; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Outer card with hard shadow
    const cx = 44;
    const cy = 44;
    const cw = width - 88;
    const ch = height - 88;
    ctx.fillStyle = '#3A3532';
    ctx.beginPath();
    ctx.roundRect(cx + 8, cy + 8, cw, ch, 24);
    ctx.fill();

    ctx.fillStyle = '#FFFDF8';
    ctx.strokeStyle = '#3A3532';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 24);
    ctx.fill();
    ctx.stroke();

    // Header badge & title
    ctx.fillStyle = '#E09124';
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('钱 ≠ 资本 · 交互实验纪念卡', cx + 44, cy + 68);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 40px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('我的起步资本与个人底线', cx + 44, cy + 124);

    // Stamp on top-right
    ctx.save();
    ctx.translate(cx + cw - 150, cy + 106);
    ctx.rotate(-0.08);
    const stampColor =
      diagnosis.tone === 'green' ? '#2E8B57' : diagnosis.tone === 'red' ? '#D6453A' : '#D98218';
    ctx.strokeStyle = stampColor;
    ctx.lineWidth = 5;
    ctx.strokeRect(-105, -28, 210, 56);
    ctx.fillStyle = stampColor;
    ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(diagnosis.stamp, 0, 10);
    ctx.restore();
    ctx.textAlign = 'left';

    // Divider
    ctx.strokeStyle = 'rgba(58, 53, 50, 0.25)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 44, cy + 158);
    ctx.lineTo(cx + cw - 44, cy + 158);
    ctx.stroke();
    ctx.setLineDash([]);

    // Key metrics box
    ctx.fillStyle = isReady ? '#E6F4EC' : '#FEF4E2';
    ctx.strokeStyle = '#3A3532';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx + 44, cy + 186, cw - 88, 170, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#645D56';
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('每年可投入的长期闲钱', cx + 76, cy + 232);
    ctx.fillText('计划锁定年限', cx + 470, cy + 232);

    ctx.fillStyle = isReady ? '#2E8B57' : '#D98218';
    ctx.font = 'bold 48px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`¥${yearlyCapital.toLocaleString()}`, cx + 76, cy + 296);
    ctx.fillStyle = '#2B2826';
    ctx.fillText(lockYears === 10 ? '10 年以上' : `${lockYears} 年`, cx + 470, cy + 296);

    ctx.fillStyle = '#645D56';
    ctx.font = '20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(
      `安全垫状态：${noHighDebt ? '无高息负债 ✓' : '待清高息债 !'}   |   ${hasEmergencyFund ? '3-6月应急金已备齐 ✓' : '待补应急金 !'}`,
      cx + 76,
      cy + 336
    );

    // Checklist section
    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('我的个人投资底线清单', cx + 44, cy + 422);

    let y = cy + 474;
    ctx.font = '23px "PingFang SC", "Microsoft YaHei", sans-serif';
    if (selectedRules.length === 0) {
      ctx.fillStyle = '#645D56';
      ctx.fillText('（尚未勾选底线条目）', cx + 48, y);
    } else {
      selectedRules.forEach((rule) => {
        ctx.fillStyle = '#2E8B57';
        ctx.fillText('☑', cx + 46, y);
        ctx.fillStyle = '#2B2826';
        ctx.fillText(rule.slice(0, 32), cx + 84, y);
        y += 48;
      });
    }

    // Bottom quote + signature
    const footY = cy + ch - 110;
    ctx.strokeStyle = 'rgba(58, 53, 50, 0.25)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(cx + 44, footY - 30);
    ctx.lineTo(cx + cw - 44, footY - 30);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('“钱变成资本，从你留好粮草、种下第一粒输得起的种子开始。”', cx + 44, footY + 8);

    ctx.fillStyle = '#645D56';
    ctx.font = '19px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('原创交互科普 · GitHub @lixue-lucky · 微信公众号：李雪的成长笔记', cx + 44, footY + 50);
    ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('注：本卡片仅作科普备忘与自我约束，不构成任何投资建议。', cx + 44, footY + 82);

    const link = document.createElement('a');
    link.download = '我的起步资本卡片.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    setExportStatus('已生成并下载《我的起步资本卡片.png》！');
    setTimeout(() => setExportStatus(null), 4000);
  };

  return (
    <section className="act-section" id="act-5">
      <div className="act-label">第 5 幕 · 落回现实</div>
      <h2>先过财务安全垫体检，再算你的“起步资本”</h2>

      <p className="prose">
        读完一篇科普很容易热血沸腾，第二天又忘了。花 30 秒，先给自己做一次<strong>财务安全垫体检</strong>，再看看你今天其实已经拥有多少真正的起步资本。
        <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>（所有数字仅在你浏览器本地计算，绝不上传）</span>
      </p>

      <div className="sketch-card">
        <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>
          第一步：两道财务安全垫闸门（先守底线，再谈资本）
        </div>

        <label className="check-item">
          <input
            type="checkbox"
            checked={noHighDebt}
            onChange={(e) => {
              sound.playClick();
              setNoHighDebt(e.target.checked);
            }}
          />
          <span>
            <strong>没有高息消费贷 / 信用卡分期 / 网贷</strong>（年化 10%+ 的债务优先还清，回报率跑赢绝大多数投资）
          </span>
        </label>

        <label className="check-item">
          <input
            type="checkbox"
            checked={hasEmergencyFund}
            onChange={(e) => {
              sound.playClick();
              setHasEmergencyFund(e.target.checked);
            }}
          />
          <span>
            <strong>已留足 3 ~ 6 个月必要生活费作为应急备用金</strong>（这是过冬的粮草，绝不拿去承受剧烈波动）
          </span>
        </label>

        <div style={{ fontSize: 14, fontWeight: 800, margin: '18px 0 8px' }}>
          第二步：基于“每月可支配结余”测算你的长期闲钱
        </div>

        <div className="slider-row">
          <div className="slider-header">
            <span>每月税后收入</span>
            <span className="slider-value">¥{monthlyIncome.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={3000}
            max={60000}
            step={1000}
            value={monthlyIncome}
            onChange={(e) => {
              sound.playTick();
              setMonthlyIncome(Number(e.target.value));
            }}
          />
        </div>

        <div className="slider-row">
          <div className="slider-header">
            <span>每月必要生活支出（房租/吃饭/刚性账单）</span>
            <span className="slider-value text-blue">¥{monthlyExpense.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={1500}
            max={40000}
            step={500}
            value={monthlyExpense}
            onChange={(e) => {
              sound.playTick();
              setMonthlyExpense(Number(e.target.value));
            }}
          />
        </div>

        <div className="slider-row">
          <div className="slider-header">
            <span>从每月结余（¥{monthlySurplus.toLocaleString()}）中拨出做长期投资的比例</span>
            <span className="slider-value">{investRatio}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={70}
            step={5}
            value={investRatio}
            onChange={(e) => {
              sound.playTick();
              setInvestRatio(Number(e.target.value));
            }}
          />
        </div>

        <div style={{ margin: '14px 0' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>你敢给这笔钱锁定多久不动？</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {([1, 3, 5, 10] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                className="btn"
                style={{
                  padding: '7px 14px',
                  fontSize: 14,
                  background: lockYears === yr ? (yr >= 5 ? 'var(--green-soft)' : 'var(--amber-soft)') : undefined,
                  borderColor: lockYears === yr ? (yr >= 5 ? 'var(--green)' : 'var(--amber)') : undefined,
                }}
                onClick={() => {
                  sound.playClick();
                  setLockYears(yr);
                }}
              >
                {yr === 10 ? '10 年以上（长期闲钱）' : `${yr} 年`}
              </button>
            ))}
          </div>
        </div>

        {/* Diagnosis result */}
        <div
          className={`callout ${
            diagnosis.tone === 'green' ? 'callout-green' : diagnosis.tone === 'red' ? 'callout-red' : ''
          }`}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>你的年度长期闲钱预算</div>
              <div className={`stat-val ${isReady ? 'text-green' : 'text-amber'}`}>
                ¥{yearlyCapital.toLocaleString()}
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-soft)', marginLeft: 6 }}>
                  （每月 ¥{monthlyCapital.toLocaleString()}）
                </span>
              </div>
            </div>
            <span className={`stamp-badge stamp-${diagnosis.tone}`}>{diagnosis.stamp}</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 14 }}>{diagnosis.text}</div>
        </div>

        {/* Personal red-line checklist */}
        <div style={{ fontSize: 14, fontWeight: 800, margin: '20px 0 10px' }}>
          第三步：勾选你的《个人投资底线清单》
        </div>

        {DEFAULT_RULES.map((rule, idx) => (
          <label className="check-item" key={rule}>
            <input type="checkbox" checked={checkedRules[idx]} onChange={() => toggleRule(idx)} />
            <span>{rule}</span>
          </label>
        ))}

        <div style={{ marginTop: 10, marginBottom: 18 }}>
          <input
            type="text"
            value={customRule}
            onChange={(e) => setCustomRule(e.target.value)}
            maxLength={32}
            placeholder="可选：补充一条你自己的红线（最多 32 字）"
            style={{
              width: '100%',
              padding: '10px 12px',
              fontSize: 14,
              fontFamily: 'inherit',
              background: 'var(--paper)',
              border: '2px solid var(--ink-border)',
              borderRadius: 10,
              color: 'var(--ink)',
            }}
          />
        </div>

        <button type="button" className="btn btn-green" style={{ width: '100%', padding: '13px 18px' }} onClick={handleDownloadCard}>
          🖼️ 生成并保存我的《起步资本与底线卡》PNG
        </button>

        {exportStatus && (
          <div style={{ marginTop: 10, textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>
            {exportStatus}
          </div>
        )}
      </div>
    </section>
  );
}
