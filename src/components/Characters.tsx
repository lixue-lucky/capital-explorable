// Unified Evolution-of-Trust-inspired minimalist rounded cast with signature headpieces

export type CharId = 'hero' | 'spark' | 'muscle' | 'fox' | 'turtle';
export type CharMood = 'idle' | 'happy' | 'sweat' | 'panic' | 'busted' | 'shield';

interface CharacterProps {
  id: CharId;
  mood?: CharMood;
  size?: number;
  className?: string;
}

export const CHARACTER_META: Record<
  Exclude<CharId, 'hero'>,
  {
    name: string;
    role: string;
    color: string;
    softBg: string;
    quote: string;
    rule: string;
  }
> = {
  spark: {
    name: '倒计时先生',
    role: '短期急用钱',
    color: '#D6453A',
    softBg: '#FDECEA',
    quote: '“18 个月后就要交首付！跌一点点我就心跳加速，到期必须全取出来！”',
    rule: '第 18 个月闹钟一响强制清仓，无论当时涨跌',
  },
  muscle: {
    name: '钢丝赌神',
    role: '2 倍融资杠杆',
    color: '#3B6FA0',
    softBg: '#E9F1F8',
    quote: '“借一倍钱，涨起来双倍爽！……只要脚下这根 130% 钢丝别断就行！”',
    rule: '借入 1 倍资金（年息 7.5%），维持担保比例 ≤130% 立刻爆仓',
  },
  fox: {
    name: '追涨杀跌小韭',
    role: '追涨杀跌散户',
    color: '#2E8B57',
    softBg: '#FEF4E2',
    quote: '“哇涨这么猛快满仓冲啊！……完了暴跌 30% 多了，快跑快跑先割肉！”',
    rule: '跌到谷底（回撤超 33%）才崩溃割肉，等大涨 65% 后才敢高位追回',
  },
  turtle: {
    name: '喝茶慢先生',
    role: '长期闲钱投资者',
    color: '#2E8B57',
    softBg: '#E6F4EC',
    quote: '“应急粮草早就留足啦！暴风雨来了？撑把小伞喝口热茶，等风停。”',
    rule: '无到期红线、不加杠杆，选对好土就能熬过周期',
  },
};

/** Shared cute bean-person body silhouette for 100% cohesive visual world */
function BeanBody({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <g>
      {/* Little feet */}
      <path d="M 40 81 L 39 89 M 60 81 L 61 89" stroke="#2B2826" strokeWidth="3.4" strokeLinecap="round" />
      {/* Unified soft rounded bean torso/head */}
      <rect x="27" y="34" width="46" height="48" rx="23" fill={fill} stroke={stroke} strokeWidth="3" />
    </g>
  );
}

/** Expressive unified face */
function BeanFace({ mood, cy = 57, sunglasses = false }: { mood: CharMood; cy?: number; sunglasses?: boolean }) {
  if (mood === 'busted') {
    return (
      <g>
        <path d={`M 37 ${cy - 4} L 45 ${cy + 4} M 45 ${cy - 4} L 37 ${cy + 4}`} stroke="#2B2826" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M 55 ${cy - 4} L 63 ${cy + 4} M 63 ${cy - 4} L 55 ${cy + 4}`} stroke="#2B2826" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M 43 ${cy + 14} Q 50 ${cy + 9} 57 ${cy + 14}`} fill="none" stroke="#D6453A" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  }

  if (sunglasses && mood !== 'panic') {
    return (
      <g>
        {/* Cool shades */}
        <rect x="32" y={cy - 6} width="16" height="11" rx="4" fill="#2B2826" />
        <rect x="52" y={cy - 6} width="16" height="11" rx="4" fill="#2B2826" />
        <line x1="48" y1={cy - 1} x2="52" y2={cy - 1} stroke="#2B2826" strokeWidth="2.4" />
        {/* Shine lines on sunglasses */}
        <line x1="35" y1={cy - 3} x2="39" y2={cy + 2} stroke="#FFFDF8" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        <line x1="55" y1={cy - 3} x2="59" y2={cy + 2} stroke="#FFFDF8" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        {/* Confident smirk */}
        <path
          d={mood === 'happy' ? `M 42 ${cy + 10} Q 50 ${cy + 18} 59 ${cy + 9}` : `M 43 ${cy + 12} Q 51 ${cy + 15} 58 ${cy + 10}`}
          fill="none"
          stroke="#2B2826"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (mood === 'panic') {
    return (
      <g>
        <circle cx="41" cy={cy} r="5.2" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.2" />
        <circle cx="41" cy={cy} r="1.7" fill="#2B2826" />
        <circle cx="59" cy={cy} r="5.2" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.2" />
        <circle cx="59" cy={cy} r="1.7" fill="#2B2826" />
        <path d={`M 41 ${cy + 13} Q 45.5 ${cy + 8} 50 ${cy + 13} T 59 ${cy + 13}`} fill="none" stroke="#D6453A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 76 42 Q 80 48 76 52 Q 72 48 76 42 Z" fill="#3B6FA0" />
      </g>
    );
  }

  if (mood === 'sweat') {
    return (
      <g>
        <circle cx="41" cy={cy} r="2.9" fill="#2B2826" />
        <circle cx="59" cy={cy} r="2.9" fill="#2B2826" />
        <path d={`M 36 ${cy - 6} L 45 ${cy - 4}`} stroke="#2B2826" strokeWidth="2.1" strokeLinecap="round" />
        <path d={`M 64 ${cy - 6} L 55 ${cy - 4}`} stroke="#2B2826" strokeWidth="2.1" strokeLinecap="round" />
        <path d={`M 44 ${cy + 12} Q 50 ${cy + 9} 56 ${cy + 12}`} fill="none" stroke="#2B2826" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 75 43 Q 78.5 48.5 75 52 Q 71.5 48.5 75 43 Z" fill="#3B6FA0" opacity="0.85" />
      </g>
    );
  }

  if (mood === 'happy') {
    return (
      <g>
        <path d={`M 36 ${cy + 1} Q 41 ${cy - 5} 46 ${cy + 1}`} fill="none" stroke="#2B2826" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M 54 ${cy + 1} Q 59 ${cy - 5} 64 ${cy + 1}`} fill="none" stroke="#2B2826" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M 42 ${cy + 9} Q 50 ${cy + 18} 58 ${cy + 9} Z`} fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.1" />
      </g>
    );
  }

  return (
    <g>
      <circle cx="41" cy={cy} r="3" fill="#2B2826" className="char-blink" />
      <circle cx="59" cy={cy} r="3" fill="#2B2826" className="char-blink" />
      <path d={`M 44 ${cy + 11} Q 50 ${cy + 16} 56 ${cy + 11}`} fill="none" stroke="#2B2826" strokeWidth="2.3" strokeLinecap="round" />
    </g>
  );
}

export function Character({ id, mood = 'idle', size = 88, className = '' }: CharacterProps) {
  const animClass =
    mood === 'panic'
      ? 'char-panic'
      : mood === 'busted'
        ? 'char-busted'
        : mood === 'happy'
          ? 'char-hop'
          : 'char-breathe';

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`char-svg ${animClass} ${className}`}
      aria-label={id}
    >
      {/* Soft ground shadow */}
      <ellipse cx="50" cy="91" rx="22" ry="4.5" fill="rgba(43,40,38,0.14)" />

      {/* 1. HERO: Unified bean person + paper boat hat */}
      {id === 'hero' && (
        <g>
          <BeanBody fill="#FFFDF8" stroke="#2B2826" />
          <path d="M 25 36 L 50 13 L 75 36 Z" fill="#FEF4E2" stroke="#2B2826" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M 21 36 Q 50 42 79 36 L 71 28 L 29 28 Z" fill="#E09124" stroke="#2B2826" strokeWidth="2.3" strokeLinejoin="round" />
          <BeanFace mood={mood} />
        </g>
      )}

      {/* 2. MR. COUNTDOWN (spark): Unified bean person + twin-bell alarm clock on head */}
      {id === 'spark' && (
        <g>
          <BeanBody fill="#FDECEA" stroke="#D6453A" />
          {/* Vintage twin-bell alarm clock headpiece */}
          <circle cx="38" cy="18" r="6" fill="#D6453A" stroke="#2B2826" strokeWidth="2" />
          <circle cx="62" cy="18" r="6" fill="#D6453A" stroke="#2B2826" strokeWidth="2" />
          <line x1="50" y1="11" x2="50" y2="17" stroke="#2B2826" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="46" y1="11" x2="54" y2="11" stroke="#2B2826" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="50" cy="27" r="12" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.4" />
          <path d="M 50 20 L 50 27 L 55 29" fill="none" stroke="#D6453A" strokeWidth="2.2" strokeLinecap="round" />
          {/* Ringing vibration lines when stressed */}
          {(mood === 'panic' || mood === 'sweat') && (
            <g stroke="#D6453A" strokeWidth="2" strokeLinecap="round">
              <path d="M 27 14 Q 24 18 27 22" fill="none" />
              <path d="M 73 14 Q 76 18 73 22" fill="none" />
            </g>
          )}
          <BeanFace mood={mood} cy={59} />
        </g>
      )}

      {/* 3. TIGHTROPE GAMBLER (muscle): Unified bean person + cool sunglasses + debt iron ball */}
      {id === 'muscle' && (
        <g>
          {/* Chained debt iron ball */}
          <line x1="68" y1="79" x2="82" y2="81" stroke="#2B2826" strokeWidth="2.4" strokeDasharray="3 2" />
          <circle cx="86" cy="80" r="9.5" fill="#4A4542" stroke="#2B2826" strokeWidth="2.2" />
          <text x="86" y="84" fontSize="9.5" fontWeight="900" textAnchor="middle" fill="#FFFDF8">
            借
          </text>
          <BeanBody fill="#E9F1F8" stroke="#3B6FA0" />
          {/* Sleek lightning crown / headband */}
          <path d="M 29 42 L 71 42" stroke="#3B6FA0" strokeWidth="6" strokeLinecap="round" />
          <polygon points="50,15 44,30 51,30 47,43 58,27 51,27" fill="#F5B041" stroke="#2B2826" strokeWidth="1.8" strokeLinejoin="round" />
          <BeanFace mood={mood} cy={58} sunglasses />
        </g>
      )}

      {/* 4. CHASING LEEK (fox): Unified bean person + 3 fresh green chive/leek leaves on head + phone */}
      {id === 'fox' && (
        <g>
          <BeanBody fill="#FEF4E2" stroke="#D98218" />
          {/* Signature leek / chive sprout headpiece (droops when sad/busted, perks up when excited!) */}
          <g transform={mood === 'busted' || mood === 'panic' ? 'translate(0, 3) rotate(-6 50 36)' : undefined}>
            {/* Left leek blade */}
            <path
              d="M 48 35 C 42 22, 30 16, 26 20 C 31 23, 39 27, 45 36 Z"
              fill="#4CAF50"
              stroke="#2B2826"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Center tall leek blade */}
            <path
              d="M 50 35 C 48 20, 49 9, 53 7 C 55 14, 54 24, 52 35 Z"
              fill="#2E8B57"
              stroke="#2B2826"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Right leek blade */}
            <path
              d="M 52 35 C 58 22, 70 15, 75 19 C 70 23, 61 27, 55 36 Z"
              fill="#66BB6A"
              stroke="#2B2826"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </g>
          {/* Tiny glowing phone held on right side (checking quotes!) */}
          <rect x="74" y="55" width="12" height="19" rx="2.5" fill="#2B2826" stroke="#2B2826" strokeWidth="1.5" />
          <rect x="76" y="57.5" width="8" height="13" rx="1" fill={mood === 'panic' || mood === 'busted' ? '#FDECEA' : '#E6F4EC'} />
          <path
            d={mood === 'panic' || mood === 'busted' ? 'M 77 61 L 80 65 L 83 68' : 'M 77 68 L 80 64 L 83 60'}
            fill="none"
            stroke={mood === 'panic' || mood === 'busted' ? '#D6453A' : '#2E8B57'}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <BeanFace mood={mood} cy={58} />
        </g>
      )}

      {/* 5. MR. SLOW TEA (turtle): Unified bean person + round glasses + tiny leaf + teacup (+ umbrella in storm!) */}
      {id === 'turtle' && (
        <g>
          <BeanBody fill="#E6F4EC" stroke="#2E8B57" />

          {mood === 'shield' ? (
            /* Storm umbrella calmly shielding Mr. Slow Tea! */
            <g>
              <path d="M 16 32 C 16 8, 84 8, 84 32 Z" fill="#2E8B57" stroke="#2B2826" strokeWidth="2.6" strokeLinejoin="round" />
              <line x1="50" y1="9" x2="50" y2="5" stroke="#2B2826" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="50" y1="32" x2="50" y2="41" stroke="#2B2826" strokeWidth="2.4" />
              {/* Calm smiling eyes peeking under umbrella */}
              <path d="M 36 56 Q 41 52 46 56" fill="none" stroke="#2B2826" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M 54 56 Q 59 52 64 56" fill="none" stroke="#2B2826" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M 44 67 Q 50 72 56 67" fill="none" stroke="#2E8B57" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              {/* Peaceful tiny sprout leaf on head */}
              <path d="M 50 34 Q 50 22 50 18" fill="none" stroke="#2E8B57" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M 50 24 C 38 22, 38 12, 49 18" fill="#E6F4EC" stroke="#2E8B57" strokeWidth="2" />
              <path d="M 50 23 C 62 20, 62 11, 51 18" fill="#2E8B57" stroke="#2B2826" strokeWidth="1.8" />
              {/* Scholarly round glasses */}
              <circle cx="41" cy="57" r="6.8" fill="none" stroke="#2B2826" strokeWidth="2" />
              <circle cx="59" cy="57" r="6.8" fill="none" stroke="#2B2826" strokeWidth="2" />
              <line x1="47.8" y1="57" x2="52.2" y2="57" stroke="#2B2826" strokeWidth="2" />
              <BeanFace mood={mood} cy={57} />
            </g>
          )}

          {/* Steaming teacup always in hand */}
          <rect x="74" y="62" width="14" height="12" rx="3" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2" />
          <path d="M 88 65 C 92 65, 92 71, 88 71" fill="none" stroke="#2B2826" strokeWidth="1.8" />
          <path d="M 78 59 Q 80 54 78 51 M 83 59 Q 85 54 83 51" fill="none" stroke="#645D56" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
