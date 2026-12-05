import { describe, expect, it } from 'vitest';
import {
  buildTenYearRace,
  calcRatioComparison,
  calcUnitPriceSlice,
  DEBT_THREE_STRIKES,
  evaluateThreeElements,
  LIFE_SENTENCE_STEPS,
  RACE_KEYFRAMES,
} from '../capitalModel.ts';

describe('Pure original-book capitalModel TDD suite', () => {
  it('Breakthrough 1: Ratio comparison reveals +50% beats +15% by 3.33x once principal is equalized', () => {
    const raw = calcRatioComparison(false);
    expect(raw.leftProfit).toBe(5_000);
    expect(raw.rightProfit).toBe(15_000);

    const equalized = calcRatioComparison(true);
    expect(equalized.leftProfit).toBe(50_000);
    expect(equalized.rightProfit).toBe(15_000);
    expect(equalized.leftMultipleOverRight).toBe(3.33);
  });

  it('Breakthrough 1: Unit-price illusion slider proves ¥2 x 2500 shares === ¥200 x 25 shares everywhere', () => {
    for (const pct of [-30, -15, 0, 10, 20, 30]) {
      const cheap = calcUnitPriceSlice(5_000, 2, pct);
      const pricey = calcUnitPriceSlice(5_000, 200, pct);
      expect(cheap.shares).toBe(2_500);
      expect(pricey.shares).toBe(25);
      expect(cheap.profit).toBe(pricey.profit);
      expect(cheap.finalValue).toBe(pricey.finalValue);
    }
  });

  it('Breakthrough 2: Life-sentence steps cover calm -> -35% storm -> +35% recovery', () => {
    expect(LIFE_SENTENCE_STEPS).toHaveLength(3);
    expect(LIFE_SENTENCE_STEPS[1].price).toBe(0.65);
    expect(LIFE_SENTENCE_STEPS[1].weather).toBe('storm');
    expect(LIFE_SENTENCE_STEPS[2].price).toBe(1.35);
  });

  it('Breakthrough 3: 10-year race proves idle long-term beats short deadline, debt gambler, and emotional chaser, with missed-gain trail', () => {
    expect(DEBT_THREE_STRIKES).toHaveLength(3);
    expect(RACE_KEYFRAMES).toEqual([0, 18, 56, 120]);

    const race = buildTenYearRace(100_000);
    expect(race).toHaveLength(121);

    const finalFrame = race[120];
    const spark = finalFrame.find((r) => r.id === 'spark')!;
    const muscle = finalFrame.find((r) => r.id === 'muscle')!;
    const fox = finalFrame.find((r) => r.id === 'fox')!;
    const turtle = finalFrame.find((r) => r.id === 'turtle')!;

    expect(spark.out).toBe(true);
    expect(spark.exitMonth).toBe(18);
    expect(spark.equity).toBe(68_000);
    expect(spark.missedGain).toBe(154_000);

    expect(muscle.out).toBe(true);
    expect(muscle.exitMonth).toBe(18);
    expect(muscle.equity).toBeLessThan(25_000);
    expect(muscle.missedGain).toBeGreaterThan(190_000);

    expect(fox.equity).toBeLessThan(100_000);
    expect(turtle.equity).toBe(222_000);
    expect(turtle.equity).toBeGreaterThan(fox.equity);
    expect(turtle.equity).toBeGreaterThan(spark.equity);
    expect(turtle.equity).toBeGreaterThan(muscle.equity);
  });

  it('Act 5 Sandbox: Three elements follow multiplicative rule (1B with 1m fails; borrowed money zeroes all 3; 5k + life + wise succeeds)', () => {
    // Classic original-book counterintuitive example: ¥1 Billion + 1 month + blind -> NOT capital!
    const billionShort = evaluateThreeElements('huge-1b', '1m', 'blind');
    expect(billionShort.isEffectiveCapital).toBe(false);
    expect(billionShort.litCount).toBe(1);

    // Borrowed money fails all 3 elements even if user selects life & wise!
    const borrowed = evaluateThreeElements('borrowed', 'life', 'wise');
    expect(borrowed.isEffectiveCapital).toBe(false);
    expect(borrowed.litCount).toBe(0);

    // ¥5,000+ starter idle money + life sentence + wisdom -> genuine effective capital!
    const starterCapital = evaluateThreeElements('starter-5k', 'life', 'wise');
    expect(starterCapital.isEffectiveCapital).toBe(true);
    expect(starterCapital.litCount).toBe(3);
  });
});
