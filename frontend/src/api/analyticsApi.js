import { apiRequest } from './client';

export function fetchStatisticsRequest({ preset = 'all', startDate = '', endDate = '' } = {}) {
  const params = new URLSearchParams({ preset, startDate, endDate });
  return apiRequest(`/analytics/statistics?${params.toString()}`);
}

export function fetchRevenueRequest({ preset = 'all', startDate = '', endDate = '' } = {}) {
  const params = new URLSearchParams({ preset, startDate, endDate });
  return apiRequest(`/analytics/revenue?${params.toString()}`);
}
