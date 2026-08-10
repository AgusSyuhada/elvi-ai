import { Outlet } from 'react-router-dom';
import AdminSidebar from '../../components/ui/AdminSidebar';

export default function AdminLayout() {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
