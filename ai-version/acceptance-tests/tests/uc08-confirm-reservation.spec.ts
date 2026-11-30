import { expect, test } from '@playwright/test';
import {
  ADMIN, api, confirm, criterion, login, newCar, newCustomer, openAs, reserve, useCase, weekday, windowAs,
} from './helpers';

test.describe(useCase('UC8'), () => {
  test(criterion('UC8-K1'), async ({ page, browser }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    await reserve(customer.token, car.id, weekday(6, 0, 9), weekday(6, 0, 12));
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/reservations');
    const row = page.locator('tr', { hasText: car.model });
    await row.getByRole('button', { name: 'Potvrdit' }).click();
    await expect(row).toContainText('Potvrzena');
    // the customer sees it confirmed in his own window
    const customerPage = await windowAs(browser, customer.token, '/my-reservations');
    await expect(customerPage.locator('.reservation-item', { hasText: car.model })).toContainText('Potvrzena');
    await customerPage.context().close();
  });

  test(criterion('UC8-K2'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    const r = await reserve(customer.token, car.id, weekday(6, 1, 9), weekday(6, 1, 12));
    await openAs(page, customer.token, '/my-reservations');
    const item = page.locator('.reservation-item', { hasText: car.model });
    await expect(item).toBeVisible();
    await expect(item.getByRole('button', { name: 'Potvrdit' })).toHaveCount(0);
    const { status } = await api(`/reservations/${r.id}/confirm`, { method: 'POST', token: customer.token });
    expect(status).toBe(403);
  });

  test(criterion('UC8-K3'), { annotation: { type: 'bug', description: '#21' } }, async ({ page }) => {
    // Known bug #21: the server refuses (409) but the message disappears at once. Remove
    // test.fail() once it is fixed - the test then reports that it unexpectedly passed.
    test.fail();
    const [car, first, second] = await Promise.all([newCar(), newCustomer(), newCustomer()]);
    await reserve(first.token, car.id, weekday(6, 2, 9), weekday(6, 2, 12));
    await reserve(second.token, car.id, weekday(6, 2, 10), weekday(6, 2, 11));
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/reservations');
    const firstRow = page.locator('tr', { hasText: first.email });
    const secondRow = page.locator('tr', { hasText: second.email });
    await firstRow.getByRole('button', { name: 'Potvrdit' }).click();
    await expect(firstRow).toContainText('Potvrzena');
    await secondRow.getByRole('button', { name: 'Potvrdit' }).click();
    await expect(page.locator('.message-error')).toContainText('už jinou rezervací potvrzeno');
    await expect(secondRow).toContainText('Čeká na schválení');
  });

  test(criterion('UC8-K4'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    const r = await reserve(customer.token, car.id, weekday(6, 3, 9), weekday(6, 3, 12));
    await confirm(r.id);
    const admin = await login(ADMIN.email, ADMIN.password);
    await openAs(page, admin, '/admin/reservations');
    const row = page.locator('tr', { hasText: car.model });
    await expect(row).toContainText('Potvrzena');
    await expect(row.getByRole('button', { name: 'Potvrdit' })).toHaveCount(0);
    const { status } = await api(`/reservations/${r.id}/confirm`, { method: 'POST', token: admin });
    expect(status).toBe(409);
  });
});
