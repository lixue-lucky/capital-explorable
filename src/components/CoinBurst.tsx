// Animated burst of golden coins flying up or spilling out on the stage

interface CoinBurstProps {
  burstKey: number;
  direction?: 'gain' | 'loss';
  count?: number;
}

export function CoinBurst({ burstKey, direction = 'gain', count = 7 }: CoinBurstProps) {
  if (burstKey === 0) return null;

  return (
    <div className="coin-burst-layer" key={burstKey} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const offset = (i - (count - 1) / 2) * 26;
        const delay = i * 45;
        return (
          <span
            key={i}
            className={`flying-coin ${direction === 'gain' ? 'coin-gain' : 'coin-loss'}`}
            style={{
              left: `calc(50% + ${offset}px)`,
              animationDelay: `${delay}ms`,
            }}
          >
            ¥
          </span>
        );
      })}
    </div>
  );
}
