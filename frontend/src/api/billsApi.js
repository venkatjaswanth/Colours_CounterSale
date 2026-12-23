import { apiRequest } from './client';

export function createBillRequest(idempotencyKey, items) {
  return apiRequest('/bills', {
    method: 'POST',
    body: JSON.stringify({ idempotencyKey, items }),
  });
}

export function fetchBillsRequest({ page = 1, limit = 10, search = '', preset = 'all', startDate = '', endDate = '' } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
    preset,
    startDate,
    endDate,
  });
  return apiRequest(`/bills?${params.toString()}`);
}

export function fetchLatestBillRequest() {
  return apiRequest('/bills/latest');
}

export function fetchBillByIdRequest(id) {
  return apiRequest(`/bills/${id}`);
}
