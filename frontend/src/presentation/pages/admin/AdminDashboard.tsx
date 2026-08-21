import { LayoutDashboard, Users, Database, Globe, TrendingUp, Loader2, Menu } from 'lucide-react';
import { useDashboardStats } from '../../../use-cases/admin/useDashboardStats';
import { useOutletContext } from 'react-router-dom';
import type { AdminOutletContext } from './index';

export default function AdminDashboard() {
  const { stats: realStats, isLoading } = useDashboardStats();
  const { setIsSidebarOpen } = useOutletContext<AdminOutletContext>();

  // Map real data to UI cards
  const stats = [
    { label: 'Total Pengguna', value: realStats?.totalUsers ?? '-', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100', trend: 'Auto' },
    { label: 'Dokumen AI', value: realStats?.totalDocuments ?? '-', icon: Database, color: 'text-indigo-600', bg: 'bg-indigo-100', trend: 'Auto' },
    { label: 'Website Tersinkron', value: realStats?.totalWebsites ?? '-', icon: Globe, color: 'text-emerald-600', bg: 'bg-emerald-100', trend: 'Auto' },
  ];

  const chartData = realStats?.chartData || [];

  const maxChartValue = Math.max(...chartData.map(d => Math.max(d.users, d.docs)));

  return (
    <div className="flex flex-col h-full bg-slate-50 w-full">
      <header className="h-[73px] px-4 md:px-6 bg-white border-b border-slate-200 flex items-center shrink-0">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="md:hidden mr-3 p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-3 truncate">
          <LayoutDashboard className="w-5 h-5 text-slate-500 hidden sm:block" />
          Dashboard Admin
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 w-full">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : (
        <div className="w-full space-y-6 max-w-7xl mx-auto">
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 w-full">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center shrink-0`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium bg-emerald-50 px-2 py-1 rounded-full">
                      <TrendingUp className="w-3 h-3" />
                      {stat.trend}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
                    <p className="text-slate-500 text-sm font-medium mt-1">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chart Area */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm w-full">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Pertumbuhan Data AI</h3>
                <p className="text-slate-500 text-sm">Statistik pengguna dan dokumen 7 bulan terakhir</p>
              </div>
              <div className="flex gap-4 text-sm font-medium">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-slate-600">Pengguna</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-400"></div>
                  <span className="text-slate-600">Dokumen</span>
                </div>
              </div>
            </div>

            {/* Simple CSS Bar Chart */}
            <div className="h-72 w-full flex items-end gap-2 md:gap-6 pt-6 border-b border-slate-100 pb-2 relative">
              {/* Y-axis labels (Mock) */}
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-slate-400 pb-8 pr-4">
                <span>{maxChartValue}</span>
                <span>{Math.round(maxChartValue * 0.75)}</span>
                <span>{Math.round(maxChartValue * 0.5)}</span>
                <span>{Math.round(maxChartValue * 0.25)}</span>
                <span>0</span>
              </div>
              
              <div className="ml-10 flex-1 flex items-end justify-between h-full relative">
                {chartData.map((data, idx) => {
                  const userHeight = (data.users / maxChartValue) * 100;
                  const docHeight = (data.docs / maxChartValue) * 100;
                  
                  return (
                    <div key={idx} className="flex flex-col items-center flex-1 group">
                      <div className="flex items-end gap-1 md:gap-2 w-full justify-center h-full pb-2">
                        <div 
                          className="w-1/3 md:w-8 bg-blue-500 rounded-t-sm group-hover:opacity-80 transition-opacity relative"
                          style={{ height: `${userHeight}%` }}
                        >
                          <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded shadow-lg whitespace-nowrap z-10 transition-opacity">
                            {data.users} Pengguna
                          </div>
                        </div>
                        <div 
                          className="w-1/3 md:w-8 bg-indigo-400 rounded-t-sm group-hover:opacity-80 transition-opacity relative"
                          style={{ height: `${docHeight}%` }}
                        >
                          <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded shadow-lg whitespace-nowrap z-10 transition-opacity">
                            {data.docs} Dokumen
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-500 mt-2">{data.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

