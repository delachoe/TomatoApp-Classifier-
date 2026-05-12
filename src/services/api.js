// Integrated API Service Layer
// Communicates with the shared Node.js backend (server/index.js)

const BASE_URL = '/api';

export const api = {
  // Authentication
  login: async (email, password) => {
    const response = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Login failed');
    return data;
  },

  register: async (name, email, password, packageType = 'free') => {
    const response = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, package: packageType })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Registration failed');
    return data;
  },

  // Image Upload & Classification (Proxied through Node to Ngrok)
  uploadImage: async (formData) => {
    // formData already contains 'image' file
    const response = await fetch(`${BASE_URL}/predict`, {
      method: 'POST',
      body: formData
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Image classification failed');
    return data;
  },

  // Results & Treatments
  getResults: async (id, packageType) => {
    const response = await fetch(`${BASE_URL}/results/${id}?package=${packageType}`);
    return response.json();
  },

  // 🟢 PUBLIC: Dynamic Pricing
  getPricing: async () => {
    const response = await fetch(`${BASE_URL}/pricing`);
    if (!response.ok) throw new Error('Failed to fetch pricing');
    return response.json();
  },

  // 🟢 ADMIN: Management
  getAdminStats: async (adminId) => {
    const response = await fetch(`${BASE_URL}/stats`, {
      headers: { 'x-user-id': adminId }
    });
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  getAdminUsers: async (adminId) => {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      headers: { 'x-user-id': adminId }
    });
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  },

  deleteUser: async (adminId, userId) => {
    const response = await fetch(`${BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: { 'x-user-id': adminId }
    });
    if (!response.ok) throw new Error('Failed to delete user');
    return response.json();
  },

  getAdminUploads: async (adminId) => {
    const response = await fetch(`${BASE_URL}/admin/uploads`, {
      headers: { 'x-user-id': adminId }
    });
    if (!response.ok) throw new Error('Failed to fetch uploads');
    return response.json();
  },

  deleteUpload: async (adminId, uploadId) => {
    const response = await fetch(`${BASE_URL}/admin/uploads/${uploadId}`, {
      method: 'DELETE',
      headers: { 'x-user-id': adminId }
    });
    if (!response.ok) throw new Error('Failed to delete upload');
    return response.json();
  },

  updatePricing: async (adminId, pricingData) => {
    const response = await fetch(`${BASE_URL}/admin/pricing`, {
      method: 'PUT',
      headers: { 
        'x-user-id': adminId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(pricingData)
    });
    if (!response.ok) throw new Error('Failed to update pricing');
    return response.json();
  },

  adminCreateUser: async (adminId, userData) => {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      method: 'POST',
      headers: { 
        'x-user-id': adminId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to create user');
    return data;
  },

  adminResetPassword: async (adminId, userId, newPassword) => {
    const response = await fetch(`${BASE_URL}/admin/users/${userId}/password`, {
      method: 'PUT',
      headers: { 
        'x-user-id': adminId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password: newPassword })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to reset password');
    return data;
  },

  // Admin Stats (Legacy reference if needed)

  // User Dashboard – real-time stats (totalScans, healthRate, weeklyData, package)
  getUserStats: async (userId) => {
    const response = await fetch(`${BASE_URL}/user/${userId}/stats`);
    if (!response.ok) throw new Error('Failed to fetch user stats');
    return response.json();
  },

  // User Dashboard – full upload history
  getUserHistory: async (userId) => {
    const response = await fetch(`${BASE_URL}/user/${userId}/history`);
    if (!response.ok) throw new Error('Failed to fetch user history');
    return response.json();
  },

  // User Dashboard – update profile name / password
  updateUserProfile: async (userId, { name, password }) => {
    const response = await fetch(`${BASE_URL}/user/${userId}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Update failed');
    return data;
  },

  // EcoCash Payments
  initiatePayment: async (userId, msisdn, packageType) => {
    const response = await fetch(`${BASE_URL}/payments/initiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, msisdn, packageType })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Payment initiation failed');
    return data;
  },

  getPaymentStatus: async (userId) => {
    const response = await fetch(`${BASE_URL}/payments/status/${userId}`);
    if (!response.ok) throw new Error('Failed to fetch payment status');
    return response.json();
  },
};
