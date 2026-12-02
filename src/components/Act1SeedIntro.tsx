import { useState } from 'react';
import { sound } from '../utils/sound';

export type InitialGuess = 'amount' | 'time' | 'cognition' | null;

interface Act1Props {
  guess: InitialGuess;
  onSelectGuess: (g: Exclude<InitialGuess, null>) => void;
}

const GUESS_FEEDBACK: Record<Exclude<InitialGuess, null>, string> = {
  amount:
    '非常诚实！绝大多数人第一反应都是“本金太少”。先记住你的这个直觉——接下来 3 分钟，我们用几个小实验亲自检验它。',
  time: '敏锐！你已经避开了普通人最容易踩的第一个坑。下面我们亲眼看看，期限到底怎么在暴风雨里决定生死。',
  cognition:
    '一眼看到核心！但认知不是看两篇鸡汤就自动长出来的——后面我们一起算算，普通人怎么用最低成本把认知练出来。',
};

export function Act1SeedIntro({ guess, onSelectGuess }: Act1Props) {
  const [planted, setPlanted] = useState(false);

  const handlePlant = () => {
    setPlanted((prev) => {
      const next = !prev;
      if (next) sound.playSuccess();
      else sound.playClick();
      return next;
    });
  };

  return (
    <section className="act-section" id="act-1" style={{ marginTop: 12, borderTop: 'none', paddingTop: 0 }}>
      <div className="act-label">第 1 幕 · 破冰直觉</div>
      <h2>口袋里的现金，和能长成树的种子</h2>

      <p className="prose">
        躺在抽屉里的一堆纸币，放上十年，它还是那堆纸币（甚至因为通胀缩了水）。
        <strong>有钱，和拥有“资本”，其实是两回事。</strong>
      </p>
      <p className="prose">
        如果把现金比作待消费的粮草，那真正的<strong>资本</strong>，是种进土里、能自己生根发芽、并且经得起暴风雨的种子。
      </p>

      <div className="sketch-card">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <svg
            viewBox="0 0 420 180"
            width="100%"
            style={{ maxWidth: 420, height: 'auto', display: 'block' }}
            aria-label={planted ? '一棵由种子长出的资本小树' : '散落在地面的现金硬币'}
          >
            {/* Ground line */}
            <path
              d="M 24 142 Q 130 136 210 142 T 396 140"
              fill="none"
              stroke="#3A3532"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 40 152 Q 210 148 380 154"
              fill="none"
              stroke="#3A3532"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              opacity="0.45"
            />

            {!planted ? (
              <g>
                {/* Scattered cash/coins */}
                <g transform="translate(128, 108)">
                  <rect
                    x="0"
                    y="0"
                    width="64"
                    height="30"
                    rx="4"
                    fill="#FEF4E2"
                    stroke="#3A3532"
                    strokeWidth="2"
                    transform="rotate(-8)"
                  />
                  <text x="19" y="21" fontSize="15" fontWeight="800" fill="#D98218" transform="rotate(-8)">
                    ¥
                  </text>
                </g>
                <g transform="translate(195, 114)">
                  <rect
                    x="0"
                    y="0"
                    width="66"
                    height="30"
                    rx="4"
                    fill="#FEF4E2"
                    stroke="#3A3532"
                    strokeWidth="2"
                    transform="rotate(6)"
                  />
                  <text x="25" y="21" fontSize="15" fontWeight="800" fill="#D98218" transform="rotate(6)">
                    ¥
                  </text>
                </g>
                <circle cx="176" cy="130" r="13" fill="#E09124" stroke="#3A3532" strokeWidth="2" />
                <text x="171" y="135" fontSize="13" fontWeight="800" fill="#FFFDF8">
                  ¥
                </text>
                <circle cx="268" cy="131" r="11" fill="#E09124" stroke="#3A3532" strokeWidth="2" />
                <text x="150" y="64" fontSize="14" fontWeight="700" fill="#645D56">
                  静止的现金（不产生复利）
                </text>
              </g>
            ) : (
              <g>
                {/* Roots */}
                <path
                  d="M 210 142 C 204 154, 188 160, 174 166"
                  fill="none"
                  stroke="#645D56"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 210 142 C 216 156, 232 162, 248 166"
                  fill="none"
                  stroke="#645D56"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 210 142 C 210 156, 208 164, 210 172"
                  fill="none"
                  stroke="#645D56"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                {/* Stem */}
                <path
                  d="M 210 142 Q 206 105 210 72"
                  fill="none"
                  stroke="#2E8B57"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                {/* Leaves */}
                <path
                  d="M 210 92 C 175 88, 168 60, 206 68"
                  fill="#E6F4EC"
                  stroke="#2E8B57"
                  strokeWidth="2.5"
                />
                <path
                  d="M 210 82 C 246 76, 252 46, 212 58"
                  fill="#2E8B57"
                  stroke="#3A3532"
                  strokeWidth="2"
                />
                <circle cx="210" cy="48" r="14" fill="#FEF4E2" stroke="#D98218" strokeWidth="2.5" />
                <text x="204" y="53" fontSize="14" fontWeight="900" fill="#D98218">
                  ¥
                </text>

                {/* Three pillars tags */}
                <g transform="translate(42, 34)">
                  <rect width="106" height="28" rx="8" fill="#FFFDF8" stroke="#3A3532" strokeWidth="1.8" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#2B2826">
                    ① 效率：相对比例
                  </text>
                </g>
                <g transform="translate(272, 34)">
                  <rect width="108" height="28" rx="8" fill="#FFFDF8" stroke="#3A3532" strokeWidth="1.8" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#2B2826">
                    ② 期限：扎根时间
                  </text>
                </g>
                <g transform="translate(262, 100)">
                  <rect width="118" height="28" rx="8" fill="#FFFDF8" stroke="#3A3532" strokeWidth="1.8" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#2B2826">
                    ③ 认知：好土+复盘
                  </text>
                </g>
              </g>
            )}
          </svg>

          <button type="button" className={`btn ${planted ? '' : 'btn-green'}`} onClick={handlePlant}>
            {planted ? '收回口袋（变回普通现金）' : '🌱 把这笔钱种进土里试试'}
          </button>
        </div>
      </div>

      <p className="prose">
        先别听任何大道理。凭你的第一直觉投一票：
        <strong>对普通人来说，最卡住一笔钱变成“资本”的，到底是哪一项？</strong>
      </p>

      <div className="option-grid cols-3">
        <button
          type="button"
          className={`choice-btn ${guess === 'amount' ? 'active' : ''}`}
          onClick={() => {
            sound.playClick();
            onSelectGuess('amount');
          }}
        >
          <span className="choice-title">A. 本金太少</span>
          <span className="choice-desc">手里就几千上万块，再怎么折腾也没啥用。</span>
        </button>

        <button
          type="button"
          className={`choice-btn ${guess === 'time' ? 'active' : ''}`}
          onClick={() => {
            sound.playClick();
            onSelectGuess('time');
          }}
        >
          <span className="choice-title">B. 期限太短</span>
          <span className="choice-desc">钱随时要花，或一跌就慌着拿出来。</span>
        </button>

        <button
          type="button"
          className={`choice-btn ${guess === 'cognition' ? 'active' : ''}`}
          onClick={() => {
            sound.playClick();
            onSelectGuess('cognition');
          }}
        >
          <span className="choice-title">C. 缺乏认知</span>
          <span className="choice-desc">不知道买什么、分不清好资产和坑。</span>
        </button>
      </div>

      {guess && <div className="callout">{GUESS_FEEDBACK[guess]}</div>}
    </section>
  );
}
