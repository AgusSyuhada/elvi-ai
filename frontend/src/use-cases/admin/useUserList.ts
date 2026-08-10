import { useState, useCallback, useEffect } from 'react';
import { userApi } from '../../infrastructure/api/user.api';
import { useAuth } from '../../context/AuthContext';

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  created_at: string;
}

export function useUserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { session } = useAuth();

  const fetchUsers = useCallback(async () => {
    if (!session?.access_token) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const data = await userApi.listUsers(session.access_token);
      setUsers(data.users || []);
    } catch (err: any) {
      setError(err.message || 'Gagal mengambil data pengguna');
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  const updateRole = async (userId: string, newRole: string) => {
    if (!session?.access_token) return;
    
    try {
      await userApi.updateUserRole(userId, newRole, session.access_token);
      await fetchUsers(); // Refresh the list
    } catch (err: any) {
      alert(err.message || 'Gagal memperbarui role');
    }
  };

  const deleteUser = async (userId: string) => {
    if (!session?.access_token) return;
    
    try {
      await userApi.deleteUser(userId, session.access_token);
      await fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus pengguna');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    isLoading,
    error,
    updateRole,
    deleteUser,
    refreshUsers: fetchUsers
  };
}
