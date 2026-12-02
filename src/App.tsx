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
  { label: '封面' },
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
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            sound.playClick();
            goTo(0);
          }}
        >
          <span>🌱</span>
          <span>钱 ≠ 资本</span>
        </button>

        <div className="hud-right">
          <span className="chapter-counter">
            {scene + 1} / {CHAPTERS.length} · {CHAPTERS[scene].label}
          </span>
          <button
            type="button"
            className={`sound-btn ${muted ? 'is-muted' : ''}`}
            onClick={toggleSound}
            aria-pressed={muted}
          >
            <span>{muted ? '🔇' : '🔊'}</span>
            <span>{muted ? '静音' : '音效'}</span>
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

      {/* Bottom Chapter Dots (just like Evolution of Trust) */}
      <nav className="chapter-dots" aria-label="章节切换">
        {CHAPTERS.map((ch, idx) => (
          <button
            key={ch.label}
            type="button"
            className={`dot-btn ${scene === idx ? 'is-active' : ''} ${idx < maxReached && idx !== scene ? 'is-done' : ''}`}
            onClick={() => {
              sound.playPageTurn();
              goTo(idx);
            }}
            title={`${idx + 1}. ${ch.label}`}
          >
            <span className="dot-circle" />
            <span className="dot-label">{ch.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
