const API_BASE = 'http://localhost:8089';

export const getHeaders = () => {
  const token = localStorage.getItem('mg_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Auth & User Service
  signup: async (userData) => {
    const res = await fetch(`${API_BASE}/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return res.json();
  },
  login: async (credentials) => {
    const res = await fetch(`${API_BASE}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return res.json();
  },
  getUserByEmail: async (email) => {
    const res = await fetch(`${API_BASE}/users/by-email?email=${encodeURIComponent(email)}`, {
      headers: getHeaders()
    });
    return res.json();
  },

  // Master Admin User Management
  getAllUsers: async () => {
    const res = await fetch(`${API_BASE}/users`, { headers: getHeaders() });
    return res.json();
  },
  getUserById: async (id) => {
    const res = await fetch(`${API_BASE}/users/${id}`, { headers: getHeaders() });
    return res.json();
  },
  updateUser: async (id, userData) => {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    });
    return res.json();
  },
  deleteUser: async (id) => {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Products Service
  getProducts: async (search = '', category = '') => {
    let url = `${API_BASE}/products`;
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    if ([...params].length > 0) url += `?${params.toString()}`;

    const res = await fetch(url);
    return res.json();
  },
  getProductById: async (id) => {
    const res = await fetch(`${API_BASE}/products/${id}`);
    return res.json();
  },
  createProduct: async (productData) => {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(productData)
    });
    return res.json();
  },
  updateProduct: async (id, productData) => {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(productData)
    });
    return res.json();
  },
  deleteProduct: async (id) => {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Vendor Service
  createVendorProfile: async (vendorData) => {
    const res = await fetch(`${API_BASE}/vendors`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(vendorData)
    });
    return res.json();
  },
  getMyVendorProfile: async (vendorId) => {
    const res = await fetch(`${API_BASE}/vendors/${vendorId}`, {
      headers: getHeaders()
    });
    return res.json();
  },
  getVendorByEmail: async (email) => {
    const res = await fetch(`${API_BASE}/vendors/by-email?email=${encodeURIComponent(email)}`, {
      headers: getHeaders()
    });
    return res.json();
  },
  getAllVendors: async (search = '') => {
    let url = `${API_BASE}/vendors`;
    if (search) url += `?search=${encodeURIComponent(search)}`;
    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },
  updateVendor: async (id, vendorData) => {
    const res = await fetch(`${API_BASE}/vendors/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(vendorData)
    });
    return res.json();
  },
  deleteVendor: async (id) => {
    const res = await fetch(`${API_BASE}/vendors/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Orders Service
  placeOrder: async (orderData) => {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(orderData)
    });
    return res.json();
  },
  getMyOrders: async (status = '') => {
    let url = `${API_BASE}/orders`;
    if (status) url += `?status=${encodeURIComponent(status)}`;
    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },
  getOrderById: async (id) => {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
      headers: getHeaders()
    });
    return res.json();
  },
  updateOrderStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    return res.json();
  },
  deleteOrder: async (id) => {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Gateway Actuator Health
  checkHealth: async () => {
    try {
      const res = await fetch(`${API_BASE}/actuator/health`);
      return res.json();
    } catch {
      return { status: 'OFFLINE' };
    }
  },

  // =========================================================================
  // MARKETGRID 3.0 SIGNATURE INTELLIGENCE SUITE
  // =========================================================================

  // 1. Digital Twin
  getDigitalTwinTopology: async () => {
    const res = await fetch(`${API_BASE}/intelligence/digital-twin`, { headers: getHeaders() });
    return res.json();
  },

  // 2. Trust Ledger
  getLedgerEvents: async (correlationId = '') => {
    let url = `${API_BASE}/intelligence/ledger/events`;
    if (correlationId) url += `?correlationId=${encodeURIComponent(correlationId)}`;
    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },
  verifyLedgerIntegrity: async () => {
    const res = await fetch(`${API_BASE}/intelligence/ledger/verify`, { headers: getHeaders() });
    return res.json();
  },
  recordLedgerEvent: async (eventData) => {
    const res = await fetch(`${API_BASE}/intelligence/ledger/event`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(eventData)
    });
    return res.json();
  },

  // 3. Chaos Lab
  startChaosExperiment: async (config) => {
    const res = await fetch(`${API_BASE}/intelligence/chaos/start`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(config)
    });
    return res.json();
  },
  abortChaosExperiment: async (experimentId) => {
    const res = await fetch(`${API_BASE}/intelligence/chaos/abort`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ experimentId })
    });
    return res.json();
  },
  getActiveChaosExperiment: async () => {
    const res = await fetch(`${API_BASE}/intelligence/chaos/active`, { headers: getHeaders() });
    return res.json();
  },
  getChaosHistory: async () => {
    const res = await fetch(`${API_BASE}/intelligence/chaos/history`, { headers: getHeaders() });
    return res.json();
  },

  // 4. Resilience Autopilot
  getAutopilotStatus: async () => {
    const res = await fetch(`${API_BASE}/intelligence/autopilot/status`, { headers: getHeaders() });
    return res.json();
  },
  setAutopilotMode: async (mode) => {
    const res = await fetch(`${API_BASE}/intelligence/autopilot/mode`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ mode })
    });
    return res.json();
  },
  executeMitigation: async (mitigation) => {
    const res = await fetch(`${API_BASE}/intelligence/autopilot/mitigate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(mitigation)
    });
    return res.json();
  },

  // 5. Intent Engine
  searchByIntent: async (query) => {
    const res = await fetch(`${API_BASE}/products/intent-search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    return res.json();
  }
};
