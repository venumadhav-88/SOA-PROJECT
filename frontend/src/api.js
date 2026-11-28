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
  }
};
