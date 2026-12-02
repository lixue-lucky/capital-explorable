import { useState } from 'react';
import { Scene0Title } from './scenes/Scene0Title';
import { Scene1CoinMachines } from './scenes/Scene1CoinMachines';
import { Scene2TurnGame } from './scenes/Scene2TurnGame';
import { Scene3CastIntro } from './scenes/Scene3CastIntro';
import { Scene4Tournament } from './scenes/Scene4Tournament';
import { Scene5MudPit } from './scenes/Scene5MudPit';
import { Scene6Finale } from './scenes/Scene6Finale';
import { sound } from './utils/sound';

const CHAPTERS = [
  { label: '开场' },
  { label: '吐币机' },
  { label: '暴风雨' },
  { label: '选手们' },
  { label: '锦标赛' },
  { label: '泥坑学费' },
  { label: '带走种子' },
];

export function App() {
  const [scene, setScene] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [muted, setMuted] = useState(false);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, next));
    setScene(clamped);
    setMaxReached((prev) => Math.max(prev, clamped));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSound = () => {
    const nextMuted = !muted;
    sound.setMuted(nextMuted);
    setMuted(nextMuted);
    if (!nextMuted) sound.playClick();
  };

  return (
    <div className="theater-shell">
      {/* Minimal Top HUD */}
      <header className="theater-header">
        <div className="brand-group">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              sound.playClick();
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
            <span>钱 ≠ 资本</span>
          </button>
          <span className="brand-tagline">可玩互动小剧场 · 约 5 分钟</span>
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
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="sound-icon"
              aria-hidden="true"
            >
              <path d="M11 5L6 9H3v6h3l5 4V5z" fill={muted ? 'none' : 'currentColor'} fillOpacity={muted ? 0 : 0.14} />
              {muted ? (
                <path d="M16 9l5 6M21 9l-5 6" />
              ) : (
                <>
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" className="sound-wave-1" />
                  <path d="M18.5 6a8.5 8.5 0 0 1 0 12" className="sound-wave-2" />
                </>
              )}
            </svg>
            <span className="sound-label">{muted ? '静音' : '音效'}</span>
          </button>
        </div>
      </header>

      {/* Active Scene Stage (key forces fresh entrance transition per chapter) */}
      <main className="theater-main" key={scene}>
        {scene === 0 && <Scene0Title onStart={() => goTo(1)} />}
        {scene === 1 && <Scene1CoinMachines onNext={() => goTo(2)} />}
        {scene === 2 && <Scene2TurnGame onNext={() => goTo(3)} />}
        {scene === 3 && <Scene3CastIntro onNext={() => goTo(4)} />}
        {scene === 4 && <Scene4Tournament onNext={() => goTo(5)} />}
        {scene === 5 && <Scene5MudPit onNext={() => goTo(6)} />}
        {scene === 6 && <Scene6Finale onRestart={() => goTo(0)} />}
      </main>

      {/* Bottom Chapter Dots + Book Page Counter */}
      <nav className="chapter-dots" aria-label="章节切换">
        <div className="chapter-dots-list">
          {CHAPTERS.map((ch, idx) => (
            <button
              key={idx}
              type="button"
              className={`dot-btn ${scene === idx ? 'is-active' : ''} ${idx < maxReached && idx !== scene ? 'is-done' : ''}`}
              onClick={() => {
                sound.playPageTurn();
                goTo(idx);
              }}
              title={ch.label ? `${idx + 1}. ${ch.label}` : '回到开始'}
              aria-label={ch.label ? `第 ${idx + 1} 幕 ${ch.label}` : '回到开始'}
            >
              <span className="dot-circle" />
              {ch.label && <span className="dot-label">{ch.label}</span>}
            </button>
          ))}
        </div>
        <span className="page-number" aria-live="polite">
          {scene + 1} / {CHAPTERS.length}
        </span>
      </nav>

      {/* Subtle global inspiration credit line */}
      <footer className="credit-line">
        灵感致敬{' '}
        <a href="https://explorabl.es/" target="_blank" rel="noreferrer">
          Explorable Explanations
        </a>{' '}
        ·{' '}
        <a href="https://github.com/ncase" target="_blank" rel="noreferrer">
          Nicky Case
        </a>{' '}
        · 李笑来《你到底有没有资本》
      </footer>
    </div>
  );
}

export default App;
