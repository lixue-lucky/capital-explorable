import { describe, expect, it } from 'vitest';
import { getMustSuggestions, getWarmRecapLine } from '../intuitionQuiz.ts';

describe('Natural PlayMemory & action-list helpers TDD suite', () => {
  it('tailors warm recap note and priority never-do item when user panic-sold in storm', () => {
    const recap = getWarmRecapLine({
      picked15kInRatio: true,
      pickedCheap2Stock: true,
      panicSoldInStorm: true,
    });
    expect(recap.note).toContain('-35%');
    expect(recap.priorityNeverItem).toContain('生活费');
  });

  it('tailors recap when user picked cheap ¥2 stock or +15,000 absolute value', () => {
    const cheapRecap = getWarmRecapLine({
      picked15kInRatio: false,
      pickedCheap2Stock: true,
      panicSoldInStorm: false,
    });
    expect(cheapRecap.priorityNeverItem).toContain('单价便宜');

    const absRecap = getWarmRecapLine({
      picked15kInRatio: true,
      pickedCheap2Stock: false,
      panicSoldInStorm: false,
    });
    expect(absRecap.note).toContain('盈亏比例');
  });

  it('handles steady all-calm play and direct URL jump gracefully', () => {
    const steady = getWarmRecapLine({
      picked15kInRatio: false,
      pickedCheap2Stock: false,
      panicSoldInStorm: false,
    });
    expect(steady.note).toContain('直觉很稳');

    const jumped = getWarmRecapLine({
      picked15kInRatio: null,
      pickedCheap2Stock: null,
      panicSoldInStorm: false,
    });
    expect(jumped.note).toContain('三步突破');
  });

  it('switches action-card Must suggestions cleanly when seedAmount === 0', () => {
    const zero = getMustSuggestions(0);
    const funded = getMustSuggestions(5_000);
    expect(zero[0]).toContain('模拟盘');
    expect(zero).not.toEqual(funded);
  });
});
