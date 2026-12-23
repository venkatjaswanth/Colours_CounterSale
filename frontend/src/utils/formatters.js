import { CURRENCY_SYMBOL, STALL_TIMEZONE } from '../config/constants';

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return `${CURRENCY_SYMBOL}${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatToken(tokenNumber) {
  return String(tokenNumber ?? 0).padStart(3, '0');
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  return date
    .toLocaleDateString('en-GB', {
      timeZone: STALL_TIMEZONE,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
    .replace(/\//g, '-');
}

export function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    timeZone: STALL_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Returns YYYY-MM-DD in Asia/Kolkata (IST) timezone.
 */
export function getISTDateString(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: STALL_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Shifts an IST YYYY-MM-DD string by `deltaDays` without local/UTC drift.
 */
export function shiftISTDate(istDateStr, deltaDays) {
  const [y, m, d] = istDateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return utc.toISOString().slice(0, 10);
}

export function isWithinISTDateRange(isoString, preset, startDate, endDate) {
  if (preset === 'all') return true;
  const itemIST = getISTDateString(isoString);
  const todayIST = getISTDateString(new Date());

  if (preset === 'today') return itemIST === todayIST;
  if (preset === 'yesterday') return itemIST === shiftISTDate(todayIST, -1);
  if (preset === '7d') return itemIST >= shiftISTDate(todayIST, -6) && itemIST <= todayIST;
  if (preset === '30d') return itemIST >= shiftISTDate(todayIST, -29) && itemIST <= todayIST;
  if (preset === 'custom') {
    if (startDate && itemIST < startDate) return false;
    if (endDate && itemIST > endDate) return false;
    return true;
  }
  return true;
}
