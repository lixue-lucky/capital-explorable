import { useState } from 'react';
import { Character } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

interface Scene2Props {
  onNext: () => void;
}

export function Scene2RatioBreakthrough({ onNext }: Scene2Props) {
  const [tab, setTab] = useState<'efficiency' | 'unit'>('efficiency');
  const [picked, setPicked] = useState<'left' | 'right' | null>(null);
  const [equalized, setEqualized] = useState(false);

  // Unit bias slot machine state
  const [pulledLeft, setPulledLeft] = useState(false);
  const [pulledRight, setPulledRight] = useState(false);
  const [shakingSide, setShakingSide] = useState<'left' | 'right' | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const leftPrincipal = equalized ? 100000 : 10000;
  const leftProfit = Math.round(leftPrincipal * 0.5);
  const rightProfit = 15000;
  const bothPulled = pulledLeft && pulledRight;

  const pullMachine = (side: 'left' | 'right') => {
    sound.playLever();
    setShakingSide(side);
    window.setTimeout(() => {
      setShakingSide(null);
      if (side === 'left') setPulledLeft(true);
      else setPulledRight(true);
      setBurstKey((k) => k + 1);
      sound.playCoinCascade(4);
    }, 220);
  };

  return (
    <div>
      {/* Unified 2-step sub-tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: tab === 'efficiency' ? 'var(--amber-soft)' : undefined,
            borderColor: tab === 'efficiency' ? 'var(--amber)' : undefined,
          }}
          onClick={() => {
            sound.playClick();
            setTab('efficiency');
          }}
        >
          ① 资金效率对战
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: tab === 'unit' ? 'var(--amber-soft)' : undefined,
            borderColor: tab === 'unit' ? 'var(--amber)' : undefined,
          }}
          onClick={() => {
            sound.playClick();
            setTab('unit');
          }}
        >
          ② 单价错觉吐币机
        </button>
      </div>

      <div className="stage-canvas weather-sunny">
        <CoinBurst burstKey={burstKey} count={6} />

        {tab === 'efficiency' ? (
          <div>
            <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: 'var(--ink-soft)', marginBottom: 12 }}>
              同样一年行情，下面两位谁的投资成绩更强？先凭直觉点选一张卡片
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {/* Left: 10k * 50% (switches to 100k * 50% = 50,000 on equalize) */}
              <button
                type="button"
                onClick={() => {
                  sound.playCoin();
                  setPicked('left');
                }}
                style={{
                  textAlign: 'center',
                  padding: '14px 10px',
                  borderRadius: 16,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: picked === 'left' || equalized ? 'var(--green-soft)' : 'var(--paper)',
                  border: `2.5px solid ${picked === 'left' || equalized ? 'var(--green)' : 'var(--ink-border)'}`,
                  boxShadow: '3px 3px 0 var(--ink-border)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <Character id="turtle" mood={equalized || picked === 'left' ? 'happy' : 'idle'} size={76} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-soft)', marginTop: 4 }}>
                  本金 ¥{leftPrincipal.toLocaleString()}
                </div>
                {/* Before equalizing: emphasize absolute profit (intuition trap); after equalizing: highlight ratio + huge 50k */}
                <div
                  style={{
                    fontSize: equalized ? 23 : 22,
                    fontWeight: 900,
                    color: equalized ? 'var(--green)' : 'var(--ink)',
                    margin: '4px 0 2px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  赚了 ¥{leftProfit.toLocaleString()}
                </div>
                <div
                  style={{
                    fontSize: equalized ? 18 : 13,
                    fontWeight: equalized ? 900 : 700,
                    color: equalized ? 'var(--green)' : 'var(--ink-soft)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  收益率 +50%
                </div>
              </button>

              {/* Right: 100k * 15% */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setPicked('right');
                }}
                style={{
                  textAlign: 'center',
                  padding: '14px 10px',
                  borderRadius: 16,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: picked === 'right' && !equalized ? 'var(--amber-soft)' : 'var(--paper)',
                  border: `2.5px solid ${picked === 'right' && !equalized ? 'var(--amber)' : 'var(--ink-border)'}`,
                  boxShadow: '3px 3px 0 var(--ink-border)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <Character id="hero" mood={equalized ? 'sweat' : picked === 'right' ? 'happy' : 'idle'} size={76} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-soft)', marginTop: 4 }}>
                  本金 ¥100,000
                </div>
                <div
                  style={{
                    fontSize: equalized ? 19 : 24,
                    fontWeight: 900,
                    color: equalized ? 'var(--ink-soft)' : 'var(--amber)',
                    margin: '4px 0 2px',
                    fontVariantNumeric: 'tabular-nums',
                    transition: 'all 0.2s ease',
                  }}
                >
                  赚了 ¥{rightProfit.toLocaleString()}
                </div>
                <div
                  style={{
                    fontSize: equalized ? 16 : 13,
                    fontWeight: equalized ? 800 : 700,
                    color: equalized ? 'var(--blue)' : 'var(--ink-soft)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  收益率 +15%
                </div>
              </button>
            </div>

            {/* Reveal equalize button ONLY after user commits to a choice */}
            <div style={{ textAlign: 'center', marginTop: 14, minHeight: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {picked ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const next = !equalized;
                    setEqualized(next);
                    if (next) {
                      setBurstKey((k) => k + 1);
                      sound.playCoinCascade(5);
                    } else {
                      sound.playClick();
                    }
                  }}
                >
                  {equalized ? '↩️ 切回左边 ¥10,000 本金对比' : '🔄 给左边也换成 ¥100,000 本金验证真相！'}
                </button>
              ) : (
                <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>👆 请先点击上方任意一张卡片做出你的判断</span>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: 'var(--ink-soft)', marginBottom: 12 }}>
              为什么很多人爱买“便宜垃圾股”？投 ¥5,000、假设都涨 +20%，拉下拉杆亲自验证：
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 10 }}>
              {/* Cheap unit machine */}
              <div
                style={{
                  background: 'var(--paper)',
                  border: '2.5px solid var(--ink-border)',
                  borderRadius: 16,
                  padding: '12px 10px',
                  textAlign: 'center',
                  animation: shakingSide === 'left' ? 'stageShake 0.3s ease' : undefined,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 900 }}>看着很“便宜”</div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>¥2 / 股 · 能买 2,500 股</div>
                <button
                  type="button"
                  className={`btn btn-sm ${pulledLeft ? '' : 'btn-primary'}`}
                  style={{ width: '100%' }}
                  onClick={() => pullMachine('left')}
                >
                  {pulledLeft ? '🎰 再拉一次' : '🕹️ 投 ¥5,000 拉杆'}
                </button>
                <div style={{ marginTop: 8, fontSize: 19, fontWeight: 900, color: 'var(--green)' }}>
                  {pulledLeft ? '+¥1,000' : '？'}
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <Character id="fox" mood={bothPulled ? 'sweat' : 'idle'} size={70} />
                {bothPulled && (
                  <div style={{ marginTop: 4 }}>
                    <span className="stamp-badge stamp-green" style={{ fontSize: 12, padding: '2px 7px' }}>
                      完全一样！
                    </span>
                  </div>
                )}
              </div>

              {/* Expensive unit machine */}
              <div
                style={{
                  background: 'var(--paper)',
                  border: '2.5px solid var(--ink-border)',
                  borderRadius: 16,
                  padding: '12px 10px',
                  textAlign: 'center',
                  animation: shakingSide === 'right' ? 'stageShake 0.3s ease' : undefined,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 900 }}>看着很“贵”</div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>¥250 / 股 · 只买 20 股</div>
                <button
                  type="button"
                  className={`btn btn-sm ${pulledRight ? '' : 'btn-primary'}`}
                  style={{ width: '100%' }}
                  onClick={() => pullMachine('right')}
                >
                  {pulledRight ? '🎰 再拉一次' : '🕹️ 投 ¥5,000 拉杆'}
                </button>
                <div style={{ marginTop: 8, fontSize: 19, fontWeight: 900, color: 'var(--green)' }}>
                  {pulledRight ? '+¥1,000' : '？'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          {tab === 'efficiency' ? (
            equalized ? (
              <>
                <strong>突破一：投资看的是「盈亏比例（资金效率）」，不是本金大小，也不是盈亏绝对值！</strong>
                <br />
                同样 10 万本金，+50% 赚 5 万，是 +15% 的三倍多——几千块其实就足以开始练资金效率。
              </>
            ) : picked === 'right' ? (
              <>
                15,000 确实比 5,000 看起来多三倍，但那是靠 10 倍本金堆出来的。
                <br />
                点上面的 <strong>「给左边也换成 ¥100,000 本金验证真相！」</strong> 看看反转！
              </>
            ) : picked === 'left' ? (
              <>
                直觉很准！左边虽然只赚了 ¥5,000，但资金效率高得多——
                <br />
                点上面的 <strong>「给左边也换成 ¥100,000 本金验证真相！」</strong> 亲眼看看差距！
              </>
            ) : (
              <>
                绝大多数人止步不前的第一个陷阱，就是觉得“自己反正没多少钱”。
                <br />
                先选一选：<strong>赚了 ¥5,000</strong> 和 <strong>赚了 ¥15,000</strong>，到底谁更厉害？
              </>
            )
          ) : (
            <>
              <strong>爱买“便宜垃圾股”、看到好股票却嫌“单价太贵”扭头就走</strong>——本质都是被绝对数字骗了。
              <br />
              决定回报的是涨幅比例与标的潜力，而不是每股标价看起来便不便宜。
            </>
          )}
        </p>

        <div className="action-row">
          {tab === 'efficiency' && equalized ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                sound.playClick();
                setTab('unit');
              }}
            >
              继续验证：② 单价错觉吐币机 →
            </button>
          ) : null}

          <button
            type="button"
            className={`btn ${tab === 'unit' && bothPulled ? 'btn-green' : tab === 'efficiency' && equalized ? '' : 'btn-green'}`}
            onClick={() => {
              sound.playPageTurn();
              onNext();
            }}
          >
            进入突破二：给投资款判“无期徒刑” →
          </button>
        </div>
      </div>
    </div>
  );
}
