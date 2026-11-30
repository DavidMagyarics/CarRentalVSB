import { expect, test } from '@playwright/test';
import {
  ADMIN, confirm, criterion, fillDates, login, movePeriodToPast, newCar, newCustomer, openAs, openReservationForm,
  reserve, useCase, weekday, windowAs,
} from './helpers';

test.describe(useCase('UC4a'), () => {
  test(criterion('UC4a-K1'), async ({ page }) => {
    const [car, first, second] = await Promise.all([newCar(), newCustomer(), newCustomer()]);
    const taken = await reserve(first.token, car.id, weekday(3, 0, 9), weekday(3, 0, 17));
    await confirm(taken.id);
    await openAs(page, second.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(3, 0, 10), weekday(3, 0, 12));
    await expect(page.getByText('Auto je v tomto termínu již obsazeno')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Odeslat rezervaci' })).toBeDisabled();
  });

  test(criterion('UC4a-K2'), async ({ page }) => {
    const [car, first, second] = await Promise.all([newCar(), newCustomer(), newCustomer()]);
    await reserve(first.token, car.id, weekday(3, 0, 9), weekday(3, 0, 17)); // DRAFT only
    await openAs(page, second.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(3, 0, 9), weekday(3, 0, 17));
    await expect(page.getByText('Termín je dostupný')).toBeVisible();
  });

  test(criterion('UC4a-K3'), async ({ page }) => {
    const [car, first, second] = await Promise.all([newCar(), newCustomer(), newCustomer()]);
    const taken = await reserve(first.token, car.id, weekday(3, 0, 9), weekday(3, 0, 12));
    await confirm(taken.id);
    await openAs(page, second.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(3, 0, 12), weekday(3, 0, 15));
    await expect(page.getByText('Termín je dostupný')).toBeVisible();
  });

  // Bug #22: an overdue rental (period over, car not returned) keeps blocking the car.
  test(criterion('UC4a-K4'), async ({ page }) => {
    const [car, first, second] = await Promise.all([newCar(), newCustomer(), newCustomer()]);
    const overdue = await reserve(first.token, car.id, weekday(3, 1, 9), weekday(3, 1, 12));
    await confirm(overdue.id);
    movePeriodToPast(overdue.id);
    await openAs(page, second.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(4, 0, 9), weekday(4, 0, 12));
    await expect(page.getByText('Auto je v tomto termínu již obsazeno')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Odeslat rezervaci' })).toBeDisabled();
  });

  test(criterion('UC4a-K5'), async ({ page, browser }) => {
    const [car, first, second] = await Promise.all([newCar(), newCustomer(), newCustomer()]);
    const overdue = await reserve(first.token, car.id, weekday(3, 2, 9), weekday(3, 2, 12));
    await confirm(overdue.id);
    movePeriodToPast(overdue.id);
    const admin = await windowAs(browser, await login(ADMIN.email, ADMIN.password), '/admin/reservations');
    const row = admin.locator('tr', { hasText: first.email });
    await row.getByRole('button', { name: 'Auto vráceno' }).click();
    await expect(row).toContainText('Auto vráceno');
    await admin.context().close();
    await openAs(page, second.token);
    await openReservationForm(page, car);
    await fillDates(page, weekday(4, 0, 9), weekday(4, 0, 12));
    await expect(page.getByText('Termín je dostupný')).toBeVisible();
  });
});
