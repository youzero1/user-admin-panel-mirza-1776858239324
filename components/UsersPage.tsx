'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Users, Plus } from 'lucide-react';
import { User, UsersResponse, UserFormData, SortColumn, SortOrder, QueryParams } from '@/types';
import { UserTable } from '@/components/UserTable';
import { SearchBar } from '@/components/SearchBar';
import { Pagination } from '@/components/Pagination';
import { UserModal } from '@/components/UserModal';
import { DeleteConfirmModal } from '@/components/DeleteConfirmModal';

async function fetchUsers(params: QueryParams): Promise<UsersResponse> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
    search: params.search,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });
  const res = await fetch(`/api/users?${searchParams.toString()}`);
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to fetch users');
  }
  return res.json();
}

async function createUser(data: UserFormData): Promise<User> {
  const res = await fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(typeof err.error === 'string' ? err.error : 'Failed to create user');
  }
  const json = await res.json();
  return json.user;
}

async function updateUser({ id, data }: { id: string; data: UserFormData }): Promise<User> {
  const res = await fetch(`/api/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(typeof err.error === 'string' ? err.error : 'Failed to update user');
  }
  const json = await res.json();
  return json.user;
}

async function deleteUser(id: string): Promise<void> {
  const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(typeof err.error === 'string' ? err.error : 'Failed to delete user');
  }
}

export function UsersPage() {
  const queryClient = useQueryClient();

  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: 1,
    limit: 10,
    search: '',
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['users', queryParams],
    queryFn: () => fetchUsers(queryParams),
  });

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User created successfully!');
      setIsCreateModalOpen(false);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User updated successfully!');
      setEditingUser(null);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully!');
      setDeletingUser(null);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const handleSearch = useCallback((search: string) => {
    setQueryParams((prev) => ({ ...prev, search, page: 1 }));
  }, []);

  const handleSort = useCallback((sortBy: SortColumn) => {
    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'asc' ? 'desc' : 'asc',
      page: 1,
    }));
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setQueryParams((prev) => ({ ...prev, page }));
  }, []);

  const handleCreateSubmit = (data: UserFormData) => {
    createMutation.mutate(data);
  };

  const handleEditSubmit = (data: UserFormData) => {
    if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, data });
    }
  };

  const handleDeleteConfirm = () => {
    if (deletingUser) {
      deleteMutation.mutate(deletingUser.id);
    }
  };

  const isSupabaseConfigured =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">User Management</h1>
                <p className="text-xs text-gray-500">Admin Panel</p>
              </div>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add User
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isSupabaseConfigured && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <svg className="w-5 h-5 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-amber-800">Database Not Configured</h3>
                <p className="text-sm text-amber-700 mt-1">
                  Set <code className="bg-amber-100 px-1 py-0.5 rounded text-xs font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                  <code className="bg-amber-100 px-1 py-0.5 rounded text-xs font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> environment
                  variables, then run the setup SQL below in your Supabase SQL Editor.
                </p>
                <details className="mt-3">
                  <summary className="text-xs font-semibold text-amber-800 cursor-pointer hover:text-amber-900">
                    View Setup SQL ▸
                  </summary>
                  <pre className="mt-2 bg-amber-100 rounded p-3 text-xs text-amber-900 overflow-x-auto whitespace-pre-wrap">{`-- Run this in your Supabase SQL Editor
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow anon read access
CREATE POLICY "users_anon_select" ON users FOR SELECT TO anon USING (true);

-- Allow anon insert (for demo purposes)
CREATE POLICY "users_anon_insert" ON users FOR INSERT TO anon WITH CHECK (true);

-- Allow anon update
CREATE POLICY "users_anon_update" ON users FOR UPDATE TO anon USING (true);

-- Allow anon delete
CREATE POLICY "users_anon_delete" ON users FOR DELETE TO anon USING (true);`}</pre>
                </details>
              </div>
            </div>
          </div>
        )}

        {/* Stats Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-sm text-gray-500 font-medium">Total Users</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {isLoading ? '—' : (data?.total ?? 0)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-sm text-gray-500 font-medium">Current Page</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {isLoading ? '—' : `${queryParams.page} / ${data?.totalPages ?? 1}`}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-sm text-gray-500 font-medium">Per Page</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{queryParams.limit}</p>
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <SearchBar
              value={queryParams.search}
              onChange={handleSearch}
              placeholder="Search by name, email, or phone..."
            />
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-500">Rows:</label>
              <select
                value={queryParams.limit}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setQueryParams((prev) => ({ ...prev, limit: parseInt(e.target.value, 10), page: 1 }))
                }
                className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[5, 10, 25, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isError ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-900 font-medium">Failed to load users</p>
              <p className="text-sm text-gray-500 mt-1">{(error as Error).message}</p>
            </div>
          ) : (
            <UserTable
              users={data?.users || []}
              isLoading={isLoading}
              sortBy={queryParams.sortBy}
              sortOrder={queryParams.sortOrder}
              onSort={handleSort}
              onEdit={setEditingUser}
              onDelete={setDeletingUser}
            />
          )}

          {data && data.totalPages > 1 && (
            <div className="border-t border-gray-100 p-4">
              <Pagination
                currentPage={queryParams.page}
                totalPages={data.totalPages}
                total={data.total}
                limit={queryParams.limit}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {isCreateModalOpen && (
        <UserModal
          mode="create"
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateSubmit}
          isLoading={createMutation.isPending}
        />
      )}

      {editingUser && (
        <UserModal
          mode="edit"
          isOpen={!!editingUser}
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSubmit={handleEditSubmit}
          isLoading={updateMutation.isPending}
        />
      )}

      {deletingUser && (
        <DeleteConfirmModal
          isOpen={!!deletingUser}
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
          onConfirm={handleDeleteConfirm}
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
