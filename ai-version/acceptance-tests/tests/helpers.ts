// Shared helpers: test titles from criteria.json, API shortcuts for setting up the "Given"
// part of a scenario, logged-in pages, and dates that always fall inside the opening hours.
import { expect, type Browser, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { API_URL, DB_FILE } from './env';

// --- acceptance criteria -------------------------------------------------------------------
type Criterion = { id: string; title: string; scenario: string[] };
type UseCase = { id: string; name: string; criteria: Criterion[] };
const criteriaFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'criteria.json');
export const USE_CASES: UseCase[] = JSON.parse(fs.readFileSync(criteriaFile, 'utf8')).useCases;

/** "UC1 – Registrace" */
export function useCase(id: string): string {
  const uc = USE_CASES.find((u) => u.id === id);
  if (!uc) throw new Error(`Unknown use case ${id}`);
  return `${uc.id} – ${uc.name}`;
}

/** Test title of one acceptance criterion: "UC1-K1 Nový zákazník se …". */
export function criterion(id: string): string {
  for (const uc of USE_CASES) {
    const c = uc.criteria.find((k) => k.id === id);
    if (c) return `${c.id} ${c.title}`;
  }
  throw new Error(`Unknown criterion ${id}`);
}

// --- accounts ------------------------------------------------------------------------------
export const ADMIN = { email: 'admin@carrental.cz', password: 'admin123', name: 'Admin Demo' };
export const DEMO_CUSTOMER = { email: 'customer@carrental.cz', password: 'customer123', name: 'Jan Novák' };

let counter = 0;
export function unique(prefix: string): string {
  counter += 1;
  return `${prefix}${Date.now().toString(36)}${counter}`;
}

// --- API -----------------------------------------------------------------------------------
export async function api(
  apiPath: string,
  options: { method?: string; token?: string; body?: unknown } = {},
): Promise<{ status: number; data: any }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const response = await fetch(`${API_URL}${apiPath}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : null };
}

export async function login(email: string, password: string): Promise<string> {
  const { status, data } = await api('/auth/login', { method: 'POST', body: { email, password } });
  expect(status, `login ${email}`).toBe(200);
  return data.access_token;
}

export type Customer = { name: string; email: string; password: string; token: string };

/** Registers a brand-new customer through the API. */
export async function newCustomer(label = 'Zákazník'): Promise<Customer> {
  const id = unique('c');
  const customer = { name: `${label} ${id}`, email: `${id}@test.cz`, password: 'heslo123' };
  const { status, data } = await api('/auth/register', { method: 'POST', body: customer });
  expect(status, 'register customer').toBe(201);
  return { ...customer, token: data.access_token };
}

export type Car = { id: number; brand: string; model: string; license_plate: string; daily_price: number; hourly_price: number };

/** A dedicated car for one test, so its reservations never collide with another test's. */
export async function newCar(overrides: Record<string, unknown> = {}): Promise<Car> {
  const admin = await login(ADMIN.email, ADMIN.password);
  const id = unique('');
  const branches = (await api('/branches/')).data;
  const body = {
    brand: 'Testauto', model: `M${id}`, year: 2024, license_plate: `T${id}`.slice(0, 20),
    daily_price: 1000, hourly_price: 100, category: 'Sedan', transmission: 'Manual', fuel_type: 'Petrol',
    seats: 5, description: '', image_url: '', branch_id: branches[0].id, ...overrides,
  };
  const { status, data } = await api('/cars/', { method: 'POST', token: admin, body });
  expect(status, 'create car').toBe(201);
  return data;
}

export async function reserve(token: string, carId: number, start: Date, end: Date, payment = 'CASH') {
  const { status, data } = await api('/reservations/', {
    method: 'POST', token, body: { car_id: carId, start_date: local(start), end_date: local(end), payment_method: payment },
  });
  expect(status, `reserve: ${JSON.stringify(data)}`).toBe(201);
  return data;
}

export async function confirm(reservationId: number) {
  const admin = await login(ADMIN.email, ADMIN.password);
  const { status, data } = await api(`/reservations/${reservationId}/confirm`, { method: 'POST', token: admin });
  expect(status, `confirm: ${JSON.stringify(data)}`).toBe(200);
  return data;
}

/** Test fixture for "the rental has already started": moves the reservation's pickup into the past. */
export function moveStartToPast(reservationId: number) {
  const past = new Date(Date.now() - 60 * 60 * 1000);
  const db = new DatabaseSync(DB_FILE);
  db.prepare('UPDATE reservation SET start_date = ? WHERE id = ?').run(`${local(past).replace('T', ' ')}:00`, reservationId);
  db.close();
}

/** Test fixture for bug #22 "the car was not returned": the whole rental period is in the past. */
export function movePeriodToPast(reservationId: number) {
  const toDb = (d: Date) => `${local(d).replace('T', ' ')}:00`;
  const start = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const end = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const db = new DatabaseSync(DB_FILE);
  db.prepare('UPDATE reservation SET start_date = ?, end_date = ? WHERE id = ?').run(toDb(start), toDb(end), reservationId);
  db.close();
}

// --- pages -----------------------------------------------------------------------------------
/** Opens the app already logged in with the given token (what the login form stores). */
export async function openAs(page: Page, token: string | null, url = '/') {
  if (token) await page.addInitScript((t) => window.localStorage.setItem('carrental.token', t), token);
  await page.goto(url);
}

/** A second, independent browser window - e.g. the admin next to a customer. */
export async function windowAs(browser: Browser, token: string, url = '/'): Promise<Page> {
  const context = await browser.newContext();
  const page = await context.newPage();
  await openAs(page, token, url);
  return page;
}

export function carCard(page: Page, car: Car) {
  return page.locator('.car-card', { hasText: car.model });
}

/** Opens the reservation form of the given car on the car list. */
export async function openReservationForm(page: Page, car: Car) {
  await carCard(page, car).getByRole('button', { name: 'Rezervovat' }).click();
  await expect(page.getByRole('heading', { name: `Rezervace: ${car.brand} ${car.model}` })).toBeVisible();
}

export async function fillDates(page: Page, start: Date, end: Date) {
  await page.getByLabel('Vyzvednutí').fill(local(start));
  await page.getByLabel('Vrácení').fill(local(end));
}

// --- dates -----------------------------------------------------------------------------------
/** Monday of a week safely in the future (weeksAhead >= 2) plus dayOffset days, at hour:minute. */
export function weekday(weeksAhead: number, dayOffset: number, hour: number, minute = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() + 7 * weeksAhead);
  date.setDate(date.getDate() + ((8 - date.getDay()) % 7)); // next Monday
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

/** "YYYY-MM-DDTHH:MM" - the value of a datetime-local input and what the API takes. */
export function local(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
}

/** How the app prints prices: "1 300 Kč" (any kind of space between the digit groups). */
export function priceRegex(value: number): RegExp {
  const groups = value.toLocaleString('en-US').split(',');
  return new RegExp(`${groups.join('\\s')}\\s*Kč`);
}
