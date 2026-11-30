import { expect, test } from '@playwright/test';
import { criterion, newCar, newCustomer, openAs, priceRegex, reserve, useCase, weekday } from './helpers';

test.describe(useCase('UC6'), () => {
  test(criterion('UC6-K1'), async ({ page }) => {
    const [carA, carB, a, b] = await Promise.all([newCar(), newCar(), newCustomer(), newCustomer()]);
    await reserve(a.token, carA.id, weekday(5, 0, 9), weekday(5, 0, 12));
    await reserve(b.token, carB.id, weekday(5, 0, 9), weekday(5, 0, 12));
    await openAs(page, a.token, '/my-reservations');
    await expect(page.locator('.reservation-item', { hasText: carA.model })).toBeVisible();
    await expect(page.locator('.reservation-item', { hasText: carB.model })).toHaveCount(0);
    await expect(page.locator('.reservation-item')).toHaveCount(1);
  });

  test(criterion('UC6-K2'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar({ daily_price: 1000, hourly_price: 100 }), newCustomer()]);
    const start = weekday(5, 1, 9);
    await reserve(customer.token, car.id, start, weekday(5, 1, 12), 'CARD');
    await openAs(page, customer.token, '/my-reservations');
    const item = page.locator('.reservation-item', { hasText: car.model });
    await expect(item).toContainText(`${car.brand} ${car.model}`);
    await expect(item).toContainText(`${start.getDate()}. ${start.getMonth() + 1}. ${start.getFullYear()}`);
    await expect(item).toContainText(priceRegex(300)); // 3 hours x 100 Kč
    await expect(item).toContainText('Kartou');
    await expect(item).toContainText('Čeká na schválení');
  });

  test(criterion('UC6-K3'), async ({ page }) => {
    await page.goto('/my-reservations');
    await expect(page).toHaveURL(/\/login$/);
  });
});
