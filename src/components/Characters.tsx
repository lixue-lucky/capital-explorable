// Expressive Nicky-Case-inspired hand-drawn SVG character cast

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
    name: '急躁火苗',
    role: '短期急用钱',
    color: '#D6453A',
    softBg: '#FDECEA',
    quote: '“18 个月后就要付首付！跌一点点我就心慌，到期必须全部拿出来！”',
    rule: '第 18 个月强制清仓，无论当时涨跌',
  },
  muscle: {
    name: '钢丝大壮',
    role: '2 倍融资杠杆',
    color: '#3B6FA0',
    softBg: '#E9F1F8',
    quote: '“借一倍钱，涨起来双倍快乐！……只要脚下这根 130% 钢丝别断就行！”',
    rule: '借入 1 倍资金（年息 7.5%），维持担保比例 ≤130% 立刻爆仓',
  },
  fox: {
    name: '追风小狐',
    role: '追涨杀跌散户',
    color: '#D98218',
    softBg: '#FEF4E2',
    quote: '“哇涨这么多，快满仓冲进去！……完了暴跌 22% 了，快跑快跑先割肉！”',
    rule: '从高点回撤超 22% 就恐慌清仓，涨回高位才敢重新追进',
  },
  turtle: {
    name: '淡定阿龟',
    role: '长期闲钱投资者',
    color: '#2E8B57',
    softBg: '#E6F4EC',
    quote: '“应急粮草早就留足啦！暴风雨来了我就缩进壳里喝茶，等风停。”',
    rule: '无到期红线、不加杠杆，选对好土就能熬过周期',
  },
};

function EyesAndMouth({ mood, cy = 54 }: { mood: CharMood; cy?: number }) {
  if (mood === 'busted') {
    return (
      <g>
        {/* X X dizzy eyes */}
        <path d={`M 36 ${cy - 4} L 44 ${cy + 4} M 44 ${cy - 4} L 36 ${cy + 4}`} stroke="#2B2826" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M 56 ${cy - 4} L 64 ${cy + 4} M 64 ${cy - 4} L 56 ${cy + 4}`} stroke="#2B2826" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M 42 ${cy + 14} Q 50 ${cy + 9} 58 ${cy + 14}`} fill="none" stroke="#D6453A" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    );
  }
  if (mood === 'panic') {
    return (
      <g>
        <circle cx="40" cy={cy} r="5.5" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.2" />
        <circle cx="40" cy={cy} r="1.8" fill="#2B2826" />
        <circle cx="60" cy={cy} r="5.5" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.2" />
        <circle cx="60" cy={cy} r="1.8" fill="#2B2826" />
        <path d={`M 40 ${cy + 13} Q 45 ${cy + 8} 50 ${cy + 13} T 60 ${cy + 13}`} fill="none" stroke="#D6453A" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M 76 36 Q 80 42 76 46 Q 72 42 76 36 Z" fill="#3B6FA0" />
      </g>
    );
  }
  if (mood === 'sweat') {
    return (
      <g>
        <circle cx="40" cy={cy} r="3" fill="#2B2826" />
        <circle cx="60" cy={cy} r="3" fill="#2B2826" />
        <path d={`M 35 ${cy - 6} L 44 ${cy - 4}`} stroke="#2B2826" strokeWidth="2.2" strokeLinecap="round" />
        <path d={`M 65 ${cy - 6} L 56 ${cy - 4}`} stroke="#2B2826" strokeWidth="2.2" strokeLinecap="round" />
        <path d={`M 43 ${cy + 12} Q 50 ${cy + 9} 57 ${cy + 12}`} fill="none" stroke="#2B2826" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 74 38 Q 78 44 74 48 Q 70 44 74 38 Z" fill="#3B6FA0" opacity="0.85" />
      </g>
    );
  }
  if (mood === 'happy') {
    return (
      <g>
        <path d={`M 35 ${cy + 1} Q 40 ${cy - 5} 45 ${cy + 1}`} fill="none" stroke="#2B2826" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M 55 ${cy + 1} Q 60 ${cy - 5} 65 ${cy + 1}`} fill="none" stroke="#2B2826" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M 41 ${cy + 9} Q 50 ${cy + 19} 59 ${cy + 9} Z`} fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.2" />
      </g>
    );
  }
  // idle or shield
  return (
    <g>
      <circle cx="40" cy={cy} r="3.2" fill="#2B2826" className="char-blink" />
      <circle cx="60" cy={cy} r="3.2" fill="#2B2826" className="char-blink" />
      <path d={`M 43 ${cy + 11} Q 50 ${cy + 16} 57 ${cy + 11}`} fill="none" stroke="#2B2826" strokeWidth="2.4" strokeLinecap="round" />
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
      {/* Ground shadow */}
      <ellipse cx="50" cy="91" rx="24" ry="5" fill="rgba(58,53,50,0.16)" />

      {/* 1. HERO (Player with paper boat hat) */}
      {id === 'hero' && (
        <g>
          {/* Body */}
          <rect x="26" y="34" width="48" height="48" rx="22" fill="#FFFDF8" stroke="#2B2826" strokeWidth="3" />
          {/* Little feet */}
          <path d="M 38 82 L 38 89 M 62 82 L 62 89" stroke="#2B2826" strokeWidth="3.5" strokeLinecap="round" />
          {/* Paper boat hat */}
          <path d="M 24 34 L 50 10 L 76 34 Z" fill="#FEF4E2" stroke="#2B2826" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M 20 34 Q 50 40 80 34 L 72 26 L 28 26 Z" fill="#E09124" stroke="#2B2826" strokeWidth="2.4" strokeLinejoin="round" />
          <EyesAndMouth mood={mood} cy={55} />
        </g>
      )}

      {/* 2. SPARK (Urgent money with burning fuse & alarm) */}
      {id === 'spark' && (
        <g>
          {/* Burning fuse */}
          <path d="M 50 32 Q 56 18 66 16" fill="none" stroke="#2B2826" strokeWidth="3" strokeLinecap="round" />
          <polygon
            points="70,8 73,15 80,14 74,19 77,26 70,21 63,25 66,18 60,13 67,14"
            fill="#F5B041"
            stroke="#D6453A"
            strokeWidth="1.6"
          />
          {/* Round bomb-like urgent body */}
          <circle cx="50" cy="58" r="25" fill="#FDECEA" stroke="#D6453A" strokeWidth="3.2" />
          <path d="M 39 82 L 37 89 M 61 82 L 63 89" stroke="#2B2826" strokeWidth="3.5" strokeLinecap="round" />
          {/* Tiny alarm badge */}
          <circle cx="24" cy="44" r="9" fill="#FFFDF8" stroke="#D6453A" strokeWidth="2" />
          <path d="M 24 39 L 24 44 L 28 45" stroke="#D6453A" strokeWidth="2" strokeLinecap="round" fill="none" />
          <EyesAndMouth mood={mood} cy={56} />
        </g>
      )}

      {/* 3. MUSCLE (2x Leverage with lightning headband & debt iron ball) */}
      {id === 'muscle' && (
        <g>
          {/* Iron debt ball chained to ankle */}
          <line x1="70" y1="80" x2="84" y2="82" stroke="#2B2826" strokeWidth="2.5" strokeDasharray="3 2" />
          <circle cx="87" cy="81" r="9.5" fill="#4A4542" stroke="#2B2826" strokeWidth="2.2" />
          <text x="87" y="85" fontSize="9.5" fontWeight="900" textAnchor="middle" fill="#FFFDF8">
            债
          </text>
          {/* Broad square-ish body */}
          <rect x="23" y="30" width="52" height="52" rx="15" fill="#E9F1F8" stroke="#3B6FA0" strokeWidth="3.2" />
          {/* Headband */}
          <rect x="23" y="36" width="52" height="9" fill="#3B6FA0" stroke="#2B2826" strokeWidth="2" />
          <polygon points="50,24 45,35 51,35 48,44 57,32 51,32" fill="#F5B041" stroke="#2B2826" strokeWidth="1.4" />
          <path d="M 36 82 L 36 89 M 62 82 L 62 89" stroke="#2B2826" strokeWidth="3.8" strokeLinecap="round" />
          <EyesAndMouth mood={mood} cy={58} />
        </g>
      )}

      {/* 4. FOX (FOMO chaser with pointy ears) */}
      {id === 'fox' && (
        <g>
          {/* Fox ears */}
          <polygon points="28,44 24,18 44,35" fill="#E09124" stroke="#2B2826" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="72,44 76,18 56,35" fill="#E09124" stroke="#2B2826" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Body */}
          <circle cx="50" cy="58" r="24" fill="#FEF4E2" stroke="#D98218" strokeWidth="3.2" />
          <path d="M 40 82 L 38 89 M 60 82 L 62 89" stroke="#2B2826" strokeWidth="3.2" strokeLinecap="round" />
          <EyesAndMouth mood={mood} cy={56} />
        </g>
      )}

      {/* 5. TURTLE (Patient idle money with shell & tea cup) */}
      {id === 'turtle' && (
        <g>
          {mood === 'shield' ? (
            /* Tucked safely inside green shell during storm! */
            <g>
              <path d="M 20 76 C 20 34, 80 34, 80 76 Z" fill="#2E8B57" stroke="#2B2826" strokeWidth="3.2" />
              <path d="M 34 74 C 34 48, 66 48, 66 74" fill="none" stroke="#E6F4EC" strokeWidth="2.2" opacity="0.6" />
              <rect x="18" y="74" width="64" height="10" rx="5" fill="#E6F4EC" stroke="#2B2826" strokeWidth="2.6" />
              {/* Peeking calm eyes */}
              <circle cx="43" cy="66" r="2.6" fill="#FFFDF8" />
              <circle cx="57" cy="66" r="2.6" fill="#FFFDF8" />
            </g>
          ) : (
            <g>
              {/* Back shell hump */}
              <ellipse cx="32" cy="60" rx="16" ry="20" fill="#2E8B57" stroke="#2B2826" strokeWidth="2.8" />
              {/* Calm body */}
              <circle cx="54" cy="56" r="24" fill="#E6F4EC" stroke="#2E8B57" strokeWidth="3.2" />
              {/* Round scholarly glasses */}
              <circle cx="44" cy="54" r="7" fill="none" stroke="#2B2826" strokeWidth="2" />
              <circle cx="64" cy="54" r="7" fill="none" stroke="#2B2826" strokeWidth="2" />
              <line x1="51" y1="54" x2="57" y2="54" stroke="#2B2826" strokeWidth="2" />
              {/* Feet */}
              <path d="M 42 80 L 42 88 M 64 80 L 64 88" stroke="#2B2826" strokeWidth="3.4" strokeLinecap="round" />
              {/* Steaming teacup */}
              <rect x="76" y="64" width="14" height="12" rx="3" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2" />
              <path d="M 80 61 Q 82 56 80 53 M 85 61 Q 87 56 85 53" fill="none" stroke="#645D56" strokeWidth="1.4" strokeLinecap="round" />
              <g transform="translate(4, 0)">
                <EyesAndMouth mood={mood} cy={54} />
              </g>
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
