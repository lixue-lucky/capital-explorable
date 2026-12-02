import { useState } from 'react';
import type { InitialGuess } from './Act1SeedIntro';
import { sound } from '../utils/sound';

const DEFAULT_RULES = [
  '绝不借钱、绝不加融资杠杆投资',
  '先留足 3~6 个月应急备用金，绝不动用生活费',
  '看相对收益率与资产质地，不因“单价便宜”买单',
  '用输得起的小仓位起步练手，每次踩坑认真复盘',
  '坚持长期分散思维，不对单一衰退标的盲目死扛',
];

const GUESS_RECAP: Record<Exclude<InitialGuess, null>, { label: string; note: string }> = {
  amount: {
    label: 'A. 本金太少',
    note: '做完前面 3 个实验再回头看：其实几千块就能起步练“资金效率”，真正决定生死的往往是期限、杠杆和心态！',
  },
  time: {
    label: 'B. 期限太短',
    note: '你的开场直觉很准！同时别忘了第 3 幕的“衰退垃圾股”彩蛋——长期限必须配上好资产与复盘，才能真正滚出雪球。',
  },
  cognition: {
    label: 'C. 缺乏认知',
    note: '你一开场就抓住了核心！而建立认知最划算的方式，就是先守好应急金、用输得起的小钱尽早开始低成本实战与复盘。',
  },
};

interface Act5Props {
  initialGuess: InitialGuess;
}

export function Act5CapitalCard({ initialGuess }: Act5Props) {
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
  const emergencyTarget6m = monthlyExpense * 6;
  const monthsToBuildEmergency =
    monthlySurplus > 0 ? Math.ceil(emergencyTarget6m / monthlySurplus) : null;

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
        text: `按你每月 ¥${monthlyExpense.toLocaleString()} 的必要支出，建议先存够 6 个月应急金（¥${emergencyTarget6m.toLocaleString()}）${
          monthsToBuildEmergency ? `——按当前结余大约 ${monthsToBuildEmergency} 个月就能攒齐` : ''
        }，备齐粮草再种“资本种子”。`,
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

  /** Render warm-paper sketch card with mini tree illustration & date stamp to HiDPI PNG */
  const handleDownloadCard = () => {
    sound.playStamp('good');
    const selectedRules = DEFAULT_RULES.filter((_, i) => checkedRules[i]);
    if (customRule.trim()) selectedRules.push(customRule.trim());

    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

    const width = 920;
    const height = 1080 + Math.max(0, selectedRules.length - 5) * 46;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm paper background
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(0, 0, width, height);

    // Subtle dot grid
    ctx.fillStyle = 'rgba(58, 53, 50, 0.08)';
    for (let x = 24; x < width; x += 24) {
      for (let y = 24; y < height; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Outer card with hard shadow
    const cx = 46;
    const cy = 48;
    const cw = width - 92;
    const ch = height - 96;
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

    // Decorative top washi tape
    ctx.save();
    ctx.translate(width / 2, cy);
    ctx.rotate(-0.025);
    ctx.fillStyle = 'rgba(224, 145, 36, 0.32)';
    ctx.fillRect(-85, -14, 170, 28);
    ctx.restore();

    // Header badge & title
    ctx.fillStyle = '#D98218';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`钱 ≠ 资本 · 交互实验纪念卡   |   ${dateStr}`, cx + 44, cy + 68);

    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 40px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('我的起步资本与个人底线', cx + 44, cy + 126);

    // Stamp on top-right
    ctx.save();
    ctx.translate(cx + cw - 150, cy + 108);
    ctx.rotate(-0.08);
    const stampColor =
      diagnosis.tone === 'green' ? '#2E8B57' : diagnosis.tone === 'red' ? '#D6453A' : '#D98218';
    ctx.fillStyle =
      diagnosis.tone === 'green' ? '#E6F4EC' : diagnosis.tone === 'red' ? '#FDECEA' : '#FEF4E2';
    ctx.fillRect(-108, -30, 216, 60);
    ctx.strokeStyle = stampColor;
    ctx.lineWidth = 5;
    ctx.strokeRect(-108, -30, 216, 60);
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
    ctx.moveTo(cx + 44, cy + 162);
    ctx.lineTo(cx + cw - 44, cy + 162);
    ctx.stroke();
    ctx.setLineDash([]);

    // Key metrics box
    ctx.fillStyle = isReady ? '#E6F4EC' : '#FEF4E2';
    ctx.strokeStyle = '#3A3532';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx + 44, cy + 190, cw - 88, 195, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#645D56';
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('每年可投入的长期闲钱', cx + 76, cy + 236);
    ctx.fillText('计划锁定年限', cx + 476, cy + 236);

    ctx.fillStyle = isReady ? '#2E8B57' : '#D98218';
    ctx.font = 'bold 48px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`¥${yearlyCapital.toLocaleString()}`, cx + 76, cy + 298);
    ctx.fillStyle = '#2B2826';
    ctx.fillText(lockYears === 10 ? '10 年以上' : `${lockYears} 年`, cx + 476, cy + 298);

    ctx.fillStyle = '#645D56';
    ctx.font = '19px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(
      `6 个月应急安全线：¥${emergencyTarget6m.toLocaleString()}   |   ${noHighDebt ? '无高息债 ✓' : '待清高息债 !'}   |   ${hasEmergencyFund ? '应急金齐 ✓' : '待补应急金 !'}`,
      cx + 76,
      cy + 350
    );

    // Checklist section
    ctx.fillStyle = '#2B2826';
    ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('我的个人投资底线清单', cx + 44, cy + 448);

    let y = cy + 500;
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

    // Mini hand-drawn tree doodle at bottom-right
    const tx = cx + cw - 92;
    const ty = cy + ch - 180;
    ctx.strokeStyle = '#5C4433';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tx, ty + 32);
    ctx.lineTo(tx, ty - 6);
    ctx.stroke();
    ctx.fillStyle = '#2E8B57';
    ctx.strokeStyle = '#3A3532';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(tx, ty - 22, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF4E2';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('¥', tx, ty - 16);
    ctx.textAlign = 'left';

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
    link.download = `我的起步资本卡片-${dateStr}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setExportStatus(`已保存《我的起步资本卡片-${dateStr}.png》！`);
    setTimeout(() => setExportStatus(null), 4000);
  };

  return (
    <section className="act-section" id="act-5">
      <div className="act-label">第 5 幕 · 落回现实</div>
      <h2>先过财务安全垫体检，再算你的“起步资本”</h2>

      {/* Echo back user's Act 1 initial guess! */}
      {initialGuess && (
        <div className="callout" style={{ background: 'var(--blue-soft)', borderLeftColor: 'var(--blue)' }}>
          <strong>🔍 回看你第 1 幕的直觉（你当时选了 {GUESS_RECAP[initialGuess].label}）：</strong>
          <div style={{ marginTop: 4, fontSize: 14 }}>{GUESS_RECAP[initialGuess].note}</div>
        </div>
      )}

      <p className="prose">
        读完一篇科普很容易热血沸腾，第二天又忘了。花 30 秒，先给自己做一次<strong>财务安全垫体检</strong>，再看看你今天其实已经拥有多少真正的起步资本。
        <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>（所有数字仅在你浏览器本地计算，绝不上传）</span>
      </p>

      <div className="sketch-card">
        <div className="washi-tape" />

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
            <strong>已留足 3 ~ 6 个月必要生活费作为应急备用金</strong>（按下方支出算，6 个月安全线约{' '}
            <strong className="text-blue">¥{emergencyTarget6m.toLocaleString()}</strong>）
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
