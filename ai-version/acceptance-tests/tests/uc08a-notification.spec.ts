import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import { BACKEND_LOG } from './env';
import { confirm, criterion, newCar, newCustomer, reserve, useCase, weekday } from './helpers';

test.describe(useCase('UC8a'), () => {
  test(criterion('UC8a-K1'), async () => {
    const [car, customer] = await Promise.all([newCar(), newCustomer()]);
    const r = await reserve(customer.token, car.id, weekday(7, 0, 9), weekday(7, 0, 12));
    await confirm(r.id);
    // SMTP is not configured in the tests, so the notification service writes it to the log
    await expect
      .poll(() => fs.readFileSync(BACKEND_LOG, 'utf8').split('\n').some((line) => line.includes('Notification') && line.includes(customer.email)))
      .toBe(true);
  });
});
