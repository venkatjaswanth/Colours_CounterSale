const IST_TIMEZONE = 'Asia/Kolkata';

export function getISTDateString(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function shiftISTDate(istDateStr, deltaDays) {
  const [y, m, d] = istDateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return utc.toISOString().slice(0, 10);
}

/**
 * Converts an IST YYYY-MM-DD date string to start-of-day UTC ISO timestamp.
 * IST is fixed at UTC+05:30 (no daylight saving time).
 */
function istStartToUtcIso(istDateStr) {
  return new Date(`${istDateStr}T00:00:00+05:30`).toISOString();
}

function istEndToUtcIso(istDateStr) {
  return new Date(`${istDateStr}T23:59:59.999+05:30`).toISOString();
}

/**
 * Returns { startIso, endIso } in UTC for Supabase timestamptz filtering.
 */
export function resolveISTDateRange(preset = 'all', startDate = '', endDate = '') {
  if (!preset || preset === 'all') {
    return { startIso: null, endIso: null };
  }

  const todayIST = getISTDateString();

  if (preset === 'today') {
    return { startIso: istStartToUtcIso(todayIST), endIso: istEndToUtcIso(todayIST) };
  }
  if (preset === 'yesterday') {
    const yest = shiftISTDate(todayIST, -1);
    return { startIso: istStartToUtcIso(yest), endIso: istEndToUtcIso(yest) };
  }
  if (preset === '7d') {
    return {
      startIso: istStartToUtcIso(shiftISTDate(todayIST, -6)),
      endIso: istEndToUtcIso(todayIST),
    };
  }
  if (preset === '30d') {
    return {
      startIso: istStartToUtcIso(shiftISTDate(todayIST, -29)),
      endIso: istEndToUtcIso(todayIST),
    };
  }
  if (preset === 'custom') {
    return {
      startIso: startDate ? istStartToUtcIso(startDate) : null,
      endIso: endDate ? istEndToUtcIso(endDate) : null,
    };
  }

  return { startIso: null, endIso: null };
}
