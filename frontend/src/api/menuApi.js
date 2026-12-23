import { apiRequest } from './client';

export function fetchMenuItems(activeOnly = false) {
  return apiRequest(`/menu?activeOnly=${activeOnly ? 'true' : 'false'}`);
}

export function createMenuItemRequest(payload) {
  return apiRequest('/menu', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateMenuItemRequest(id, payload) {
  return apiRequest(`/menu/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function archiveMenuItemRequest(id) {
  return apiRequest(`/menu/${id}/archive`, {
    method: 'PATCH',
  });
}

export function restoreMenuItemRequest(id) {
  return apiRequest(`/menu/${id}/restore`, {
    method: 'PATCH',
  });
}
