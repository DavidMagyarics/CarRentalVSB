import { expect, test } from '@playwright/test';
import { criterion, newCustomer, openAs, useCase } from './helpers';

test.describe(useCase('UC7'), () => {
  test(criterion('UC7-K1'), async ({ page }) => {
    const customer = await newCustomer();
    await openAs(page, customer.token);
    for (const url of ['/', '/my-reservations', '/login']) {
      await page.goto(url);
      await expect(page.locator('.support-button'), `support on ${url}`).toHaveText('Podpora');
    }
  });

  test(criterion('UC7-K2'), async ({ page }) => {
    await page.goto('/');
    await page.locator('.support-button').click();
    const panel = page.getByRole('dialog', { name: 'Kontakt na podporu' });
    await expect(panel).toBeVisible();
    await expect(panel.locator('a[href^="tel:"]')).toBeVisible();
    await expect(panel.locator('a[href^="mailto:"]')).toBeVisible();
    await page.locator('.support-button').click(); // "Zavřít"
    await expect(panel).toHaveCount(0);
  });
});
