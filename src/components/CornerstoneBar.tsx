import { useSession } from '../state/sessionStore.tsx';

const STONES = ['① 够用的金额', '② 足够长的时限', '③ 背后的智慧'] as const;

export function CornerstoneBar() {
  const { unlockedStones } = useSession();

  return (
    <div className="cornerstone-bar" aria-label="有效资本三块基石">
      {STONES.map((label, idx) => {
        const lit = unlockedStones[idx];
        return (
          <div key={label} className={`stone-pill ${lit ? 'is-lit' : ''}`}>
            <span>{lit ? '🧱' : '○'}</span>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
