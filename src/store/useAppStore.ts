import { create } from 'zustand';
import { api } from '@/api';
import type { User, Cat, Photo } from '@/types';

interface AppState {
  user: User | null;
  cats: Cat[];
  photos: Photo[];
  loading: boolean;
  error: string | null;
  
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  
  fetchCats: () => Promise<void>;
  addCat: (cat: Omit<Cat, 'id' | 'createdAt'>) => Promise<void>;
  updateCat: (id: number, updates: Partial<Cat>) => Promise<void>;
  deleteCat: (id: number) => Promise<void>;
  
  fetchPhotos: () => Promise<void>;
  addPhoto: (photo: Omit<Photo, 'id' | 'timestamp'>) => Promise<void>;
  deletePhoto: (id: number) => Promise<void>;
  
  fetchSharedData: () => Promise<void>;
  
  getCatById: (id: number) => Cat | undefined;
  clearError: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  cats: [],
  photos: [],
  loading: false,
  error: null,

  login: async (username: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const data = await api.login(username, password);
      set({ user: data.user, loading: false });
      return true;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      return false;
    }
  },

  register: async (username: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const data = await api.register(username, password);
      set({ user: data.user, loading: false });
      return true;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      return false;
    }
  },

  logout: () => {
    api.setToken(null);
    set({ user: null, cats: [], photos: [] });
  },

  checkAuth: async () => {
    try {
      const token = api.getToken();
      if (token) {
        const data = await api.getMe();
        set({ user: data.user });
      }
    } catch {
      api.setToken(null);
      set({ user: null });
    }
  },

  fetchCats: async () => {
    try {
      const data = await api.getCats();
      set({ cats: data.cats });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  addCat: async (catData) => {
    set({ loading: true, error: null });
    try {
      const data = await api.addCat(catData);
      set((state) => ({
        cats: [...state.cats, data.cat],
        loading: false
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateCat: async (id: number, updates: { nickname: string; age: number; avatar: string }) => {
    set({ loading: true, error: null });
    try {
      const data = await api.updateCat(id, updates);
      set((state) => ({
        cats: state.cats.map((cat) =>
          cat.id === id ? { ...cat, ...data.cat } : cat
        ),
        loading: false
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteCat: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await api.deleteCat(id);
      set((state) => ({
        cats: state.cats.filter((cat) => cat.id !== id),
        photos: state.photos.filter((photo) => photo.catId !== id),
        loading: false
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  fetchPhotos: async () => {
    try {
      const data = await api.getPhotos();
      set({ photos: data.photos });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  addPhoto: async (photoData) => {
    set({ loading: true, error: null });
    try {
      const data = await api.addPhoto(photoData);
      set((state) => ({
        photos: [data.photo, ...state.photos],
        loading: false
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deletePhoto: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await api.deletePhoto(id);
      set((state) => ({
        photos: state.photos.filter((photo) => photo.id !== id),
        loading: false
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  fetchSharedData: async () => {
    set({ loading: true, error: null });
    try {
      const data = await api.getSharedData();
      set({
        cats: data.cats.map((c: any) => ({
          ...c,
          ownerId: c.ownerId || c.user_id
        })),
        photos: data.photos.map((p: any) => ({
          ...p,
          ownerId: p.ownerId || p.user_id
        })),
        loading: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  getCatById: (id: number) => {
    return get().cats.find((cat) => cat.id === id);
  },

  clearError: () => set({ error: null }),
}));
