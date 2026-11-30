import { expect, test } from '@playwright/test';
import { api, criterion, newCustomer, unique, useCase } from './helpers';

test.describe(useCase('UC1'), () => {
  async function register(page, name: string, email: string, password: string) {
    await page.goto('/register');
    await page.getByLabel('Jméno').fill(name);
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Heslo (min. 6 znaků)').fill(password);
    await page.getByRole('button', { name: 'Zaregistrovat se' }).click();
  }

  test(criterion('UC1-K1'), async ({ page }) => {
    const id = unique('r');
    await register(page, `Nový Zákazník ${id}`, `${id}@test.cz`, 'heslo123');
    await expect(page.locator('.user-box')).toContainText(`Nový Zákazník ${id}`);
    await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeVisible();
  });

  test(criterion('UC1-K2'), async ({ page }) => {
    const id = unique('r');
    await register(page, `Role ${id}`, `${id}@test.cz`, 'heslo123');
    const nav = page.locator('.topbar nav');
    await expect(nav.getByRole('link', { name: 'Moje rezervace' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Všechny rezervace' })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Vozový park' })).toHaveCount(0);
  });

  test(criterion('UC1-K3'), async ({ page }) => {
    const existing = await newCustomer();
    await register(page, 'Druhý pokus', existing.email, 'heslo123');
    await expect(page.locator('.message-error')).toContainText('již zaregistrován');
    await expect(page.locator('.user-box').getByRole('link', { name: 'Přihlásit' })).toBeVisible();
  });

  test(criterion('UC1-K4'), async ({ page }) => {
    const id = unique('r');
    await register(page, `Krátké heslo ${id}`, `${id}@test.cz`, '123');
    await expect(page.locator('.user-box').getByRole('link', { name: 'Přihlásit' })).toBeVisible();
    // the account really was not created
    const { status } = await api('/auth/login', { method: 'POST', body: { email: `${id}@test.cz`, password: '123' } });
    expect(status).toBe(401);
  });
});
