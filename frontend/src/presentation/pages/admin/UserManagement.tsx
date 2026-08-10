import { Users } from 'lucide-react';
import { useUserList } from '../../../use-cases/admin/useUserList';

export default function UserManagement() {
  const { users, isLoading, error, updateRole } = useUserList();

  const handleRoleChange = (userId: string, currentRole: string, newRole: string) => {
    if (currentRole !== newRole) {
      if (confirm(`Apakah Anda yakin ingin mengubah role user ini menjadi ${newRole}?`)) {
        updateRole(userId, newRole);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="h-[73px] px-6 bg-white border-b border-slate-200 flex items-center shrink-0">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-3">
          <Users className="w-5 h-5 text-slate-500" />
          Manajemen User
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <p className="text-slate-600">
            Kelola peran dan akses pengguna aplikasi Elvi-ai.
          </p>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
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
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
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
                          <select
                            className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block w-full p-2 outline-none transition-all"
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, user.role, e.target.value)}
                          >
                            <option value="admin">Admin</option>
                            <option value="guru">Guru</option>
                            <option value="siswa">Siswa</option>
                            <option value="guest">Guest</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                          Tidak ada data pengguna.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
