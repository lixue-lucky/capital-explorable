import { useEffect, useState } from 'react';
import { Act1SeedIntro, type InitialGuess } from './components/Act1SeedIntro';
import { Act2UnitBias } from './components/Act2UnitBias';
import { Act3SurvivalSim } from './components/Act3SurvivalSim';
import { Act4TuitionSim } from './components/Act4TuitionSim';
import { Act5CapitalCard } from './components/Act5CapitalCard';
import { sound } from './utils/sound';

const NAV_ITEMS = [
  { id: 'act-1', label: '① 破冰' },
  { id: 'act-2', label: '② 单价' },
  { id: 'act-3', label: '③ 存活' },
  { id: 'act-4', label: '④ 学费' },
  { id: 'act-5', label: '⑤ 底线' },
];

export function App() {
  const [muted, setMuted] = useState(false);
  const [initialGuess, setInitialGuess] = useState<InitialGuess>(null);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleSound = () => {
    const nextMuted = !muted;
    sound.setMuted(nextMuted);
    setMuted(nextMuted);
    if (!nextMuted) {
      sound.playClick();
    }
  };

  return (
    <div className="page-shell">
      {/* Sticky header with chapter jump + sound toggle + reading progress bar */}
      <header className="top-bar">
        <div className="top-bar-row">
          <span className="top-bar-title">钱 ≠ 资本 · 交互实验</span>

          <nav className="top-nav-dots" aria-label="章节快速导航">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="nav-pill"
                onClick={() => sound.playClick()}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className={`sound-btn ${muted ? 'is-muted' : ''}`}
            onClick={toggleSound}
            aria-pressed={muted}
            title={muted ? '开启微音效' : '关闭微音效'}
          >
            <span>{muted ? '🔇' : '🔊'}</span>
            <span>{muted ? '已静音' : '音效开'}</span>
          </button>
        </div>

        <div className="read-progress-track" aria-hidden="true">
          <div className="read-progress-fill" style={{ width: `${scrollPct}%` }} />
        </div>
      </header>

      {/* Hero */}
      <div className="hero">
        <span className="hero-badge">Explorable Explanation · 中文交互科普实验 v1.1</span>
        <h1>钱 ≠ 资本：一个关于本金、时间与认知的交互实验</h1>
        <p className="hero-sub">
          不说教，也不画饼。用 6 分钟亲手调滑块、体验 130% 强平红线与暴跌心态考验，看看一堆普通人的钱，到底是怎么进化成“资本”的。
        </p>
        <div className="hero-meta">
          作者：GitHub <strong>@lixue-lucky</strong> · 微信公众号：<strong>李雪的成长笔记</strong>
        </div>
      </div>

      {/* 5 Acts */}
      <main>
        <Act1SeedIntro guess={initialGuess} onSelectGuess={setInitialGuess} />
        <Act2UnitBias />
        <Act3SurvivalSim />
        <Act4TuitionSim />
        <Act5CapitalCard initialGuess={initialGuess} />
      </main>

      {/* Epilogue & Footer */}
      <footer className="site-footer">
        <p style={{ fontSize: 15, color: 'var(--ink)', fontWeight: 700, marginBottom: 10 }}>
          “钱变成资本，不是等你暴富那一天才开始；而是从你留好应急粮草、种下第一粒输得起的长期种子那一刻开始的。”
        </p>
        <p style={{ margin: '6px 0' }}>
          作者：
          <a href="https://github.com/lixue-lucky" target="_blank" rel="noreferrer">
            GitHub @lixue-lucky
          </a>{' '}
          · 微信公众号：<strong>李雪的成长笔记</strong>
        </p>
        <p style={{ margin: '6px 0' }}>
          灵感致敬{' '}
          <a href="https://explorabl.es/" target="_blank" rel="noreferrer">
            Explorable Explanations
          </a>{' '}
          与{' '}
          <a href="https://github.com/ncase" target="_blank" rel="noreferrer">
            Nicky Case
          </a>{' '}
          的互动科普精神，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发。
        </p>
        <p style={{ margin: '10px 0 0', fontSize: 12 }}>
          免责声明：本页面所有模拟曲线与参数仅用于科普金融与数学机制（参考历史宽基长期收益量级与通行两融 130% 维持担保比例规则），不构成任何具体投资建议。
        </p>
      </footer>
    </div>
  );
}
export default App;
