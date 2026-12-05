import { expect, test } from '@playwright/test';

/**
 * ON-DEMAND E2E ACCEPTANCE SUITE
 * Do NOT run automatically in edit loops; execute via `npm run test:e2e` when explicitly requested.
 */
test.describe('capital-explorable v3.0 375x603 mobile & WeChat acceptance', () => {
  test('all 6 scenes render cleanly on 375px with zero horizontal overflow, zero console errors, and <=1 solid CTA per row', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    for (let scene = 0; scene < 6; scene++) {
      await page.goto(`/?scene=${scene}`);
      await expect(page.locator('.stage-canvas')).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow on scene ${scene}`).toBeLessThanOrEqual(1);

      const solidPerRow = await page.locator('.action-row').evaluateAll((rows) =>
        rows.map(
          (r) => r.querySelectorAll('.btn-primary, .btn-green, .btn-red, .btn-panic').length
        )
      );
      for (const count of solidPerRow) {
        expect(
          count,
          `Multiple solid primary buttons in .action-row on scene ${scene}`
        ).toBeLessThanOrEqual(1);
      }
    }

    expect(errors).toEqual([]);
  });

  test('plays through natural opening -> ratio breakthrough -> three-elements house build', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /开始玩/ }).click();

    // Act 1: pick right card (+15,000), reveal equalized comparison, test unit price
    await page.getByRole('button', { name: /赚了 ¥15,000/ }).click();
    await page.getByRole('button', { name: /给左边也换成 ¥100,000 本金试试/ }).click();
    await page.getByRole('button', { name: /便宜股 vs 贵价股/ }).click();
    await page.getByRole('button', { name: /看着很“便宜”/ }).click();
    await expect(page.getByText('完全一样！一分钱都不差')).toBeVisible();

    // Jump to Act 4 (scene index 4: Three-Elements Sandbox) and build the capital house
    await page.goto('/?scene=4');
    await page.getByRole('button', { name: '¥5,000+ 闲钱' }).click();
    await page.getByRole('button', { name: '判“无期徒刑”' }).click();
    await page.getByRole('button', { name: '懂规律 + 稳心态' }).click();
    await expect(page.getByText('✅ 有效资本已点亮！')).toBeVisible();
    await expect(page.getByRole('button', { name: /最后一幕：写下我的行动单/ })).toBeVisible();
  });

  test('renders 1840x2080 2x HiDPI PNG inline image under WeChat MicroMessenger UA', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 603 },
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50',
    });
    const page = await context.newPage();
    await page.goto('/?scene=5');

    await page.getByRole('button', { name: /下一步：写下我的资本契约/ }).click();
    await page.getByRole('button', { name: /生成我的《有效资本启航契约》PNG/ }).click();

    await expect(page.getByText(/长按下方图片保存到相册/)).toBeVisible();
    const img = page.getByAltText('《我的有效资本启航契约》PNG 预览');
    await expect(img).toBeVisible();

    const dims = await img.evaluate((el: HTMLImageElement) => ({
      w: el.naturalWidth,
      h: el.naturalHeight,
    }));
    expect(dims).toEqual({ w: 1840, h: 2080 });
    await context.close();
  });
});
