import { expect, test } from '@playwright/test';
import { ADMIN, DEMO_CUSTOMER, criterion, useCase } from './helpers';

test.describe(useCase('UC2'), () => {
  async function logIn(page, email: string, password: string) {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Heslo').fill(password);
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
  }

  test(criterion('UC2-K1'), async ({ page }) => {
    await logIn(page, DEMO_CUSTOMER.email, DEMO_CUSTOMER.password);
    await expect(page.locator('.user-box')).toContainText(DEMO_CUSTOMER.name);
  });

  test(criterion('UC2-K2'), async ({ page }) => {
    await logIn(page, DEMO_CUSTOMER.email, 'spatneheslo');
    await expect(page.locator('.message-error')).toContainText('Nesprávný e-mail nebo heslo');
    await expect(page.locator('.user-box').getByRole('link', { name: 'Přihlásit' })).toBeVisible();
  });

  test(criterion('UC2-K3'), async ({ page }) => {
    await logIn(page, ADMIN.email, ADMIN.password);
    const nav = page.locator('.topbar nav');
    await expect(nav.getByRole('link', { name: 'Všechny rezervace' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Vozový park' })).toBeVisible();
  });

  test(criterion('UC2-K4'), async ({ page }) => {
    await logIn(page, DEMO_CUSTOMER.email, DEMO_CUSTOMER.password);
    await expect(page.locator('.user-box')).toContainText(DEMO_CUSTOMER.name);
    await page.getByRole('button', { name: 'Odhlásit' }).click();
    await expect(page.locator('.user-box').getByRole('link', { name: 'Přihlásit' })).toBeVisible();
    await expect(page.locator('.topbar nav').getByRole('link', { name: 'Moje rezervace' })).toHaveCount(0);
  });
});
