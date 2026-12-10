// Astronomy helpers: Julian day, apparent sun longitude, new moons,
// and the Vietnamese lunar calendar (new moons and solar terms taken at UTC+7).
// The lunar-calendar routine follows the well-known algorithm published by
// Ho Ngoc Duc, which itself follows Jean Meeus, "Astronomical Algorithms".

const DR = Math.PI / 180;
export const VN_TZ = 7;

/** Julian day number of a Gregorian calendar date (at noon). */
export function jdFromDate(dd: number, mm: number, yy: number): number {
    const a = Math.floor((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    return dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

export function dateFromJd(jd: number): { day: number; month: number; year: number } {
    const a = jd + 32044;
    const b = Math.floor((4 * a + 3) / 146097);
    const c = a - Math.floor((b * 146097) / 4);
    const d = Math.floor((4 * c + 3) / 1461);
    const e = c - Math.floor((1461 * d) / 4);
    const m = Math.floor((5 * e + 2) / 153);
    return {
        day: e - Math.floor((153 * m + 2) / 5) + 1,
        month: m + 3 - 12 * Math.floor(m / 10),
        year: b * 100 + d - 4800 + Math.floor(m / 10),
    };
}

/** Julian date (with fraction, UT) of a local wall-clock time. */
export function jdUT(dd: number, mm: number, yy: number, hour: number, minute: number, tz: number): number {
    return jdFromDate(dd, mm, yy) - 0.5 + (hour + minute / 60 - tz) / 24;
}

/** Apparent ecliptic longitude of the sun in degrees [0, 360) at a Julian date (UT). */
export function sunLongitudeDeg(jd: number): number {
    const T = (jd - 2451545.0) / 36525;
    const T2 = T * T;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(DR * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(DR * 2 * M) + 0.00029 * Math.sin(DR * 3 * M);
    const omega = 125.04 - 1934.136 * T;
    const L = L0 + DL - 0.00569 - 0.00478 * Math.sin(omega * DR);
    return ((L % 360) + 360) % 360;
}

/** Julian date (UT) near `jdGuess` at which the sun reaches `targetDeg`. */
export function solveSunLongitude(targetDeg: number, jdGuess: number): number {
    let jd = jdGuess;
    for (let i = 0; i < 8; i++) {
        let diff = targetDeg - sunLongitudeDeg(jd);
        diff = ((diff + 540) % 360) - 180;
        jd += diff / 0.98564736;
        if (Math.abs(diff) < 1e-6) break;
    }
    return jd;
}

function newMoon(k: number): number {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * DR);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * DR) + 0.0021 * Math.sin(2 * DR * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * DR) + 0.0161 * Math.sin(DR * 2 * Mpr);
    C1 -= 0.0004 * Math.sin(DR * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(DR * 2 * F) - 0.0051 * Math.sin(DR * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(DR * (M - Mpr)) + 0.0004 * Math.sin(DR * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(DR * (2 * F - M)) - 0.0006 * Math.sin(DR * (2 * F + Mpr));
    C1 = C1 + 0.001 * Math.sin(DR * (2 * F - Mpr)) + 0.0005 * Math.sin(DR * (2 * Mpr + M));
    const deltat = T < -11
        ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
        : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
}

function newMoonDay(k: number, tz: number): number {
    return Math.floor(newMoon(k) + 0.5 + tz / 24);
}

function sunSegment(dayNumber: number, tz: number): number {
    return Math.floor(sunLongitudeDeg(dayNumber - 0.5 - tz / 24) / 30);
}

function lunarMonth11(yy: number, tz: number): number {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = Math.floor(off / 29.530588853);
    let nm = newMoonDay(k, tz);
    if (sunSegment(nm, tz) >= 9) nm = newMoonDay(k - 1, tz);
    return nm;
}

function leapMonthOffset(a11: number, tz: number): number {
    const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0;
    let i = 1;
    let arc = sunSegment(newMoonDay(k + i, tz), tz);
    do {
        last = arc;
        i++;
        arc = sunSegment(newMoonDay(k + i, tz), tz);
    } while (arc !== last && i < 14);
    return i - 1;
}

export interface LunarDate {
    day: number;
    month: number;
    year: number;
    leap: boolean;
}

/** Solar (Gregorian) date to lunar date. tz = 7 gives the Vietnamese calendar, 8 the Chinese one. */
export function solarToLunar(dd: number, mm: number, yy: number, tz: number = VN_TZ): LunarDate {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = newMoonDay(k + 1, tz);
    if (monthStart > dayNumber) monthStart = newMoonDay(k, tz);
    let a11 = lunarMonth11(yy, tz);
    let b11 = a11;
    let lunarYear: number;
    if (a11 >= monthStart) {
        lunarYear = yy;
        a11 = lunarMonth11(yy - 1, tz);
    } else {
        lunarYear = yy + 1;
        b11 = lunarMonth11(yy + 1, tz);
    }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = Math.floor((monthStart - a11) / 29);
    let leap = false;
    let lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
        const leapDiff = leapMonthOffset(a11, tz);
        if (diff >= leapDiff) {
            lunarMonth = diff + 10;
            if (diff === leapDiff) leap = true;
        }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap };
}

/** Current wall-clock date parts in a fixed UTC offset (default Vietnam). */
export function nowInTz(tz: number = VN_TZ, at: Date = new Date()) {
    const shifted = new Date(at.getTime() + tz * 3600_000);
    return {
        year: shifted.getUTCFullYear(),
        month: shifted.getUTCMonth() + 1,
        day: shifted.getUTCDate(),
        hour: shifted.getUTCHours(),
        minute: shifted.getUTCMinutes(),
        weekday: shifted.getUTCDay(),
    };
}
