import { Building2, Users, GraduationCap } from 'lucide-react';

export type TabCategory = 'umum' | 'tendik' | 'siswa';

interface DocumentCategoryTabsProps {
  activeTab: TabCategory;
  setActiveTab: (tab: TabCategory) => void;
}

export const CATEGORY_TABS = [
  { id: 'umum', label: 'Umum', icon: Building2 },
  { id: 'tendik', label: 'Tendik', icon: Users },
  { id: 'siswa', label: 'Siswa', icon: GraduationCap },
];

export default function DocumentCategoryTabs({ activeTab, setActiveTab }: DocumentCategoryTabsProps) {
  return (
    <div className="px-4 md:px-6 pt-2 pb-0 border-b border-slate-200 bg-slate-50/50 w-full">
      <div className="flex w-full">
        {CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabCategory)}
              className={`
                flex-1 flex items-center justify-center gap-2 px-2 py-3 text-sm font-medium border-b-2 transition-colors
                ${isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }
              `}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
