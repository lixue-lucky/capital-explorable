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
  // 0: idle cash, 1: planted sprout, 2: thriving capital tree
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  const handleAdvance = () => {
    const next = ((stage + 1) % 3) as 0 | 1 | 2;
    setStage(next);
    if (next === 2) sound.playSuccess();
    else sound.playClick();
  };

  return (
    <section className="act-section" id="act-1" style={{ marginTop: 12, borderTop: 'none', paddingTop: 0 }}>
      <div className="act-label">第 1 幕 · 破冰直觉</div>
      <h2>口袋里的现金，和能长成树的种子</h2>

      <p className="prose">
        躺在抽屉里的一堆纸币，放上十年，它还是那堆纸币（甚至因为通胀悄悄缩了水）。
        <strong>有钱，和拥有“资本”，其实是两回事。</strong>
      </p>
      <p className="prose">
        如果把现金比作待消费的粮草，那真正的<strong>资本</strong>，是种进土里、能自己生根发芽、并且经得起暴风雨的种子。
      </p>

      <div className="sketch-card">
        <div className="washi-tape" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <svg
            viewBox="0 0 420 190"
            width="100%"
            style={{ maxWidth: 420, height: 'auto', display: 'block' }}
            aria-label="现金进化为资本树的三阶段手绘插画"
          >
            {/* Sun in corner when growing */}
            {stage >= 1 && (
              <g opacity={stage === 2 ? 1 : 0.65}>
                <circle cx="368" cy="34" r="14" fill="#FEF4E2" stroke="#D98218" strokeWidth="2.2" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <line
                    key={deg}
                    x1="368"
                    y1="14"
                    x2="368"
                    y2="8"
                    stroke="#D98218"
                    strokeWidth="2"
                    strokeLinecap="round"
                    transform={`rotate(${deg} 368 34)`}
                  />
                ))}
              </g>
            )}

            {/* Ground line */}
            <path
              d="M 24 148 Q 130 142 210 148 T 396 146"
              fill="none"
              stroke="#3A3532"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 40 158 Q 210 154 380 160"
              fill="none"
              stroke="#3A3532"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              opacity="0.45"
            />

            {stage === 0 && (
              <g>
                <g transform="translate(128, 114)">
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
                <g transform="translate(195, 120)">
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
                <circle cx="176" cy="136" r="13" fill="#E09124" stroke="#3A3532" strokeWidth="2" />
                <text x="171" y="141" fontSize="13" fontWeight="800" fill="#FFFDF8">
                  ¥
                </text>
                <circle cx="268" cy="137" r="11" fill="#E09124" stroke="#3A3532" strokeWidth="2" />
                <text x="210" y="64" fontSize="14" fontWeight="700" textAnchor="middle" fill="#645D56">
                  状态 ①：静止的现金（只花不长）
                </text>
              </g>
            )}

            {stage === 1 && (
              <g>
                {/* Small roots & sprout */}
                <path d="M 210 148 C 206 158, 198 164, 190 168" fill="none" stroke="#645D56" strokeWidth="2" />
                <path d="M 210 148 C 214 158, 222 164, 230 168" fill="none" stroke="#645D56" strokeWidth="2" />
                <path
                  d="M 210 148 Q 208 124 210 108"
                  fill="none"
                  stroke="#2E8B57"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path d="M 210 118 C 190 112, 190 96, 209 106" fill="#E6F4EC" stroke="#2E8B57" strokeWidth="2.2" />
                <path d="M 210 116 C 230 108, 230 94, 211 106" fill="#2E8B57" stroke="#3A3532" strokeWidth="1.8" />
                <text x="210" y="60" fontSize="14" fontWeight="700" textAnchor="middle" fill="#2E8B57">
                  状态 ②：种进好土的起步种子（正在扎根…）
                </text>
                <text x="210" y="80" fontSize="12" textAnchor="middle" fill="#645D56">
                  再给它一点时间和耐心，看看会发生什么
                </text>
              </g>
            )}

            {stage === 2 && (
              <g>
                {/* Deep roots */}
                <path d="M 210 148 C 200 162, 180 168, 162 176" fill="none" stroke="#645D56" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 210 148 C 220 162, 240 168, 258 176" fill="none" stroke="#645D56" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 210 148 C 210 164, 207 172, 210 182" fill="none" stroke="#645D56" strokeWidth="2" strokeLinecap="round" />
                {/* Trunk */}
                <path d="M 210 148 Q 205 110 210 72" fill="none" stroke="#5C4433" strokeWidth="7" strokeLinecap="round" />
                {/* Crown canopy */}
                <circle cx="186" cy="76" r="24" fill="#E6F4EC" stroke="#2E8B57" strokeWidth="2.4" />
                <circle cx="234" cy="76" r="24" fill="#E6F4EC" stroke="#2E8B57" strokeWidth="2.4" />
                <circle cx="210" cy="56" r="28" fill="#2E8B57" stroke="#3A3532" strokeWidth="2.2" />
                {/* Coin fruits */}
                <circle cx="195" cy="58" r="9" fill="#FEF4E2" stroke="#D98218" strokeWidth="2" />
                <text x="191.5" y="62" fontSize="11" fontWeight="900" fill="#D98218">
                  ¥
                </text>
                <circle cx="224" cy="50" r="10" fill="#FEF4E2" stroke="#D98218" strokeWidth="2" />
                <text x="220" y="54" fontSize="12" fontWeight="900" fill="#D98218">
                  ¥
                </text>
                <circle cx="212" cy="76" r="8" fill="#FEF4E2" stroke="#D98218" strokeWidth="2" />

                {/* Three pillars tags */}
                <g transform="translate(24, 34)">
                  <rect width="112" height="28" rx="8" fill="#FFFDF8" stroke="#3A3532" strokeWidth="1.8" />
                  <text x="10" y="19" fontSize="12" fontWeight="700" fill="#2B2826">
                    ① 效率：相对比例
                  </text>
                </g>
                <g transform="translate(274, 62)">
                  <rect width="112" height="28" rx="8" fill="#FFFDF8" stroke="#3A3532" strokeWidth="1.8" />
                  <text x="10" y="19" fontSize="12" fontWeight="700" fill="#2B2826">
                    ② 期限：扎根时间
                  </text>
                </g>
                <g transform="translate(264, 102)">
                  <rect width="122" height="28" rx="8" fill="#FFFDF8" stroke="#3A3532" strokeWidth="1.8" />
                  <text x="10" y="19" fontSize="12" fontWeight="700" fill="#2B2826">
                    ③ 认知：好土+复盘
                  </text>
                </g>
              </g>
            )}
          </svg>

          <button
            type="button"
            className={`btn ${stage === 0 ? 'btn-green' : stage === 1 ? 'btn-primary' : ''}`}
            onClick={handleAdvance}
          >
            {stage === 0
              ? '🌱 第一步：把这笔钱种进土里'
              : stage === 1
                ? '☀️ 第二步：浇水 + 给它足够的时间'
                : '↩️ 收回口袋，再看一遍进化过程'}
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
