import { expect, test } from '@playwright/test';
import {
  ADMIN, api, confirm, criterion, login, movePeriodToPast, newCar, newCustomer, openAs, reserve, useCase, weekday,
} from './helpers';

test.describe(useCase('UC10'), () => {
  test(criterion('UC10-K1'), async ({ page }) => {
    const [carA, carB, a, b] = await Promise.all([newCar(), newCar(), newCustomer('Anna'), newCustomer('Bedřich')]);
    await reserve(a.token, carA.id, weekday(9, 0, 9), weekday(9, 0, 12));
    await reserve(b.token, carB.id, weekday(9, 0, 9), weekday(9, 0, 12));
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/reservations');
    for (const [car, customer] of [[carA, a], [carB, b]] as const) {
      const row = page.locator('tr', { hasText: car.model });
      await expect(row).toContainText(customer.name);
      await expect(row).toContainText(customer.email);
    }
  });

  test(criterion('UC10-K2'), async ({ page }) => {
    const customer = await newCustomer();
    await openAs(page, customer.token);
    await expect(page.locator('.user-box')).toContainText(customer.name);
    await expect(page.locator('.topbar nav').getByRole('link', { name: 'Všechny rezervace' })).toHaveCount(0);
    await page.goto('/admin/reservations');
    await expect(page).toHaveURL(/\/$/);
    const { status } = await api('/reservations/', { token: customer.token });
    expect(status).toBe(403);
  });

  test(criterion('UC10-K3'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    const r = await reserve(customer.token, car.id, weekday(9, 1, 9), weekday(9, 1, 12));
    await confirm(r.id);
    movePeriodToPast(r.id);
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/reservations');
    const row = page.locator('tr', { hasText: car.model });
    await expect(row.locator('.badge')).toHaveText('Potvrzena · po termínu');
    await expect(row).toHaveClass(/row-overdue/);
    await expect(row.getByRole('button', { name: 'Auto vráceno' })).toBeVisible();
  });
});
