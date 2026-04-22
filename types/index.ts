export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserFormData {
  name: string;
  email: string;
  phone: string;
}

export type SortColumn = 'name' | 'email' | 'phone' | 'created_at';
export type SortOrder = 'asc' | 'desc';

export interface QueryParams {
  page: number;
  limit: number;
  search: string;
  sortBy: SortColumn;
  sortOrder: SortOrder;
}
