import axios from 'axios';

const USE_MOCK_API = true;

let accessToken: string | null = null;

// ----- REAL API (used when USE_MOCK_API = false) -----
const axiosInstance = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  withCredentials: false
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.detail) {
      error.message = error.response.data.detail;
    }
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ----- MOCK DATA (used when USE_MOCK_API = true) -----

const dummyProjects = [
  {
    id: 'p1',
    name: 'Skyline Residency',
    description: 'Premium residential towers with clubhouse and garden.',
    location: 'Kandivali West, Mumbai',
    completion_percentage: 25,
    image_url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop',
    amount_lakhs: 125
  },
  {
    id: 'p2',
    name: 'Green Valley Heights',
    description: 'Waterfront apartments overlooking the central lake.',
    location: 'Worli, Mumbai',
    completion_percentage: 50,
    image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop',
    amount_lakhs: 95
  },
  {
    id: 'p3',
    name: 'Sunrise Heights Phase 1',
    description: 'Modern residential complex with premium amenities.',
    location: 'Bengaluru, Karnataka',
    completion_percentage: 42.5,
    image_url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop',
    amount_lakhs: 150
  }
];

const dummyUnitsByProject: Record<string, any[]> = {
  p1: [
    {
      id: 'u1',
      name: 'Tower A - 1203',
      description: '3 BHK, 1,450 sq.ft, east facing.',
      price: 9500000,
      status: 'BOOKED'
    },
    {
      id: 'u2',
      name: 'Tower B - 803',
      description: '2 BHK, 1,050 sq.ft, park view.',
      price: 7200000,
      status: 'AVAILABLE'
    }
  ],
  p2: [
    {
      id: 'u3',
      name: 'Block C - 502',
      description: '3 BHK lake-facing with balcony.',
      price: 11200000,
      status: 'BOOKED'
    }
  ],
  p3: [
    {
      id: 'u4',
      name: 'Tower A - 801',
      description: '3 BHK, 1,500 sq.ft, city view.',
      price: 15000000,
      status: 'AVAILABLE'
    }
  ]
};

const dummyProgressByProject: Record<string, any[]> = {
  p1: [
    {
      id: 'pr1',
      title: 'Podium slab completed',
      description: 'Podium slab for Tower A & B completed.',
      completion_percentage: 40,
      media_url: null
    },
    {
      id: 'pr2',
      title: 'Structure up to 6th floor',
      description: 'Concrete work completed up to 6th floor in Tower A.',
      completion_percentage: 45,
      media_url: null
    }
  ],
  p2: [
    {
      id: 'pr3',
      title: 'Foundation complete',
      description: 'Pile foundation and raft completed.',
      completion_percentage: 30,
      media_url: null
    }
  ],
  p3: [
    {
      id: 'pr4',
      title: 'Structural work in progress',
      description: 'RCC frame work ongoing.',
      completion_percentage: 42,
      media_url: null
    }
  ]
};

const dummyInvestorDashboard = {
  project: dummyProjects[0],
  unit: dummyUnitsByProject['p1'][0],
  investment: {
    id: 'inv1',
    total_amount: 9500000,
    payment_schedule: [
      { due_date: new Date().toISOString(), amount: 2000000, paid: true },
      { due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), amount: 2500000, paid: false },
      { due_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), amount: 5000000, paid: false }
    ],
    created_at: new Date().toISOString()
  },
  latest_progress: dummyProgressByProject['p1'].map((p) => ({
    ...p,
    milestone: null,
    created_at: new Date().toISOString()
  }))
};

type MockResponse<T = any> = Promise<{ data: { success: boolean; message: string; data: T } }>;

const mockGet = (url: string): MockResponse => {
  if (url === '/projects/') {
    return Promise.resolve({ data: { success: true, message: 'OK', data: dummyProjects } });
  }

  if (url.startsWith('/projects/')) {
    const id = url.replace('/projects/', '');
    const project = dummyProjects.find((p) => p.id === id);
    if (!project) {
      return Promise.resolve({
        data: { success: false, message: 'Project not found', data: null }
      });
    }
    return Promise.resolve({ data: { success: true, message: 'OK', data: project } });
  }

  if (url.startsWith('/units/by-project/')) {
    const id = url.replace('/units/by-project/', '');
    const units = dummyUnitsByProject[id] ?? [];
    return Promise.resolve({ data: { success: true, message: 'OK', data: units } });
  }

  if (url.startsWith('/progress/by-project/')) {
    const id = url.replace('/progress/by-project/', '');
    const progress = dummyProgressByProject[id] ?? [];
    return Promise.resolve({ data: { success: true, message: 'OK', data: progress } });
  }

  if (url === '/investments/dashboard') {
    return Promise.resolve({ data: { success: true, message: 'OK', data: dummyInvestorDashboard } });
  }

  if (url === '/dashboard/stats') {
    return Promise.resolve({
      data: {
        success: true,
        message: 'OK',
        data: {
          active_investments: 1,
          active_projects: dummyProjects.length,
          total_queries: 0
        }
      }
    });
  }

  return Promise.resolve({
    data: { success: false, message: `No mock handler for GET ${url}`, data: null }
  });
};

const mockPost = (url: string, body?: any): MockResponse => {
  if (url === '/auth/login') {
    accessToken = 'dummy-token';
    const email = body?.email ?? 'investor@example.com';
    const name = email.split('@')[0];
    return Promise.resolve({
      data: {
        success: true,
        message: 'Login successful (mock)',
        data: {
          access_token: accessToken,
          token_type: 'bearer',
          user: {
            id: 'user1',
            email,
            full_name: name.charAt(0).toUpperCase() + name.slice(1),
            roles: ['INVESTOR']
          }
        }
      }
    });
  }

  if (url === '/auth/register') {
    return Promise.resolve({
      data: {
        success: true,
        message: 'User registered successfully (mock)',
        data: {
          id: 'user1',
          email: body?.email ?? 'investor@example.com',
          full_name: body?.full_name ?? 'New User',
          roles: ['INVESTOR']
        }
      }
    });
  }

  if (url === '/progress/') {
    return Promise.resolve({
      data: {
        success: true,
        message: 'Progress uploaded successfully (mock)',
        data: null
      }
    });
  }

  return Promise.resolve({
    data: { success: false, message: `No mock handler for POST ${url}`, data: null }
  });
};

export const api = USE_MOCK_API
  ? {
      get: mockGet,
      post: mockPost,
      put: axiosInstance.put,
      patch: axiosInstance.patch,
      delete: axiosInstance.delete,
      setToken: (token: string | null) => {
        accessToken = token;
      }
    }
  : {
      get: axiosInstance.get,
      post: axiosInstance.post,
      put: axiosInstance.put,
      patch: axiosInstance.patch,
      delete: axiosInstance.delete,
      setToken: (token: string | null) => {
        accessToken = token;
      }
    };

