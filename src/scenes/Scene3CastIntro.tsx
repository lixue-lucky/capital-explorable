import { useState } from 'react';
import { Character, CHARACTER_META, type CharId } from '../components/Characters';
import { sound } from '../utils/sound';

const CAST: Array<Exclude<CharId, 'hero'>> = ['spark', 'muscle', 'fox', 'turtle'];

interface Scene3Props {
  onNext: () => void;
}

export function Scene3CastIntro({ onNext }: Scene3Props) {
  const [selected, setSelected] = useState<Exclude<CharId, 'hero'>>('spark');

  const meta = CHARACTER_META[selected];

  return (
    <div>
      <div className="stage-canvas weather-sunny">
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              padding: '3px 10px',
              background: 'var(--blue-soft)',
              color: 'var(--blue)',
              border: '1.5px solid var(--blue)',
              borderRadius: 999,
            }}
          >
            锦标赛选手图鉴 · 点击切换查看性格
          </span>
        </div>

        {/* 4 Cast Portraits */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 8,
            marginBottom: 16,
          }}
        >
          {CAST.map((id) => {
            const active = selected === id;
            const m = CHARACTER_META[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  sound.playCoin(id === 'turtle' ? 1.15 : id === 'muscle' ? 0.85 : 1);
                  setSelected(id);
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '10px 4px',
                  borderRadius: 14,
                  cursor: 'pointer',
                  background: active ? m.softBg : 'var(--paper)',
                  border: `2.5px solid ${active ? m.color : 'rgba(43,40,38,0.25)'}`,
                  boxShadow: active ? `3px 3px 0 ${m.color}` : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <Character id={id} mood={active ? 'happy' : 'idle'} size={66} />
                <span style={{ fontSize: 13, fontWeight: 900, color: m.color, marginTop: 4 }}>{m.name}</span>
                <span style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 1 }}>{m.role}</span>
              </button>
            );
          })}
        </div>

        {/* Selected character spotlight */}
        <div
          style={{
            padding: '14px 16px',
            background: meta.softBg,
            border: `2px solid ${meta.color}`,
            borderRadius: 14,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 900, color: meta.color, marginBottom: 6 }}>
            {meta.name} · {meta.role}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
            {meta.quote}
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
            <strong>赛场行为规则：</strong>
            {meta.rule}
          </div>
        </div>
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          如果把这 4 位性格迥异的选手，每人发 <strong>¥100,000</strong>，同时扔进同一场 <strong>10 年市场风暴锦标赛</strong>——
          <br />
          谁会一路领跑？谁会半路摔下钢丝？谁会笑到最后？
        </p>
        <div className="action-row">
          <button
            type="button"
            className="btn btn-primary"
            style={{ fontSize: 16, padding: '12px 28px' }}
            onClick={() => {
              sound.playPageTurn();
              onNext();
            }}
          >
            🏁 发枪！进入 4 角色风暴锦标赛 →
          </button>
        </div>
      </div>
    </div>
  );
}
