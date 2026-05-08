const API_BASE = '/api';

class ApiService {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('cat_diary_token', token);
    } else {
      localStorage.removeItem('cat_diary_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('cat_diary_token');
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      (headers as any)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401 || response.status === 403) {
      this.setToken(null);
      window.location.href = '/login';
      throw new Error('请重新登录');
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || '请求失败');
    }

    return data;
  }

  async login(username: string, password: string) {
    const data = await this.request<{ token: string; user: { id: number; username: string } }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ username, password }) }
    );
    this.setToken(data.token);
    return data;
  }

  async register(username: string, password: string) {
    const data = await this.request<{ token: string; user: { id: number; username: string } }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify({ username, password }) }
    );
    this.setToken(data.token);
    return data;
  }

  async getMe() {
    return this.request<{ user: { id: number; username: string } }>('/auth/me');
  }

  async getCats() {
    return this.request<{ cats: any[] }>('/cats');
  }

  async addCat(cat: { nickname: string; age: number; avatar: string }) {
    return this.request<{ cat: any }>('/cats', {
      method: 'POST',
      body: JSON.stringify(cat),
    });
  }

  async updateCat(id: number, cat: { nickname: string; age: number; avatar: string }) {
    return this.request<{ cat: any }>(`/cats/${id}`, {
      method: 'PUT',
      body: JSON.stringify(cat),
    });
  }

  async deleteCat(id: number) {
    return this.request<{ success: boolean }>(`/cats/${id}`, { method: 'DELETE' });
  }

  async getPhotos() {
    return this.request<{ photos: any[] }>('/photos');
  }

  async addPhoto(photo: { catId: number; imageData: string; note?: string }) {
    return this.request<{ photo: any }>('/photos', {
      method: 'POST',
      body: JSON.stringify(photo),
    });
  }

  async deletePhoto(id: number) {
    return this.request<{ success: boolean }>(`/photos/${id}`, { method: 'DELETE' });
  }

  async getFamilyMembers() {
    return this.request<{ members: any[] }>('/family');
  }

  async addFamilyMember(memberUsername: string) {
    return this.request<{ success: boolean; message: string }>('/family', {
      method: 'POST',
      body: JSON.stringify({ memberUsername }),
    });
  }

  async removeFamilyMember(username: string) {
    return this.request<{ success: boolean }>(`/family/${username}`, { method: 'DELETE' });
  }

  async getSharedData() {
    return this.request<{ cats: any[]; photos: any[] }>('/shared-data');
  }

  async generateAIImage(image: string, style: string, catName?: string) {
    return this.request<{ success: boolean; description?: string; style?: string; catName?: string }>('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ image, style, catName }),
    });
  }
}

export const api = new ApiService();
