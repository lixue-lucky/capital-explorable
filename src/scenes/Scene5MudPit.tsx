import { useState } from 'react';
import { Character } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

interface Scene5Props {
  onNext: () => void;
}

export function Scene5MudPit({ onNext }: Scene5Props) {
  const [stepped, setStepped] = useState(false);
  const [disciplined, setDisciplined] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [shake, setShake] = useState(false);

  const handleStep = () => {
    sound.playStorm();
    setStepped(true);
    setBurstKey((k) => k + 1);
    setShake(true);
    window.setTimeout(() => setShake(false), 420);
  };

  return (
    <div>
      <div className={`stage-canvas ${shake ? 'shake' : ''}`}>
        <CoinBurst burstKey={burstKey} direction="loss" count={stepped ? 9 : 0} />

        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              padding: '3px 10px',
              background: 'var(--red-soft)',
              color: 'var(--red)',
              border: '1.5px solid var(--red)',
              borderRadius: 999,
            }}
          >
            假设每个新手进场前两年，都会踩一次 -35% 的经验泥坑
          </span>
        </div>

        {/* Left vs Right dramatic mud-pit stage */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
          }}
        >
          {/* Left: 25yo with ¥5,000 */}
          <div
            style={{
              background: stepped && disciplined ? 'var(--green-soft)' : 'var(--paper)',
              border: '2px solid var(--ink-border)',
              borderRadius: 16,
              padding: '14px 10px',
              textAlign: 'center',
              transition: 'background 0.3s ease',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 900 }}>25 岁 · 小钱试水</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>背着 ¥5,000 小袋子</div>

            <div style={{ display: 'flex', justifyContent: 'center', position: 'relative', minHeight: 94 }}>
              <Character
                id="hero"
                mood={!stepped ? 'idle' : disciplined ? 'happy' : 'busted'}
                size={84}
              />
            </div>

            {/* Mud pit */}
            <div
              style={{
                margin: '4px auto 10px',
                width: '82%',
                height: 18,
                borderRadius: '50%',
                background: '#8D6E63',
                border: '2px solid #2B2826',
                opacity: 0.75,
              }}
              aria-hidden="true"
            />

            {!stepped ? (
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-soft)' }}>准备进场…</div>
            ) : disciplined ? (
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--green)' }}>学费：-¥1,750</div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                  拍拍土爬起来，带着复盘经验早早复利！
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 17, fontWeight: 900, color: 'var(--red)' }}>继续踩坑 #2 #3…</div>
                <div style={{ fontSize: 12, color: 'var(--red)', marginTop: 2 }}>
                  不复盘的话，小钱亏完换大钱一样亏！
                </div>
              </div>
            )}
          </div>

          {/* Right: 35yo with ¥500,000 all-in */}
          <div
            style={{
              background: stepped ? 'var(--red-soft)' : 'var(--paper)',
              border: '2px solid var(--ink-border)',
              borderRadius: 16,
              padding: '14px 10px',
              textAlign: 'center',
              transition: 'background 0.3s ease',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 900 }}>35 岁 · 攒大钱梭哈</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>背着 ¥500,000 巨型金袋</div>

            <div style={{ display: 'flex', justifyContent: 'center', position: 'relative', minHeight: 94 }}>
              <Character id="fox" mood={!stepped ? 'idle' : 'busted'} size={84} />
            </div>

            {/* Giant mud pit */}
            <div
              style={{
                margin: '4px auto 10px',
                width: '92%',
                height: 22,
                borderRadius: '50%',
                background: '#6D4C41',
                border: '2px solid #2B2826',
                opacity: 0.85,
              }}
              aria-hidden="true"
            />

            {!stepped ? (
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-soft)' }}>觉得终于有“资本”了…</div>
            ) : (
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--red)' }}>学费：-¥175,000</div>
                <div style={{ fontSize: 12, color: 'var(--red)', marginTop: 2 }}>
                  一把摔掉几年积蓄，心态崩盘拉黑市场！
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Anti-platitude toggle after stepping */}
        {stepped && (
          <div
            style={{
              marginTop: 14,
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: disciplined ? 'var(--green-soft)' : undefined,
                borderColor: disciplined ? 'var(--green)' : undefined,
              }}
              onClick={() => {
                sound.playCoin();
                setDisciplined(true);
              }}
            >
              ✅ 摔完认真复盘、建立分散纪律
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: !disciplined ? 'var(--red-soft)' : undefined,
                borderColor: !disciplined ? 'var(--red)' : undefined,
              }}
              onClick={() => {
                sound.playStorm();
                setDisciplined(false);
              }}
            >
              ❌ 不复盘，继续听消息瞎冲
            </button>
          </div>
        )}
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          {!stepped ? (
            <>
              游泳靠看书学不会，投资认知也一样。
              <br />
              如果新手期迟早要踩一脚 <strong>-35% 的泥坑</strong>，点下面看看两位选手谁摔得更惨？
            </>
          ) : disciplined ? (
            <>
              <strong>亏钱本身不等于智慧，但“小仓位实战 + 认真复盘”是最便宜的学费。</strong>
              <br />
              哪怕 35 岁才起步，也一定要先用小钱练手，绝不攒一大笔钱一把梭哈！
            </>
          ) : (
            <>
              <strong>反鸡汤真相：</strong>如果不复盘、不升级认知，25 岁进场也只是多踩 10 年坑而已。
            </>
          )}
        </p>

        <div className="action-row">
          {!stepped ? (
            <button type="button" className="btn btn-primary" onClick={handleStep}>
              🥾 让他们走进市场试试！
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  sound.playClick();
                  setStepped(false);
                  setDisciplined(true);
                }}
              >
                🔄 重看一遍
              </button>
              <button
                type="button"
                className="btn btn-green"
                onClick={() => {
                  sound.playPageTurn();
                  onNext();
                }}
              >
                最后一幕：领走你的起步种子与纪念卡 →
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
