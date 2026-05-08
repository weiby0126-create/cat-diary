export interface User {
  id: number;
  username: string;
  isLoggedIn?: boolean;
}

export interface Cat {
  id: number;
  nickname: string;
  age: number;
  avatar: string;
  createdAt: string;
  ownerId?: number;
}

export interface Photo {
  id: number;
  catId: number;
  imageData: string;
  timestamp: string;
  note?: string;
  ownerId?: number;
}

export interface FamilyMember {
  id: number;
  username: string;
  createdAt: string;
}
