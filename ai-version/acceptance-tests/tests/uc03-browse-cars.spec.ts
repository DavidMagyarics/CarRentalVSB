import { expect, test } from '@playwright/test';
import { criterion, useCase } from './helpers';

test.describe(useCase('UC3'), () => {
  const cards = (page) => page.locator('.car-card');
  const dailyPrices = async (page) =>
    (await cards(page).locator('.price-main').allInnerTexts()).map((t) => Number(t.replace(/\D/g, '')));

  test(criterion('UC3-K1'), async ({ page }) => {
    await page.goto('/');
    await expect(cards(page).first()).toBeVisible();
    expect(await cards(page).count()).toBeGreaterThanOrEqual(6);
    // the six demo cars
    for (let i = 0; i < 6; i++) {
      const card = cards(page).nth(i);
      const photo = card.locator('img.car-image');
      await expect(photo).toBeVisible();
      expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth), 'photo loaded').toBeGreaterThan(0);
      await expect(card.locator('.car-body .muted.small')).not.toBeEmpty(); // branch
      await expect(card.locator('.price-main')).toContainText('Kč');
      await expect(card.locator('.price-sub')).toContainText('/ hod');
    }
  });

  test(criterion('UC3-K2'), async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Kategorie').selectOption('SUV');
    await expect
      .poll(async () => {
        const all = await cards(page).locator('.specs').allInnerTexts();
        return all.length > 0 && all.every((t) => t.includes('SUV'));
      })
      .toBe(true);
  });

  test(criterion('UC3-K3'), async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Cena/den od').fill('1000');
    await page.getByLabel('Cena/den do').fill('1500');
    await expect
      .poll(async () => {
        const prices = await dailyPrices(page);
        return prices.length > 0 && prices.every((p) => p >= 1000 && p <= 1500);
      })
      .toBe(true);
  });

  test(criterion('UC3-K4'), async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Pobočka').selectOption({ label: 'Praha – Letiště' });
    await expect
      .poll(async () => {
        const branches = await cards(page).locator('.car-body .muted.small').allInnerTexts();
        return branches.length > 0 && branches.every((b) => b.trim() === 'Praha – Letiště');
      })
      .toBe(true);
  });

  test(criterion('UC3-K5'), async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Cena/den od').fill('99999');
    await expect(page.getByText('Žádná auta neodpovídají zvoleným filtrům.')).toBeVisible();
    await expect(cards(page)).toHaveCount(0);
  });
});
