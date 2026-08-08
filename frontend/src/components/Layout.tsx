import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <Outlet />
    </div>
  );
}
