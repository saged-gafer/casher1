import React from 'react';
import { 
  Package, 
  BarChart3, 
  DollarSign, 
  ShoppingCart, 
  Users,
  AlertCircle,
  Truck
} from 'lucide-react';
import { useApp, TabType } from '../context/AppContext';

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, currentUser, lowStockCount, cart } = useApp();

  const isManager = currentUser?.role === 'manager';

  // If employee, they only have access to POS
  if (!isManager) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-2.5 px-4 z-20 shadow-lg sm:hidden">
        <div className="flex items-center justify-between text-xs text-slate-500 font-semibold max-w-md mx-auto">
          <div className="flex items-center gap-2 text-emerald-700 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>نقطة بيع نشطة (كاشير)</span>
          </div>
          {cart.length > 0 && (
            <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
              {cart.length} أصناف بالسلة
            </span>
          )}
        </div>
      </div>
    );
  }

  const tabs: { id: TabType; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'pos', label: 'الكاشير', icon: ShoppingCart, badge: cart.length > 0 ? cart.length : undefined },
    { id: 'inventory', label: 'المخزن', icon: Package, badge: lowStockCount > 0 ? lowStockCount : undefined },
    { id: 'sales', label: 'المبيعات', icon: BarChart3 },
    { id: 'profit_loss', label: 'الأرباح', icon: DollarSign },
    { id: 'shipping', label: 'الشحن', icon: Truck },
    { id: 'hr', label: 'الموظفين', icon: Users },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 py-1.5 px-2 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          const Icon = tab.icon;
          const isPOS = tab.id === 'pos';

          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all relative ${
                isActive
                  ? 'text-emerald-700 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              {/* Special styling for POS tab */}
              {isPOS ? (
                <div className={`p-2 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200 -translate-y-1' 
                    : 'bg-emerald-50 text-emerald-700'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
              ) : (
                <div className={`p-1.5 rounded-xl transition ${isActive ? 'bg-emerald-50 text-emerald-700' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
              )}

              <span className={`text-[11px] mt-0.5 tracking-tight ${isActive ? 'font-extrabold text-emerald-700' : ''}`}>
                {tab.label}
              </span>

              {/* Badge */}
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={`absolute top-0 right-1 min-w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center px-1 text-white shadow ${
                  tab.id === 'inventory' ? 'bg-rose-600 animate-pulse-subtle' : 'bg-emerald-600'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
