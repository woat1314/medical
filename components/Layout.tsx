import React from 'react';
import { LucideIcon, LayoutDashboard, Pill, Users, Settings, Activity } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const navItems: { id: string; label: string; icon: LucideIcon }[] = [
    { id: 'dashboard', label: '总览 (Dashboard)', icon: LayoutDashboard },
    { id: 'inventory', label: '虚拟药箱 (Inventory)', icon: Pill },
    { id: 'family', label: '亲情代购 (Family)', icon: Users },
    { id: 'health', label: '健康分析 (Analysis)', icon: Activity },
    { id: 'settings', label: '设置 (Settings)', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 fixed h-full z-10">
        <div className="p-6 flex items-center space-x-2 border-b border-slate-100">
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
            <Pill className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-teal-700 tracking-tight">MediFlow</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-teal-50 text-teal-700 font-medium shadow-sm ring-1 ring-teal-200'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-teal-600' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl p-4 text-white shadow-lg shadow-teal-500/20">
            <p className="text-xs font-medium opacity-80 mb-1">当前用户</p>
            <p className="font-bold">张建国</p>
            <p className="text-xs mt-2 opacity-90">VIP 会员 | 免密支付已开通</p>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white z-20 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
           <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
            <Pill className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-teal-700">MediFlow</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-slate-200 flex justify-around p-2 z-20 pb-safe">
        {navItems.slice(0, 4).map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center p-2 ${
              activeTab === item.id ? 'text-teal-600' : 'text-slate-400'
            }`}
          >
            <item.icon className="w-6 h-6 mb-1" />
            <span className="text-[10px] font-medium">{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
