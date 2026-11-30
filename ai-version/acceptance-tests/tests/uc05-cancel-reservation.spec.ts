import { expect, test } from '@playwright/test';
import {
  ADMIN, api, confirm, criterion, login, moveStartToPast, newCar, newCustomer, openAs, reserve, useCase, weekday,
} from './helpers';

test.describe(useCase('UC5'), () => {
  test.beforeEach(({ page }) => {
    page.on('dialog', (dialog) => dialog.accept()); // "Opravdu zrušit …?"
  });

  test(criterion('UC5-K1'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    await reserve(customer.token, car.id, weekday(4, 0, 9), weekday(4, 0, 12));
    await openAs(page, customer.token, '/my-reservations');
    const item = page.locator('.reservation-item', { hasText: car.model });
    await item.getByRole('button', { name: 'Zrušit' }).click();
    await expect(item).toContainText('Zrušena');
  });

  test(criterion('UC5-K2'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    const r = await reserve(customer.token, car.id, weekday(4, 1, 9), weekday(4, 1, 12));
    await confirm(r.id);
    await openAs(page, customer.token, '/my-reservations');
    const item = page.locator('.reservation-item', { hasText: car.model });
    await expect(item).toContainText('Potvrzena');
    await item.getByRole('button', { name: 'Zrušit' }).click();
    await expect(item).toContainText('Zrušena');
  });

  test(criterion('UC5-K3'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    const r = await reserve(customer.token, car.id, weekday(4, 2, 9), weekday(4, 2, 12));
    await confirm(r.id);
    moveStartToPast(r.id);
    await openAs(page, customer.token, '/my-reservations');
    const item = page.locator('.reservation-item', { hasText: car.model });
    await expect(item).toContainText('probíhá');
    await expect(item.getByRole('button', { name: 'Zrušit' })).toHaveCount(0);
    const { status } = await api(`/reservations/${r.id}/cancel`, { method: 'POST', token: customer.token });
    expect(status).toBe(409);
  });

  test(criterion('UC5-K4'), async () => {
    const [car, owner, other] = await Promise.all([newCar(), newCustomer(), newCustomer()]);
    const r = await reserve(owner.token, car.id, weekday(4, 3, 9), weekday(4, 3, 12));
    const { status } = await api(`/reservations/${r.id}/cancel`, { method: 'POST', token: other.token });
    expect(status).toBe(403);
    const mine = (await api('/reservations/me', { token: owner.token })).data;
    expect(mine.find((x) => x.id === r.id).status).toBe('DRAFT');
  });

  test(criterion('UC5-K5'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    await reserve(customer.token, car.id, weekday(4, 4, 9), weekday(4, 4, 12));
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/reservations');
    const row = page.locator('tr', { hasText: car.model });
    await row.getByRole('button', { name: 'Zrušit' }).click();
    await expect(row).toContainText('Zrušena');
  });
});
