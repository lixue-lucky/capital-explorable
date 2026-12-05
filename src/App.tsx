import { useState } from 'react';
import { Act0BlindQuiz } from './scenes/Act0BlindQuiz.tsx';
import { Act1RatioLens } from './scenes/Act1RatioLens.tsx';
import { Act2LifeSentence } from './scenes/Act2LifeSentence.tsx';
import { Act3NoDebtAndRace } from './scenes/Act3NoDebtAndRace.tsx';
import { Act4ThreeElementsSandbox } from './scenes/Act4ThreeElementsSandbox.tsx';
import { Act5ContractFinale } from './scenes/Act5ContractFinale.tsx';
import { SessionProvider } from './state/sessionStore.tsx';
import { sound } from './utils/sound.ts';

const CHAPTERS = [
  { label: '开场' },
  { label: '盈亏比例' },
  { label: '无期徒刑' },
  { label: '实战与借钱' },
  { label: '搭成资本' },
  { label: '行动单' },
];

export function App() {
  const initialScene = (() => {
    if (typeof window === 'undefined') return 0;
    const raw = new URLSearchParams(window.location.search).get('scene');
    const parsed = raw !== null ? Number(raw) : NaN;
    return Number.isInteger(parsed) && parsed >= 0 && parsed < CHAPTERS.length ? parsed : 0;
  })();

  const [scene, setScene] = useState(initialScene);
  const [visited, setVisited] = useState<number[]>([initialScene]);
  const [muted, setMuted] = useState(false);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, next));
    setScene(clamped);
    setVisited((prev) => (prev.includes(clamped) ? prev : [...prev, clamped]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSound = () => {
    const nextMuted = !muted;
    sound.setMuted(nextMuted);
    setMuted(nextMuted);
    if (!nextMuted) sound.playPop(1.0);
  };

  return (
    <SessionProvider>
      <div className="theater-shell">
        {/* Minimal Top HUD */}
        <header className="theater-header">
          <div className="brand-group">
            <button
              type="button"
              className="brand-btn"
              onClick={() => {
                sound.playPop(1.0);
                goTo(0);
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ color: 'var(--green)', flexShrink: 0 }}
                aria-hidden="true"
              >
                <path d="M12 20V10" />
                <path d="M12 12C8 12 5 9.5 5 5.5C9 5.5 11.5 7.5 12 11" fill="var(--green-soft)" />
                <path d="M12 10C15.5 10 19 8 19 4C15.5 4 12.8 6 12 9.5" fill="var(--green-soft)" />
              </svg>
              <span>你到底有没有资本</span>
            </button>
            <span className="brand-tagline">可玩交互实验 · 约 5 分钟</span>
          </div>

          <div className="hud-right">
            <button
              type="button"
              className={`sound-btn ${muted ? 'is-muted' : ''}`}
              onClick={toggleSound}
              aria-pressed={muted}
              aria-label={muted ? '开启音效' : '关闭音效'}
              title={muted ? '开启音效' : '关闭音效'}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="sound-icon"
                aria-hidden="true"
              >
                <path
                  d="M11 5L6 9H3v6h3l5 4V5z"
                  fill={muted ? 'none' : 'currentColor'}
                  fillOpacity={muted ? 0 : 0.14}
                />
                {muted ? (
                  <path d="M16 9l5 6M21 9l-5 6" />
                ) : (
                  <>
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" className="sound-wave-1" />
                    <path d="M18.5 6a8.5 8.5 0 0 1 0 12" className="sound-wave-2" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </header>

        {/* Active Scene Stage (SessionProvider above preserves cross-scene memory!) */}
        <main className="theater-main">
          {scene === 0 && <Act0BlindQuiz onNext={() => goTo(1)} />}
          {scene === 1 && <Act1RatioLens onNext={() => goTo(2)} />}
          {scene === 2 && <Act2LifeSentence onNext={() => goTo(3)} />}
          {scene === 3 && <Act3NoDebtAndRace onNext={() => goTo(4)} />}
          {scene === 4 && <Act4ThreeElementsSandbox onNext={() => goTo(5)} />}
          {scene === 5 && <Act5ContractFinale onRestart={() => goTo(0)} />}
        </main>

        {/* Bottom Chapter Dots + Book Page Counter */}
        <nav className="chapter-dots" aria-label="章节切换">
          <div className="chapter-dots-list">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.label}
                type="button"
                className={`dot-btn ${scene === idx ? 'is-active' : visited.includes(idx) ? 'is-done' : ''}`}
                onClick={() => {
                  sound.playPop(1.0);
                  goTo(idx);
                }}
                title={`${idx + 1}. ${ch.label}`}
                aria-label={`第 ${idx + 1} 幕 ${ch.label}`}
              >
                <span className="dot-circle" />
              </button>
            ))}
          </div>
          <span className="page-number" aria-live="polite">
            {scene + 1} / {CHAPTERS.length}
          </span>
        </nav>

        {/* Subtle global inspiration credit + disclaimer */}
        <footer className="credit-line">
          <div>
            灵感致敬{' '}
            <a href="https://explorabl.es/" target="_blank" rel="noreferrer">
              Explorable Explanations
            </a>{' '}
            ·{' '}
            <a href="https://github.com/ncase" target="_blank" rel="noreferrer">
              Nicky Case
            </a>{' '}
            · 李笑来《你到底有没有资本》
          </div>
          <div style={{ marginTop: 3, opacity: 0.85 }}>
            免责声明：本交互实验仅用于观念与数学机制科普演示，不构成任何具体投资建议。
          </div>
        </footer>
      </div>
    </SessionProvider>
  );
}

export default App;
