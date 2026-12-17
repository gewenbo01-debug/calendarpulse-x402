/**
 * CalendarPulse Core Engine:
 * Zero-API-key Nager.Date 110+ country holidays, holiday-aware T+1/T+2 business-day solver,
 * and DST-safe global exchange market session tracker.
 */

import crypto from "node:crypto";
import {
  CALENDAR_USER_AGENT,
  CURATED_COUNTRIES,
  DEFAULT_COUNTRY,
  EXCHANGES,
  NAGER_COUNTRIES_URL,
  NAGER_PUBLIC_HOLIDAYS_URL,
} from "./config.js";

const HOLIDAY_CACHE = new Map();
const HOLIDAY_TTL_MS = 24 * 60 * 60 * 1000;

// Deterministic fallback bank holidays for key settlement hubs (2025-2027) if upstream is offline.
const FALLBACK_BANK_HOLIDAYS = {
  US: {
    2026: [
      { date: "2026-01-01", name: "New Year's Day", localName: "New Year's Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-01-19", name: "Martin Luther King, Jr. Day", localName: "Martin Luther King, Jr. Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-02-16", name: "Presidents Day", localName: "Washington's Birthday", global: true, types: ["Public", "Bank"] },
      { date: "2026-05-25", name: "Memorial Day", localName: "Memorial Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-06-19", name: "Juneteenth National Independence Day", localName: "Juneteenth", global: true, types: ["Public", "Bank"] },
      { date: "2026-07-03", name: "Independence Day (Observed)", localName: "Independence Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-09-07", name: "Labor Day", localName: "Labor Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-10-12", name: "Columbus Day", localName: "Columbus Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-11-11", name: "Veterans Day", localName: "Veterans Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-11-26", name: "Thanksgiving Day", localName: "Thanksgiving Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-12-25", name: "Christmas Day", localName: "Christmas Day", global: true, types: ["Public", "Bank"] },
    ],
    2027: [
      { date: "2027-01-01", name: "New Year's Day", localName: "New Year's Day", global: true, types: ["Public", "Bank"] },
      { date: "2027-01-18", name: "Martin Luther King, Jr. Day", localName: "Martin Luther King, Jr. Day", global: true, types: ["Public", "Bank"] },
      { date: "2027-02-15", name: "Presidents Day", localName: "Washington's Birthday", global: true, types: ["Public", "Bank"] },
      { date: "2027-05-31", name: "Memorial Day", localName: "Memorial Day", global: true, types: ["Public", "Bank"] },
      { date: "2027-06-18", name: "Juneteenth (Observed)", localName: "Juneteenth", global: true, types: ["Public", "Bank"] },
      { date: "2027-07-05", name: "Independence Day (Observed)", localName: "Independence Day", global: true, types: ["Public", "Bank"] },
      { date: "2027-09-06", name: "Labor Day", localName: "Labor Day", global: true, types: ["Public", "Bank"] },
      { date: "2027-11-25", name: "Thanksgiving Day", localName: "Thanksgiving Day", global: true, types: ["Public", "Bank"] },
      { date: "2027-12-24", name: "Christmas Day (Observed)", localName: "Christmas Day", global: true, types: ["Public", "Bank"] },
    ],
  },
  GB: {
    2026: [
      { date: "2026-01-01", name: "New Year's Day", localName: "New Year's Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-04-03", name: "Good Friday", localName: "Good Friday", global: true, types: ["Public", "Bank"] },
      { date: "2026-04-06", name: "Easter Monday", localName: "Easter Monday", global: true, types: ["Public", "Bank"] },
      { date: "2026-05-04", name: "Early May Bank Holiday", localName: "Early May Bank Holiday", global: true, types: ["Public", "Bank"] },
      { date: "2026-05-25", name: "Spring Bank Holiday", localName: "Spring Bank Holiday", global: true, types: ["Public", "Bank"] },
      { date: "2026-08-31", name: "Summer Bank Holiday", localName: "Summer Bank Holiday", global: true, types: ["Public", "Bank"] },
      { date: "2026-12-25", name: "Christmas Day", localName: "Christmas Day", global: true, types: ["Public", "Bank"] },
      { date: "2026-12-28", name: "Boxing Day (Observed)", localName: "Boxing Day", global: true, types: ["Public", "Bank"] },
    ],
  },
};

function makeAuditReceipt(kind, input, outputSummary) {
  const ts = new Date().toISOString();
  const payload = JSON.stringify({ kind, input, outputSummary, ts });
  const digest = crypto.createHash("sha256").update(payload).digest("hex");
  return {
    algorithm: "sha256",
    timestampUtc: ts,
    digest,
  };
}

export function normalizeCountryCode(raw) {
  const cc = String(raw || DEFAULT_COUNTRY).trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return null;
  return cc;
}

export function parseIsoDate(raw) {
  if (raw === undefined || raw === null || raw === "") {
    return new Date().toISOString().slice(0, 10);
  }
  const s = String(raw).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return null;
  return s;
}

export function addCalendarDays(isoDate, deltaDays) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export function getUtcDayOfWeek(isoDate) {
  // 0 = Sunday, 6 = Saturday
  return new Date(`${isoDate}T00:00:00Z`).getUTCDay();
}

export function isWeekendIso(isoDate) {
  const dow = getUtcDayOfWeek(isoDate);
  return dow === 0 || dow === 6;
}

export function validateHolidaysParams(params = {}) {
  const cc = normalizeCountryCode(params.country);
  if (!cc) return { ok: false, error: "country must be a 2-letter ISO-3166-1 alpha-2 code (e.g. US, GB, DE, JP)" };
  const year = params.year !== undefined ? Number(params.year) : new Date().getUTCFullYear();
  if (!Number.isInteger(year) || year < 2000 || year > 2050) {
    return { ok: false, error: "year must be an integer between 2000 and 2050" };
  }
  const bankOnly = params.bankOnly === undefined ? true : Boolean(params.bankOnly === "false" ? false : params.bankOnly);
  return { ok: true, country: cc, year, bankOnly };
}

export function validateBusinessDaysParams(params = {}) {
  const cc = normalizeCountryCode(params.country);
  if (!cc) return { ok: false, error: "country must be a 2-letter ISO-3166-1 alpha-2 code (e.g. US, GB, DE, JP)" };
  const date = parseIsoDate(params.date);
  if (!date) return { ok: false, error: "date must be a valid YYYY-MM-DD date" };
  let endDate = null;
  if (params.endDate !== undefined && params.endDate !== "") {
    endDate = parseIsoDate(params.endDate);
    if (!endDate) return { ok: false, error: "endDate must be a valid YYYY-MM-DD date" };
  }
  const addDays = params.addDays !== undefined ? Number(params.addDays) : 1;
  if (!Number.isInteger(addDays) || addDays < -365 || addDays > 365) {
    return { ok: false, error: "addDays must be an integer between -365 and 365" };
  }
  const bankOnly = params.bankOnly === undefined ? true : Boolean(params.bankOnly === "false" ? false : params.bankOnly);
  return { ok: true, country: cc, date, endDate, addDays, bankOnly };
}

export function validateMarketHoursParams(params = {}) {
  const rawEx = String(params.exchange || "ALL").trim().toUpperCase();
  if (rawEx !== "ALL" && !EXCHANGES[rawEx]) {
    return { ok: false, error: `Unsupported exchange '${rawEx}'. Allowed: ALL, ${Object.keys(EXCHANGES).join(", ")}` };
  }
  let atDate = new Date();
  if (params.at !== undefined && params.at !== "") {
    atDate = new Date(String(params.at));
    if (Number.isNaN(atDate.getTime())) {
      return { ok: false, error: "at must be a valid ISO-8601 timestamp" };
    }
  }
  return { ok: true, exchange: rawEx, atDate };
}

export function filterBankHolidays(rawHolidays = [], bankOnly = true) {
  if (!bankOnly) return rawHolidays;
  return rawHolidays.filter((h) => {
    const types = Array.isArray(h.types) ? h.types : [];
    const isBankOrPublic = types.includes("Bank") || types.includes("Public");
    return Boolean(h.global) && (types.length === 0 || isBankOrPublic);
  });
}

export async function fetchCountryHolidays(country, year, fetchFn = fetch) {
  const key = `${country}:${year}`;
  const now = Date.now();
  const cached = HOLIDAY_CACHE.get(key);
  if (cached && now - cached.ts < HOLIDAY_TTL_MS) {
    return { holidays: cached.holidays, source: cached.source, cached: true };
  }

  const url = `${NAGER_PUBLIC_HOLIDAYS_URL}/${year}/${country}`;
  try {
    const res = await fetchFn(url, {
      headers: { "User-Agent": CALENDAR_USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(6000),
    });
    if (res.status === 204) {
      HOLIDAY_CACHE.set(key, { ts: now, holidays: [], source: "nager.date" });
      return { holidays: [], source: "nager.date", cached: false };
    }
    if (!res.ok) {
      throw new Error(`Nager.Date HTTP ${res.status} for ${country}/${year}`);
    }
    const raw = await res.json();
    const normalized = (Array.isArray(raw) ? raw : []).map((h) => ({
      date: h.date,
      name: h.name,
      localName: h.localName || h.name,
      countryCode: h.countryCode || country,
      global: Boolean(h.global),
      fixed: Boolean(h.fixed),
      types: Array.isArray(h.types) ? h.types : ["Public"],
    }));
    HOLIDAY_CACHE.set(key, { ts: now, holidays: normalized, source: "nager.date" });
    return { holidays: normalized, source: "nager.date", cached: false };
  } catch (err) {
    const fb = FALLBACK_BANK_HOLIDAYS[country]?.[year];
    if (fb) {
      return { holidays: fb, source: "curated-fallback", cached: false, upstreamNote: err.message };
    }
    throw err;
  }
}

export async function fetchSupportedCountries(fetchFn = fetch) {
  const key = "COUNTRIES_LIST";
  const now = Date.now();
  const cached = HOLIDAY_CACHE.get(key);
  if (cached && now - cached.ts < HOLIDAY_TTL_MS) {
    return { countries: cached.holidays, source: cached.source };
  }
  try {
    const res = await fetchFn(NAGER_COUNTRIES_URL, {
      headers: { "User-Agent": CALENDAR_USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        HOLIDAY_CACHE.set(key, { ts: now, holidays: list, source: "nager.date" });
        return { countries: list, source: "nager.date" };
      }
    }
  } catch {
    // fallback to curated countries
  }
  const fallback = Object.entries(CURATED_COUNTRIES).map(([countryCode, meta]) => ({
    countryCode,
    name: meta.name,
  }));
  return { countries: fallback, source: "curated-fallback" };
}

export function buildHolidayMap(holidays = [], bankOnly = true) {
  const map = new Map();
  for (const h of filterBankHolidays(holidays, bankOnly)) {
    if (!map.has(h.date)) map.set(h.date, h);
  }
  return map;
}

export function checkBusinessDayFromMap(isoDate, holidayMap) {
  if (isWeekendIso(isoDate)) {
    const dow = getUtcDayOfWeek(isoDate);
    return {
      date: isoDate,
      isBusinessDay: false,
      reason: "WEEKEND",
      weekday: dow === 0 ? "Sunday" : "Saturday",
      holiday: null,
    };
  }
  const holiday = holidayMap.get(isoDate) || null;
  if (holiday) {
    return {
      date: isoDate,
      isBusinessDay: false,
      reason: "PUBLIC_HOLIDAY",
      weekday: new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }),
      holiday: { name: holiday.name, localName: holiday.localName, types: holiday.types },
    };
  }
  return {
    date: isoDate,
    isBusinessDay: true,
    reason: "BUSINESS_DAY",
    weekday: new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }),
    holiday: null,
  };
}

export function shiftBusinessDays(startIso, deltaDays, holidayMap) {
  if (deltaDays === 0) {
    return { targetDate: startIso, skippedWeekends: 0, skippedHolidays: [] };
  }
  const step = deltaDays > 0 ? 1 : -1;
  let remaining = Math.abs(deltaDays);
  let cursor = startIso;
  let skippedWeekends = 0;
  const skippedHolidays = [];

  while (remaining > 0) {
    cursor = addCalendarDays(cursor, step);
    const chk = checkBusinessDayFromMap(cursor, holidayMap);
    if (chk.isBusinessDay) {
      remaining -= 1;
    } else if (chk.reason === "WEEKEND") {
      skippedWeekends += 1;
    } else if (chk.reason === "PUBLIC_HOLIDAY") {
      skippedHolidays.push({ date: cursor, name: chk.holiday.name });
    }
  }
  return { targetDate: cursor, skippedWeekends, skippedHolidays };
}

export function countBusinessDaysBetween(startIso, endIso, holidayMap) {
  if (startIso === endIso) return 0;
  const forward = endIso > startIso;
  const step = forward ? 1 : -1;
  let cursor = startIso;
  let count = 0;
  let guard = 0;
  while (cursor !== endIso && guard < 3660) {
    cursor = addCalendarDays(cursor, step);
    const chk = checkBusinessDayFromMap(cursor, holidayMap);
    if (chk.isBusinessDay) count += step;
    guard += 1;
  }
  return count;
}

export async function runHolidaysLookup(params = {}, fetchFn = fetch) {
  const chk = validateHolidaysParams(params);
  if (!chk.ok) throw new Error(chk.error);

  const { holidays: raw, source, cached } = await fetchCountryHolidays(chk.country, chk.year, fetchFn);
  const effective = filterBankHolidays(raw, chk.bankOnly);
  const todayIso = new Date().toISOString().slice(0, 10);
  const todayMatch = effective.find((h) => h.date === todayIso) || null;
  const nextHoliday = effective.find((h) => h.date >= todayIso) || null;
  const daysUntilNext = nextHoliday
    ? Math.round((new Date(`${nextHoliday.date}T00:00:00Z`) - new Date(`${todayIso}T00:00:00Z`)) / 86400_000)
    : null;

  const meta = CURATED_COUNTRIES[chk.country] || null;
  const out = {
    ok: true,
    mode: "holidays",
    cached,
    provider: `Nager.Date Public Holidays v3 (${source})`,
    country: chk.country,
    countryName: meta?.name || chk.country,
    year: chk.year,
    bankOnly: chk.bankOnly,
    todayUtc: todayIso,
    isHolidayToday: Boolean(todayMatch),
    todayHoliday: todayMatch,
    nextHoliday: nextHoliday ? { ...nextHoliday, daysAway: daysUntilNext } : null,
    totalUpstreamHolidays: raw.length,
    effectiveHolidaysCount: effective.length,
    holidays: effective,
  };
  return {
    ...out,
    auditReceipt: makeAuditReceipt("holidays", { country: chk.country, year: chk.year }, { count: effective.length }),
  };
}

export async function runBusinessDaysCalc(params = {}, fetchFn = fetch) {
  const chk = validateBusinessDaysParams(params);
  if (!chk.ok) throw new Error(chk.error);

  const baseYear = Number(chk.date.slice(0, 4));
  const years = new Set([baseYear - 1, baseYear, baseYear + 1]);
  if (chk.endDate) {
    const endY = Number(chk.endDate.slice(0, 4));
    for (let y = Math.min(baseYear, endY); y <= Math.max(baseYear, endY); y++) {
      years.add(y);
    }
  }

  const results = await Promise.all(
    Array.from(years).map((y) => fetchCountryHolidays(chk.country, y, fetchFn).catch(() => ({ holidays: [], source: "none" })))
  );
  const allHolidays = results.flatMap((r) => r.holidays || []);
  const holidayMap = buildHolidayMap(allHolidays, chk.bankOnly);

  const dateCheck = checkBusinessDayFromMap(chk.date, holidayMap);
  const shifted = shiftBusinessDays(chk.date, chk.addDays, holidayMap);
  const tPlus1 = shiftBusinessDays(chk.date, 1, holidayMap).targetDate;
  const tPlus2 = shiftBusinessDays(chk.date, 2, holidayMap).targetDate;
  const businessDaysBetween = chk.endDate ? countBusinessDaysBetween(chk.date, chk.endDate, holidayMap) : null;

  const meta = CURATED_COUNTRIES[chk.country] || null;
  const out = {
    ok: true,
    mode: "business-days",
    provider: "CalendarPulse Settlement Engine + Nager.Date v3",
    country: chk.country,
    countryName: meta?.name || chk.country,
    bankOnly: chk.bankOnly,
    inputDate: chk.date,
    isBusinessDay: dateCheck.isBusinessDay,
    dateReason: dateCheck.reason,
    weekday: dateCheck.weekday,
    holidayOnDate: dateCheck.holiday,
    addDays: chk.addDays,
    targetDate: shifted.targetDate,
    skippedWeekends: shifted.skippedWeekends,
    skippedHolidays: shifted.skippedHolidays,
    settlement: {
      tPlus1Date: tPlus1,
      tPlus2Date: tPlus2,
    },
    ...(chk.endDate ? { endDate: chk.endDate, businessDaysBetween } : {}),
  };
  return {
    ...out,
    auditReceipt: makeAuditReceipt("business-days", { country: chk.country, date: chk.date, addDays: chk.addDays }, { targetDate: shifted.targetDate }),
  };
}

function getLocalClockParts(dateObj, timeZone) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(dateObj).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour === "24" ? "0" : parts.hour);
  const minute = Number(parts.minute);
  return {
    localDate: `${parts.year}-${parts.month}-${parts.day}`,
    localTime: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    weekday: parts.weekday,
    minutesOfDay: hour * 60 + minute,
    year: Number(parts.year),
  };
}

export function evaluateExchangeSession(code, ex, atDate, holidayMap) {
  if (ex.alwaysOpen) {
    return {
      exchange: code,
      name: ex.name,
      country: ex.country,
      timezone: ex.timezone,
      localDate: atDate.toISOString().slice(0, 10),
      localTime: atDate.toISOString().slice(11, 16),
      status: "OPEN",
      isTradingOpen: true,
      regularSessionLocal: "00:00-24:00",
      holidayName: null,
      minutesUntilChange: null,
    };
  }

  const local = getLocalClockParts(atDate, ex.timezone);
  const isWknd = local.weekday === "Sat" || local.weekday === "Sun";
  const holiday = holidayMap.get(local.localDate) || null;
  const m = local.minutesOfDay;
  const fmtHm = (mins) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  const regularSessionLocal = `${fmtHm(ex.openMin)}-${fmtHm(ex.closeMin)}`;

  let status = "CLOSED";
  let isTradingOpen = false;
  let minutesUntilChange = null;

  if (isWknd) {
    status = "WEEKEND_CLOSED";
  } else if (holiday) {
    status = "HOLIDAY_CLOSED";
  } else if (ex.lunchStartMin !== null && m >= ex.lunchStartMin && m < ex.lunchEndMin) {
    status = "LUNCH_BREAK";
    minutesUntilChange = ex.lunchEndMin - m;
  } else if (m >= ex.openMin && m < ex.closeMin) {
    status = "OPEN";
    isTradingOpen = true;
    minutesUntilChange = ex.lunchStartMin !== null && m < ex.lunchStartMin ? ex.lunchStartMin - m : ex.closeMin - m;
  } else if (ex.preOpenMin !== null && m >= ex.preOpenMin && m < ex.openMin) {
    status = "PRE_MARKET";
    minutesUntilChange = ex.openMin - m;
  } else if (ex.afterCloseMin !== null && m >= ex.closeMin && m < ex.afterCloseMin) {
    status = "AFTER_HOURS";
    minutesUntilChange = ex.afterCloseMin - m;
  } else if (m < ex.openMin) {
    status = "CLOSED";
    minutesUntilChange = ex.openMin - m;
  }

  return {
    exchange: code,
    name: ex.name,
    country: ex.country,
    timezone: ex.timezone,
    localDate: local.localDate,
    localTime: local.localTime,
    weekday: local.weekday,
    status,
    isTradingOpen,
    regularSessionLocal,
    holidayName: holiday ? holiday.name : null,
    minutesUntilChange,
  };
}

export async function runMarketHours(params = {}, fetchFn = fetch) {
  const chk = validateMarketHoursParams(params);
  if (!chk.ok) throw new Error(chk.error);

  const selectedEntries =
    chk.exchange === "ALL" ? Object.entries(EXCHANGES) : [[chk.exchange, EXCHANGES[chk.exchange]]];

  const countryYears = new Set();
  for (const [, ex] of selectedEntries) {
    if (!ex.alwaysOpen && ex.country !== "GLOBAL") {
      const local = getLocalClockParts(chk.atDate, ex.timezone);
      countryYears.add(`${ex.country}:${local.year}`);
    }
  }

  const holidayMaps = new Map();
  await Promise.all(
    Array.from(countryYears).map(async (cy) => {
      const [c, y] = cy.split(":");
      try {
        const { holidays } = await fetchCountryHolidays(c, Number(y), fetchFn);
        holidayMaps.set(c, buildHolidayMap(holidays, true));
      } catch {
        holidayMaps.set(c, new Map());
      }
    })
  );

  const venues = selectedEntries.map(([code, ex]) =>
    evaluateExchangeSession(code, ex, chk.atDate, holidayMaps.get(ex.country) || new Map())
  );

  const openCodes = new Set(venues.filter((v) => v.isTradingOpen).map((v) => v.exchange));
  const usOpen = openCodes.has("NYSE") || openCodes.has("NASDAQ");
  const euOpen = openCodes.has("LSE") || openCodes.has("XETRA");
  const asiaOpen = openCodes.has("TSE") || openCodes.has("HKEX") || openCodes.has("SSE");

  const out = {
    ok: true,
    mode: "market-hours",
    provider: "CalendarPulse DST-Safe Session Engine + Nager.Date v3",
    evaluatedAtUtc: chk.atDate.toISOString(),
    requestedExchange: chk.exchange,
    activeVenuesCount: openCodes.size,
    liquidityOverlaps: {
      usEuOverlapActive: usOpen && euOpen,
      asiaEuOverlapActive: asiaOpen && euOpen,
      usEquityRegularOpen: usOpen,
      fedwireOpen: openCodes.has("FEDWIRE"),
    },
    venues,
  };
  return {
    ...out,
    auditReceipt: makeAuditReceipt("market-hours", { exchange: chk.exchange, at: chk.atDate.toISOString() }, { activeVenuesCount: openCodes.size }),
  };
}

export function getSampleHolidays() {
  const sampleHols = FALLBACK_BANK_HOLIDAYS.US[2026];
  return {
    ok: true,
    mode: "holidays",
    sample: true,
    provider: "Nager.Date Public Holidays v3 (calibrated sample)",
    country: "US",
    countryName: "United States",
    year: 2026,
    bankOnly: true,
    todayUtc: "2026-12-17",
    isHolidayToday: false,
    todayHoliday: null,
    nextHoliday: { ...sampleHols[10], daysAway: 8 },
    totalUpstreamHolidays: 13,
    effectiveHolidaysCount: sampleHols.length,
    holidays: sampleHols,
    auditReceipt: makeAuditReceipt("holidays-sample", { country: "US", year: 2026 }, { count: sampleHols.length }),
  };
}

export function getSampleBusinessDays() {
  const map = buildHolidayMap(FALLBACK_BANK_HOLIDAYS.US[2026], true);
  const res = shiftBusinessDays("2026-12-24", 2, map);
  return {
    ok: true,
    mode: "business-days",
    sample: true,
    provider: "CalendarPulse Settlement Engine (calibrated sample)",
    country: "US",
    countryName: "United States",
    bankOnly: true,
    inputDate: "2026-12-24",
    isBusinessDay: true,
    dateReason: "BUSINESS_DAY",
    weekday: "Thursday",
    holidayOnDate: null,
    addDays: 2,
    targetDate: res.targetDate,
    skippedWeekends: res.skippedWeekends,
    skippedHolidays: res.skippedHolidays,
    settlement: {
      tPlus1Date: shiftBusinessDays("2026-12-24", 1, map).targetDate,
      tPlus2Date: res.targetDate,
    },
    auditReceipt: makeAuditReceipt("business-days-sample", { country: "US", date: "2026-12-24", addDays: 2 }, { targetDate: res.targetDate }),
  };
}

export function getSampleMarketHours() {
  const sampleAt = new Date("2026-12-17T15:00:00Z");
  const usMap = buildHolidayMap(FALLBACK_BANK_HOLIDAYS.US[2026], true);
  const gbMap = buildHolidayMap(FALLBACK_BANK_HOLIDAYS.GB[2026], true);
  const venues = ["NYSE", "NASDAQ", "LSE", "TSE", "FEDWIRE", "CRYPTO"].map((code) => {
    const ex = EXCHANGES[code];
    const map = ex.country === "US" ? usMap : ex.country === "GB" ? gbMap : new Map();
    return evaluateExchangeSession(code, ex, sampleAt, map);
  });
  return {
    ok: true,
    mode: "market-hours",
    sample: true,
    provider: "CalendarPulse DST-Safe Session Engine (calibrated sample)",
    evaluatedAtUtc: sampleAt.toISOString(),
    requestedExchange: "ALL",
    activeVenuesCount: venues.filter((v) => v.isTradingOpen).length,
    liquidityOverlaps: {
      usEuOverlapActive: true,
      asiaEuOverlapActive: false,
      usEquityRegularOpen: true,
      fedwireOpen: true,
    },
    venues,
    auditReceipt: makeAuditReceipt("market-hours-sample", { at: sampleAt.toISOString() }, { activeVenuesCount: 5 }),
  };
}
