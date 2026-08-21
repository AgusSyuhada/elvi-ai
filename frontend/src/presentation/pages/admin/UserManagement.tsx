import { useState, useMemo, useEffect } from 'react';
import { Users, Search, Edit2, X, Check, Filter, Trash2, Menu } from 'lucide-react';
import { useUserList } from '../../../use-cases/admin/useUserList';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import Pagination from '../../components/ui/Pagination';
import { useOutletContext } from 'react-router-dom';
import type { AdminOutletContext } from './index';

export default function UserManagement() {
  const { users, isLoading, error, updateRole, deleteUser } = useUserList();
  const { setIsSidebarOpen } = useOutletContext<AdminOutletContext>();
  
  const [filterRole, setFilterRole] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Modal states
  const [editingUser, setEditingUser] = useState<{id: string, email: string, name: string, currentRole: string} | null>(null);
  const [deletingUser, setDeletingUser] = useState<{id: string, email: string, name: string} | null>(null);
  const [selectedNewRole, setSelectedNewRole] = useState<string>('');
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
        (user.email && user.email.toLowerCase().includes(searchLower)) || 
        (user.full_name && user.full_name.toLowerCase().includes(searchLower));
      
      return matchesRole && matchesSearch;
    });
  }, [users, filterRole, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterRole]);

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, currentPage]);

  const handleEditClick = (user: any) => {
    setEditingUser({
      id: user.id,
      email: user.email,
      name: user.full_name || 'Tanpa Nama',
      currentRole: user.role
    });
    setSelectedNewRole(user.role);
  };

  const handleSaveClick = () => {
    if (editingUser && selectedNewRole !== editingUser.currentRole) {
      setIsConfirming(true);
    } else {
      setEditingUser(null);
    }
  };

  const confirmRoleUpdate = () => {
    if (editingUser) {
      updateRole(editingUser.id, selectedNewRole);
      setIsConfirming(false);
      setEditingUser(null);
    }
  };

  const handleDeleteClick = (user: any) => {
    setDeletingUser({
      id: user.id,
      email: user.email,
      name: user.full_name || 'Tanpa Nama'
    });
    setIsDeleting(true);
  };

  const confirmDelete = () => {
    if (deletingUser) {
      deleteUser(deletingUser.id);
      setIsDeleting(false);
      setDeletingUser(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white w-full">
      <header className="h-[73px] px-4 md:px-6 bg-white border-b border-slate-200 flex items-center shrink-0">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="md:hidden mr-3 p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-3 truncate">
          <Users className="w-5 h-5 text-slate-500 hidden sm:block" />
          Manajemen User
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 w-full">
        <div className="w-full space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-slate-600">
              Kelola peran dan akses pengguna aplikasi Elvi.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  placeholder="Cari user..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-full sm:w-64"
                />
              </div>
              <div className="relative">
                <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="pl-9 pr-8 py-2 border border-slate-200 rounded-lg text-sm appearance-none bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-full sm:w-auto cursor-pointer"
                >
                  <option value="all">Semua Role</option>
                  <option value="admin">Admin</option>
                  <option value="guru">Guru</option>
                  <option value="siswa">Siswa</option>
                  <option value="guest">Guest</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden w-full">
            {error && (
              <div className="p-4 m-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm">
                {error}
              </div>
            )}

            {isLoading ? (
              <div className="flex justify-center p-12">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 w-16 text-center">No.</th>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedUsers.map((user, index) => (
                      <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-center font-medium text-slate-500">
                          {(currentPage - 1) * itemsPerPage + index + 1}
                        </td>
                        <td className="px-6 py-4 flex items-center gap-3">
                          <img 
                            src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.email}`} 
                            alt="Avatar" 
                            className="w-8 h-8 rounded-full bg-slate-200 border border-slate-200" 
                          />
                          <span className="font-medium text-slate-800">{user.full_name || 'Tanpa Nama'}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{user.email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                            user.role === 'admin' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            user.role === 'guru' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            user.role === 'siswa' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-slate-50 text-slate-700 border-slate-200'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEditClick(user)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
                              title="Edit Role"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(user)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
                              title="Hapus Pengguna"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                          Tidak ada data pengguna yang ditemukan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            
            {!isLoading && filteredUsers.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={Math.ceil(filteredUsers.length / itemsPerPage)}
                totalItems={filteredUsers.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        </div>
      </div>

      {/* Edit Role Modal */}
      {editingUser && !isConfirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setEditingUser(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 overflow-hidden transform transition-all">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold text-slate-900">Edit Role User</h3>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-sm font-medium text-slate-700">{editingUser.name}</p>
              <p className="text-xs text-slate-500">{editingUser.email}</p>
            </div>

            <div className="space-y-3 mb-6">
              <label className="text-sm font-medium text-slate-700 block">Pilih Role Baru:</label>
              <div className="grid grid-cols-2 gap-2">
                {['admin', 'guru', 'siswa', 'guest'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setSelectedNewRole(r)}
                    className={`px-3 py-2 border rounded-lg text-sm font-medium capitalize flex items-center justify-center gap-2 transition-colors ${
                      selectedNewRole === r 
                        ? 'bg-blue-50 border-blue-500 text-blue-700' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {selectedNewRole === r && <Check className="w-4 h-4" />}
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Batal
              </button>
              <button 
                onClick={handleSaveClick}
                disabled={selectedNewRole === editingUser.currentRole}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal - Update Role */}
      <ConfirmationModal
        isOpen={isConfirming}
        title="Konfirmasi Perubahan Role"
        message={`Apakah Anda yakin ingin mengubah role untuk ${editingUser?.name} dari ${editingUser?.currentRole} menjadi ${selectedNewRole}?`}
        confirmText="Ya, Ubah Role"
        cancelText="Batal"
        type="warning"
        onConfirm={confirmRoleUpdate}
        onCancel={() => setIsConfirming(false)}
      />

      {/* Confirmation Modal - Delete User */}
      <ConfirmationModal
        isOpen={isDeleting}
        title="Hapus Pengguna Permanen"
        message={`Apakah Anda yakin ingin menghapus ${deletingUser?.name} (${deletingUser?.email}) secara permanen? Semua data dan akses login pengguna ini akan hilang dan tidak dapat dikembalikan.`}
        confirmText="Ya, Hapus Permanen"
        cancelText="Batal"
        type="danger"
        onConfirm={confirmDelete}
        onCancel={() => {
          setIsDeleting(false);
          setDeletingUser(null);
        }}
      />
    </div>
  );
}
