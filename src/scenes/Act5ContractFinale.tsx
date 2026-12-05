import { useState } from 'react';
import { Character } from '../components/Characters.tsx';
import {
  getMustSuggestions,
  MUST_SUGGESTIONS_FUNDED,
  MUST_SUGGESTIONS_ZERO,
  NEVER_SUGGESTIONS,
} from '../state/intuitionQuiz.ts';
import { useSession } from '../state/sessionStore.tsx';
import { generateAndExportContractCard } from '../utils/exportCard.ts';
import { sound } from '../utils/sound.ts';

interface Act5Props {
  onRestart: () => void;
}

export function Act5ContractFinale({ onRestart }: Act5Props) {
  const { recap, contract, updateContract, resetSession } = useSession();

  const [step, setStep] = useState<'measure' | 'sign'>('measure');
  const [neverDraft, setNeverDraft] = useState('');
  const [mustDraft, setMustDraft] = useState('');
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { missedYears, seedAmount, neverItems, mustItems, signerName } = contract;
  const isZero = seedAmount === 0;
  const mustSuggestions = getMustSuggestions(seedAmount);
  const allMustPresets = [...MUST_SUGGESTIONS_FUNDED, ...MUST_SUGGESTIONS_ZERO];

  const orderedNeverSuggestions = [
    recap.priorityNeverItem,
    ...NEVER_SUGGESTIONS.filter((s) => s !== recap.priorityNeverItem),
  ];

  const addNever = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || neverItems.includes(trimmed) || neverItems.length >= 3) return;
    sound.playPop(1.05);
    updateContract({ neverItems: [...neverItems, trimmed] });
    setNeverDraft('');
  };

  const removeNever = (idx: number) => {
    sound.playPop(0.9);
    updateContract({ neverItems: neverItems.filter((_, i) => i !== idx) });
  };

  const addMust = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || mustItems.includes(trimmed) || mustItems.length >= 3) return;
    sound.playPop(1.05);
    updateContract({ mustItems: [...mustItems, trimmed] });
    setMustDraft('');
  };

  const removeMust = (idx: number) => {
    sound.playPop(0.9);
    updateContract({ mustItems: mustItems.filter((_, i) => i !== idx) });
  };

  const handleExport = () => {
    sound.playChord([523.25, 659.25, 783.99, 1046.5], 65);

    const finalNever = [...neverItems];
    if (neverDraft.trim() && !finalNever.includes(neverDraft.trim()) && finalNever.length < 3) {
      finalNever.push(neverDraft.trim());
    }
    const finalMust = [...mustItems];
    if (mustDraft.trim() && !finalMust.includes(mustDraft.trim()) && finalMust.length < 3) {
      finalMust.push(mustDraft.trim());
    }

    const res = generateAndExportContractCard({
      missedYears,
      seedAmount,
      neverItems: finalNever,
      mustItems: finalMust,
      signerName,
    });

    if (res) {
      setPreviewUrl(res.dataUrl);
      setExportMsg(res.message);
    }
  };

  return (
    <div>
      {step === 'measure' ? (
        <>
          <div className="stage-canvas weather-sunny">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <Character id="turtle" mood="happy" size={58} />
              <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.5, color: 'var(--ink)' }}>
                {recap.note}
              </div>
            </div>

            <div
              style={{
                background: 'var(--paper)',
                border: '1.5px solid rgba(43,40,38,0.25)',
                borderRadius: 12,
                padding: '10px 14px',
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 800,
                  marginBottom: 6,
                }}
              >
                <span>① 如果 ¥5,000 就能起步，你最早几年前其实就能开始？</span>
                <span className="text-amber tabular-nums">
                  {missedYears === 0 ? '就是今年' : `${missedYears} 年前`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                step={1}
                value={missedYears}
                aria-label="错过的实战年数"
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (next === 15 && missedYears !== 15) {
                    sound.playPop(1.35);
                  } else {
                    sound.playTick();
                  }
                  updateContract({ missedYears: next });
                }}
              />
              <div
                style={{
                  fontSize: 12,
                  color: missedYears === 15 ? 'var(--amber)' : 'var(--ink-soft)',
                  fontWeight: missedYears === 15 ? 700 : 400,
                  marginTop: 4,
                }}
              >
                {missedYears === 15
                  ? '哇，你居然把进度条拉爆了！放心，巴菲特 99% 的财富也是 50 岁以后才赚到的，今天起跑完全来得及。'
                  : missedYears === 0
                    ? '太棒了！你现在就站在起跑线上，一秒钟都没浪费。'
                    : `你其实已经悄悄错过了 ${missedYears} 年的实战成长期——好消息是，第二好的开始时间就是今天。`}
              </div>
            </div>

            <div
              style={{
                background: 'var(--paper)',
                border: '1.5px solid rgba(43,40,38,0.25)',
                borderRadius: 12,
                padding: '10px 14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 800,
                  marginBottom: 6,
                }}
              >
                <span>② 留好日常应急钱后，今天你敢给多少钱判“无期徒刑”？</span>
                <span className={`${isZero ? 'text-amber' : 'text-green'} tabular-nums`}>
                  {isZero ? '¥0 · 智慧先起步' : `¥${seedAmount.toLocaleString()}`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100000}
                step={500}
                value={seedAmount}
                aria-label="判无期徒刑的闲钱金额"
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (next === 100000 && seedAmount !== 100000) {
                    sound.playPop(1.35);
                  } else {
                    sound.playTick();
                  }
                  updateContract({ seedAmount: next });
                }}
              />
              <div
                style={{
                  fontSize: 12,
                  color: seedAmount === 100000 ? 'var(--amber)' : 'var(--ink-soft)',
                  fontWeight: seedAmount === 100000 ? 700 : 400,
                  marginTop: 4,
                }}
              >
                {seedAmount === 100000
                  ? '大佬请受我一拜！但这笔钱依然要守住“长期 + 智慧”两条红线，不然一样只是空地上很大一堆砖头。'
                  : isZero
                    ? '没关系！钱还没攒够，智慧可以先起步——今天先用「模拟盘 + 观察笔记」练眼力，同时攒下第一笔应急钱。'
                    : seedAmount < 5000
                      ? '哪怕只有几百、几千块，真金白银带来的心跳感也是模拟盘练不出来的——这就是最便宜的实战教练。'
                      : '很好！这就是你第一笔真正的有效资本——从现在起，心平气和忘掉它的短期涨跌。'}
              </div>
            </div>
          </div>

          <div className="narrative-deck">
            <p className="subtitle-text">
              想清楚起点数字，最后拉一张属于你的<strong>《绝对不能做 / 从此必须做》行动单</strong>。
            </p>
            <div className="action-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  sound.playPop(1.05);
                  setStep('sign');
                }}
              >
                下一步：写下我的资本契约 →
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="stage-canvas weather-sunny">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <Character id="turtle" mood="happy" size={52} />
              <div>
                <div style={{ fontSize: 15, fontWeight: 900 }}>亲手写下你的资本契约——写下来的，才真正属于你</div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                  纯浏览器本地生成，不上传任何文字与数字
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 10,
                marginBottom: 12,
              }}
            >
              {/* Never Do */}
              <div
                style={{
                  background: 'var(--red-soft)',
                  border: '1.5px solid var(--red)',
                  borderRadius: 12,
                  padding: '10px 12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    fontWeight: 900,
                    color: 'var(--red)',
                    marginBottom: 6,
                  }}
                >
                  <span>🚫 绝对不能做（亲手写或点灵感）</span>
                  <span>{neverItems.length}/3</span>
                </div>

                {neverItems.map((item, idx) => {
                  const isCustomItem = !NEVER_SUGGESTIONS.includes(item);
                  return (
                    <div
                      key={`${item}-${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        padding: '5px 8px',
                        marginBottom: 5,
                        background: '#FFFDF8',
                        border: '1.5px solid rgba(214,69,58,0.45)',
                        borderRadius: 8,
                        fontSize: 12.5,
                        fontWeight: 700,
                      }}
                    >
                      <span>
                        ✕ {isCustomItem ? '✨ ' : ''}
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeNever(idx)}
                        aria-label="删除此条"
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--ink-soft)',
                          cursor: 'pointer',
                          fontSize: 13,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}

                {neverItems.length < 3 && (
                  <div style={{ display: 'flex', gap: 5, marginBottom: 6 }}>
                    <input
                      type="text"
                      value={neverDraft}
                      onChange={(e) => setNeverDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addNever(neverDraft);
                        }
                      }}
                      maxLength={28}
                      placeholder="写下你最不能碰的一条红线…"
                      style={{
                        flex: 1,
                        minWidth: 0,
                        padding: '6px 8px',
                        fontSize: 12.5,
                        fontFamily: 'inherit',
                        background: '#FFFDF8',
                        border: '1.5px solid var(--red)',
                        borderRadius: 8,
                        color: 'var(--ink)',
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => addNever(neverDraft)}
                      disabled={!neverDraft.trim()}
                    >
                      添加
                    </button>
                  </div>
                )}

                {neverItems.length < 3 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {orderedNeverSuggestions
                      .filter((s) => !neverItems.includes(s))
                      .map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => addNever(sug)}
                          style={{
                            border: '1px dashed rgba(214,69,58,0.55)',
                            background: 'rgba(255,253,248,0.75)',
                            color: '#9b2d24',
                            borderRadius: 999,
                            padding: '2px 8px',
                            fontSize: 11,
                            fontFamily: 'inherit',
                            cursor: 'pointer',
                          }}
                        >
                          + {sug}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* Must Do */}
              <div
                style={{
                  background: 'var(--green-soft)',
                  border: '1.5px solid var(--green)',
                  borderRadius: 12,
                  padding: '10px 12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    fontWeight: 900,
                    color: 'var(--green)',
                    marginBottom: 6,
                  }}
                >
                  <span>✅ 从此必须做（亲手写或点灵感）</span>
                  <span>{mustItems.length}/3</span>
                </div>

                {mustItems.map((item, idx) => {
                  const isCustomItem = !allMustPresets.includes(item);
                  return (
                    <div
                      key={`${item}-${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        padding: '5px 8px',
                        marginBottom: 5,
                        background: '#FFFDF8',
                        border: '1.5px solid rgba(46,139,87,0.45)',
                        borderRadius: 8,
                        fontSize: 12.5,
                        fontWeight: 700,
                      }}
                    >
                      <span>
                        ✓ {isCustomItem ? '✨ ' : ''}
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMust(idx)}
                        aria-label="删除此条"
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--ink-soft)',
                          cursor: 'pointer',
                          fontSize: 13,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}

                {mustItems.length < 3 && (
                  <div style={{ display: 'flex', gap: 5, marginBottom: 6 }}>
                    <input
                      type="text"
                      value={mustDraft}
                      onChange={(e) => setMustDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addMust(mustDraft);
                        }
                      }}
                      maxLength={28}
                      placeholder="写下你从此要坚持的一个习惯…"
                      style={{
                        flex: 1,
                        minWidth: 0,
                        padding: '6px 8px',
                        fontSize: 12.5,
                        fontFamily: 'inherit',
                        background: '#FFFDF8',
                        border: '1.5px solid var(--green)',
                        borderRadius: 8,
                        color: 'var(--ink)',
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => addMust(mustDraft)}
                      disabled={!mustDraft.trim()}
                    >
                      添加
                    </button>
                  </div>
                )}

                {mustItems.length < 3 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {mustSuggestions
                      .filter((s) => !mustItems.includes(s))
                      .map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => addMust(sug)}
                          style={{
                            border: '1px dashed rgba(46,139,87,0.55)',
                            background: 'rgba(255,253,248,0.75)',
                            color: '#1e643d',
                            borderRadius: 999,
                            padding: '2px 8px',
                            fontSize: 11,
                            fontFamily: 'inherit',
                            cursor: 'pointer',
                          }}
                        >
                          + {sug}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                value={signerName}
                onChange={(e) => updateContract({ signerName: e.target.value })}
                maxLength={12}
                placeholder="立誓人昵称（选填）"
                style={{
                  width: 152,
                  padding: '10px 12px',
                  fontSize: 13.5,
                  fontFamily: 'inherit',
                  background: 'var(--paper)',
                  border: '2px solid var(--ink-border)',
                  borderRadius: 12,
                  color: 'var(--ink)',
                }}
              />
              <button
                type="button"
                className="btn btn-green"
                style={{ flex: 1, minWidth: 210 }}
                onClick={handleExport}
              >
                🖼️ 生成我的《有效资本启航契约》PNG
              </button>
            </div>

            {exportMsg && (
              <div style={{ marginTop: 10, textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: 'var(--green)' }}>
                {exportMsg}
              </div>
            )}

            {previewUrl && (
              <div style={{ marginTop: 12, textAlign: 'center' }}>
                <img
                  src={previewUrl}
                  alt="《我的有效资本启航契约》PNG 预览"
                  style={{
                    width: '100%',
                    maxWidth: 420,
                    height: 'auto',
                    borderRadius: 12,
                    border: '2px solid var(--ink-border)',
                    boxShadow: '3px 3px 0 var(--ink-border)',
                  }}
                />
              </div>
            )}
          </div>

          <div className="narrative-deck">
            <p className="subtitle-text" style={{ fontSize: 16 }}>
              <strong>“关于资本的思考，一旦开始就不应该停止。”</strong>
            </p>
            <div className="action-row">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  sound.playPop(0.95);
                  setStep('measure');
                }}
              >
                ← 返回修改金额
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  sound.playPop(1.0);
                  resetSession();
                  onRestart();
                }}
              >
                ↺ 重新开始玩一遍
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
