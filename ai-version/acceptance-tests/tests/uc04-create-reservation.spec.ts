import { expect, test } from '@playwright/test';
import {
  DEMO_CUSTOMER, criterion, fillDates, newCar, newCustomer, openAs, openReservationForm, priceRegex, useCase, weekday,
} from './helpers';

test.describe(useCase('UC4'), () => {
  const submit = (page) => page.getByRole('button', { name: 'Odeslat rezervaci' });

  test(criterion('UC4-K1'), async ({ page }) => {
    await page.goto('/');
    const card = page.locator('.car-card').first();
    const title = (await card.locator('h3').innerText()).replace(/\s*\(\d{4}\)\s*$/, '');
    await card.getByRole('button', { name: 'Rezervovat' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('Pro rezervaci se prosím přihlaste.')).toBeVisible();
    await page.getByLabel('E-mail').fill(DEMO_CUSTOMER.email);
    await page.getByLabel('Heslo').fill(DEMO_CUSTOMER.password);
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    await expect(page.getByRole('heading', { name: `Rezervace: ${title}` })).toBeVisible();
  });

  test(criterion('UC4-K2'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    await openAs(page, customer.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(2, 5, 10), weekday(2, 5, 12)); // Saturday
    await expect(page.getByText('jsou možné jen v pracovní dny')).toBeVisible();
    await expect(submit(page)).toBeDisabled();
  });

  test(criterion('UC4-K3'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    await openAs(page, customer.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(2, 1, 12), weekday(2, 0, 9)); // return a day before pickup
    await expect(page.getByText('Vrácení auta musí být později než jeho vyzvednutí')).toBeVisible();
    await expect(submit(page)).toBeDisabled();
  });

  test(criterion('UC4-K4'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar({ daily_price: 1000, hourly_price: 100 }), newCustomer()]);
    await openAs(page, customer.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(2, 0, 9), weekday(2, 1, 12)); // Mon 9:00 -> Tue 12:00 = 1 day + 3 hours
    await expect(page.getByText('Termín je dostupný')).toBeVisible();
    await expect(page.locator('.message-success')).toContainText(priceRegex(1300));
  });

  test(criterion('UC4-K5'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar({ daily_price: 1000, hourly_price: 100 }), newCustomer()]);
    await openAs(page, customer.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(2, 0, 9), weekday(2, 1, 12));
    await expect(submit(page)).toBeEnabled();
    await submit(page).click();
    await expect(page.getByText('Rezervace byla úspěšně vytvořena')).toBeVisible();
    await page.goto('/my-reservations');
    const item = page.locator('.reservation-item', { hasText: car.model });
    await expect(item).toContainText('Čeká na schválení');
    await expect(item).toContainText(priceRegex(1300));
    await expect(item).toContainText('Hotově');
  });

  test(criterion('UC4-K6'), async ({ page }) => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    await openAs(page, customer.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(2, 0, 9), weekday(2, 0, 15));
    await expect(page.getByText('Termín je dostupný')).toBeVisible();
    await page.getByLabel('Kartou').check();
    await page.getByPlaceholder('Číslo karty (16 číslic)').fill('4111111111111111');
    await page.getByPlaceholder('CVC').fill('123');
    await page.getByPlaceholder('MM/RR').fill('01/20');
    await expect(submit(page)).toBeDisabled();
    const nextYear = String((new Date().getFullYear() + 2) % 100).padStart(2, '0');
    await page.getByPlaceholder('MM/RR').fill(`12/${nextYear}`);
    await expect(submit(page)).toBeEnabled();
  });
});
