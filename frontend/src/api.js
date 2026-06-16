const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function apiRequest(path, options = {}, token) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data.error || Object.values(data)[0] || "Request failed";
    throw new Error(message);
  }

  return data;
}

export async function login(payload) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function register(payload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function fetchAvailableProperties(token) {
  return apiRequest("/api/properties/available", {}, token);
}

export async function createProperty(payload, token) {
  return apiRequest("/api/properties", {
    method: "POST",
    body: JSON.stringify(payload)
  }, token);
}

export async function fetchOwnerProperties(token) {
  return apiRequest("/api/properties/mine", {}, token);
}

export async function updatePropertyAvailability(propertyId, available, token) {
  return apiRequest(`/api/properties/${propertyId}/availability?available=${available}`, {
    method: "PATCH"
  }, token);
}

export async function createBooking(payload, token) {
  return apiRequest("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload)
  }, token);
}

export async function fetchTenantBookings(token) {
  return apiRequest("/api/bookings/tenant", {}, token);
}

export async function fetchOwnerBookings(token) {
  return apiRequest("/api/bookings/owner", {}, token);
}

export async function updateBookingStatus(bookingId, status, token) {
  return apiRequest(`/api/bookings/${bookingId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  }, token);
}

export async function uploadDocument(payload, token) {
  return apiRequest("/api/documents", {
    method: "POST",
    body: JSON.stringify(payload)
  }, token);
}

export async function fetchBookingDocuments(bookingId, token) {
  return apiRequest(`/api/documents/booking/${bookingId}`, {}, token);
}

export async function schedulePayment(payload, token) {
  return apiRequest("/api/payments/schedule", {
    method: "POST",
    body: JSON.stringify(payload)
  }, token);
}

export async function markPaymentAsPaid(paymentId, transactionReference, token) {
  return apiRequest(`/api/payments/${paymentId}/pay`, {
    method: "POST",
    body: JSON.stringify({ transactionReference })
  }, token);
}

export async function fetchTenantPayments(token) {
  return apiRequest("/api/payments/tenant", {}, token);
}

export async function fetchOwnerPayments(token) {
  return apiRequest("/api/payments/owner", {}, token);
}
