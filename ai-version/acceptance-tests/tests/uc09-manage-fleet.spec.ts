import { expect, test } from '@playwright/test';
import {
  ADMIN, api, carCard, criterion, login, newCar, newCustomer, openAs, priceRegex, reserve, unique, useCase, weekday,
} from './helpers';

test.describe(useCase('UC9'), () => {
  test.beforeEach(({ page }) => {
    page.on('dialog', (dialog) => dialog.accept()); // "Smazat … včetně všech jeho rezervací?"
  });

  test(criterion('UC9-K1'), async ({ page }) => {
    const model = unique('Nove');
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/fleet');
    await page.getByRole('button', { name: 'Přidat auto' }).click();
    await page.getByLabel('Značka').fill('Skoda');
    await page.getByLabel('Model').fill(model);
    await page.getByLabel('SPZ').fill(unique('N').slice(0, 20));
    await page.getByLabel('Cena za den (Kč)').fill('1500');
    await page.getByLabel('Cena za hodinu (Kč)').fill('150');
    await page.getByRole('button', { name: 'Uložit' }).click();
    await expect(page.getByText('Auto bylo přidáno.')).toBeVisible();
    await expect(page.locator('tr', { hasText: model })).toBeVisible();
    await page.goto('/');
    await expect(page.locator('.car-card', { hasText: model })).toBeVisible();
  });

  test(criterion('UC9-K2'), async ({ page }) => {
    const car = await newCar({ daily_price: 1000, hourly_price: 100 });
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/fleet');
    await page.locator('tr', { hasText: car.model }).getByRole('button', { name: 'Upravit' }).click();
    await page.getByLabel('Cena za den (Kč)').fill('2222');
    await page.getByRole('button', { name: 'Uložit' }).click();
    await expect(page.getByText('Auto bylo upraveno.')).toBeVisible();
    await page.goto('/');
    await expect(carCard(page, car).locator('.price-main')).toHaveText(priceRegex(2222));
  });

  test(criterion('UC9-K3'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    const r = await reserve(customer.token, car.id, weekday(8, 0, 9), weekday(8, 0, 12));
    await openAs(page, await login(ADMIN.email, ADMIN.password), '/admin/fleet');
    await page.locator('tr', { hasText: car.model }).getByRole('button', { name: 'Smazat' }).click();
    await expect(page.getByText('Auto bylo smazáno')).toBeVisible();
    await page.goto('/');
    await expect(page.locator('.car-card').first()).toBeVisible();
    await expect(carCard(page, car)).toHaveCount(0);
    const mine = (await api('/reservations/me', { token: customer.token })).data;
    expect(mine.some((x) => x.id === r.id)).toBe(false);
  });

  test(criterion('UC9-K4'), async () => {
    const admin = await login(ADMIN.email, ADMIN.password);
    const plate = unique('X').slice(0, 20);
    const { status } = await api('/cars/', {
      method: 'POST', token: admin,
      body: { brand: 'X', model: 'Bez pobočky', year: 2024, license_plate: plate, daily_price: 1000, hourly_price: 100,
        category: 'Sedan', transmission: 'Manual', fuel_type: 'Petrol', seats: 5, description: '', image_url: '', branch_id: 99999 },
    });
    expect(status).toBe(404);
    const cars = (await api('/cars/')).data;
    expect(cars.some((c) => c.license_plate === plate)).toBe(false);
  });

  test(criterion('UC9-K5'), async ({ page }) => {
    const customer = await newCustomer();
    await openAs(page, customer.token);
    await expect(page.locator('.user-box')).toContainText(customer.name);
    await expect(page.locator('.topbar nav').getByRole('link', { name: 'Vozový park' })).toHaveCount(0);
    await page.goto('/admin/fleet');
    await expect(page).toHaveURL(/\/$/);
    const branches = (await api('/branches/')).data;
    const { status } = await api('/cars/', {
      method: 'POST', token: customer.token,
      body: { brand: 'X', model: 'Od zákazníka', year: 2024, license_plate: unique('Z').slice(0, 20), daily_price: 1000,
        hourly_price: 100, category: 'Sedan', transmission: 'Manual', fuel_type: 'Petrol', seats: 5, description: '',
        image_url: '', branch_id: branches[0].id },
    });
    expect(status).toBe(403);
  });
});
