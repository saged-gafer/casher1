import React, { useState, useEffect } from 'react';
import { 
  Store, 
  User, 
  Clock, 
  Bell, 
  LogOut, 
  MessageSquarePlus, 
  Download, 
  Upload, 
  Database, 
  RefreshCw, 
  FileSpreadsheet, 
  ShieldCheck, 
  AlertTriangle,
  Smartphone,
  DollarSign
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToCSV, storage } from '../utils/storage';
import { MobileInstallModal } from './MobileInstallModal';

export const Navbar: React.FC = () => {
  const {
    settings,
    currentUser,
    activeShift,
    logout,
    currentTab,
    setCurrentTab,
    lowStockProducts,
    lowStockCount,
    setShowEmployeeNoteModal,
    resetToDemoData,
    importBackup,
    invoices,
    expenses,
    employees,
    notes,
    replyToNote,
  } = useApp();

  const [shiftDuration, setShiftDuration] = useState<string>('');
  const [showNotificationsMenu, setShowNotificationsMenu] = useState<boolean>(false);
  const [showDataMenu, setShowDataMenu] = useState<boolean>(false);
  const [showMobileModal, setShowMobileModal] = useState<boolean>(false);

  const unreadNotes = notes.filter(n => n.status === 'unread');
  const totalAlertsCount = lowStockCount + (currentUser?.role === 'manager' ? unreadNotes.length : 0);

  // Live clock-in timer
  useEffect(() => {
    if (!activeShift) {
      setShiftDuration('');
      return;
    }

    const updateTimer = () => {
      const start = new Date(activeShift.clockIn).getTime();
      const now = Date.now();
      const diffMs = Math.max(0, now - start);
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      if (hours > 0) {
        setShiftDuration(`${hours} س و ${mins} د`);
      } else {
        setShiftDuration(`${mins} دقيقة`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [activeShift]);

  // Export Sales Report to CSV
  const handleExportSalesCSV = () => {
    const headers = ['رقم الفاتورة', 'التاريخ والوقت', 'الكاشير', 'عدد الأصناف', 'المجموع الفرعي', 'الخصم', 'الإجمالي الصافي', 'طريقة الدفع', 'الحالة'];
    const rows = invoices.map(inv => [
      inv.invoiceNumber,
      new Date(inv.date).toLocaleString('ar-EG'),
      inv.employeeName,
      inv.items.length,
      inv.subtotal,
      inv.discount,
      inv.total,
      inv.paymentMethod === 'cash' ? 'نقدي' : inv.paymentMethod === 'card' ? 'بطاقة' : 'إنستاباي',
      inv.status === 'completed' ? 'مكتملة' : 'مرتجعة'
    ]);
    exportToCSV(`تقرير_المبيعات_${new Date().toISOString().split('T')[0]}`, headers, rows);
    setShowDataMenu(false);
  };

  // Export Academic P&L CSV
  const handleExportPLCSV = () => {
    const totalSales = invoices.filter(i => i.status === 'completed').reduce((s, i) => s + i.total, 0);
    const totalCOGS = invoices.filter(i => i.status === 'completed').reduce((s, i) => s + i.items.reduce((sum, item) => sum + item.totalCost, 0), 0);
    const grossProfit = totalSales - totalCOGS;
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalSalaries = employees.reduce((s, e) => s + (e.salaryAmount || 0), 0);
    const totalOperatingExpenses = totalExpenses + totalSalaries;
    const netProfit = grossProfit - totalOperatingExpenses;

    const headers = ['البند المحاسبي', 'القيمة بالجنيه'];
    const rows = [
      ['إجمالي المبيعات (Gross Sales)', totalSales],
      ['(-) تكلفة البضاعة المباعة (COGS)', totalCOGS],
      ['(=) مجمل الربح (Gross Profit)', grossProfit],
      ['(-) المصروفات التشغيلية الخارجية', totalExpenses],
      ['(-) رواتب الموظفين', totalSalaries],
      ['(=) إجمالي المصروفات التشغيلية', totalOperatingExpenses],
      ['(=) صافي الربح / الخسارة (Net Profit)', netProfit],
    ];
    exportToCSV(`قائمة_الدخل_المحاسبية_${new Date().toISOString().split('T')[0]}`, headers, rows);
    setShowDataMenu(false);
  };

  // Backup JSON download
  const handleDownloadBackup = () => {
    const json = storage.exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `نسخة_احتياطية_كاشير_برو_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    setShowDataMenu(false);
  };

  // Import JSON backup
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = importBackup(content);
        if (ok) {
          alert('تم استرجاع النسخة الاحتياطية بنجاح!');
        } else {
          alert('خطأ: الملف المرفوع غير متوافق أو تالف');
        }
      }
    };
    reader.readAsText(file);
    setShowDataMenu(false);
  };

  const localIpUrl = `http://192.168.0.147:3000`;

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between">
          
          {/* Brand & Store Name */}
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-200">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-extrabold text-base sm:text-lg text-slate-800 tracking-tight leading-tight flex items-center gap-1.5">
                <span>{settings?.storeName || 'كاشير برو الذكي'}</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full border border-emerald-200">
                  PRO
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                نظام نقاط البيع والمخزون والمحاسبة المالية
              </p>
            </div>
          </div>

          {/* Center / User & Shift Status */}
          <div className="flex items-center space-x-2 sm:space-x-3 space-x-reverse">
            
            {/* Install on Mobile Button */}
            <button
              onClick={() => setShowMobileModal(true)}
              className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-2.5 py-1.5 rounded-xl text-xs transition shadow-sm active:scale-95"
              title="تشغيل وتثبيت التطبيق على الموبايل"
            >
              <Smartphone className="w-4 h-4 text-emerald-600" />
              <span className="hidden md:inline">تثبيت على الهاتف</span>
            </button>

            {currentUser && (
              <div className="flex items-center bg-slate-100/80 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-700 flex items-center justify-center ml-2">
                  {currentUser.role === 'manager' ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <User className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1">
                    <span>{currentUser.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                      currentUser.role === 'manager' ? 'bg-emerald-500 text-white' : 'bg-blue-500 text-white'
                    }`}>
                      {currentUser.role === 'manager' ? 'المدير' : 'كاشير'}
                    </span>
                  </div>
                  {activeShift && (
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-emerald-600" />
                      <span>الوردية: {shiftDuration || 'جارِ البدء'}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Employee Quick Note Button (Only visible for Employee or quick access) */}
            {currentUser?.role === 'employee' && (
              <button
                onClick={() => setShowEmployeeNoteModal(true)}
                className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-sm active:scale-95"
                title="إرسال ملاحظة أو طلب للمدير"
              >
                <MessageSquarePlus className="w-4 h-4 text-amber-600" />
                <span className="hidden sm:inline">ملاحظة للمدير</span>
              </button>
            )}

            {/* Notifications Alert Bell (Low stock + Manager messages) */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationsMenu(!showNotificationsMenu)}
                className={`relative p-2 rounded-xl transition ${
                  totalAlertsCount > 0 
                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' 
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
                title="مركز الإشعارات والتنبيهات"
              >
                <Bell className="w-5 h-5" />
                {totalAlertsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-extrabold text-[10px] min-w-4 h-4 rounded-full flex items-center justify-center px-1 animate-pulse shadow-sm">
                    {totalAlertsCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotificationsMenu && (
                <div className="absolute left-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 px-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5 font-bold text-sm text-slate-800">
                      <Bell className="w-4 h-4 text-emerald-600" />
                      <span>مركز التنبيهات والإشعارات ({totalAlertsCount})</span>
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto space-y-3">
                    {/* 1. Employee Notes for Manager */}
                    {currentUser?.role === 'manager' && unreadNotes.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-amber-800 bg-amber-50 px-2 py-1 rounded-lg">
                          <span className="flex items-center gap-1">
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                            <span>رسائل وملاحظات الموظفين ({unreadNotes.length})</span>
                          </span>
                          <button
                            onClick={() => {
                              setCurrentTab('hr');
                              setShowNotificationsMenu(false);
                            }}
                            className="text-[10px] text-amber-700 underline font-bold"
                          >
                            عرض بالقسم
                          </button>
                        </div>
                        {unreadNotes.map(n => (
                          <div
                            key={n.id}
                            className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-slate-800">{n.employeeName}</span>
                              <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                                {n.categoryLabel}
                              </span>
                            </div>
                            <p className="text-slate-700 font-medium text-[11px]">{n.message}</p>
                            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-amber-100">
                              <span>{new Date(n.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                              <button
                                onClick={() => replyToNote(n.id, 'تم الاطلاع وجارِ المتابعة', 'read')}
                                className="text-emerald-700 font-bold hover:underline"
                              >
                                تعليم كمقروء ✓
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 2. Low Stock Alerts */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-rose-800 bg-rose-50 px-2 py-1 rounded-lg">
                        <span className="flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>نواقص المخزون ({lowStockCount})</span>
                        </span>
                        {currentUser?.role === 'manager' && (
                          <button
                            onClick={() => {
                              setCurrentTab('inventory');
                              setShowNotificationsMenu(false);
                            }}
                            className="text-[10px] text-rose-700 underline font-bold"
                          >
                            المخزن &larr;
                          </button>
                        )}
                      </div>

                      {lowStockCount === 0 ? (
                        <div className="text-center py-2 text-slate-400 text-xs font-medium">
                          المخزون متوفر بالكامل ولا توجد نواقص 👍
                        </div>
                      ) : (
                        lowStockProducts.map(prod => (
                          <div
                            key={prod.id}
                            className="flex items-center justify-between p-2 rounded-xl bg-rose-50/70 border border-rose-100 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-800">{prod.name}</div>
                              <div className="text-[11px] text-rose-600 font-medium">
                                المتبقي: {prod.currentStock} {prod.unitType === 'kg' ? 'كجم' : 'قطعة'} (الحد: {prod.minStockThreshold})
                              </div>
                            </div>
                            <span className="bg-rose-200 text-rose-800 font-bold px-2 py-0.5 rounded text-[10px]">
                              ناقص
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    {totalAlertsCount === 0 && (
                      <div className="text-center py-4 text-slate-400 text-xs font-semibold">
                        لا توجد أي إشعارات جديدة حالياً 🎉
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Backup / Export Menu (Manager Only) */}
            {currentUser?.role === 'manager' && (
              <div className="relative">
                <button
                  onClick={() => setShowDataMenu(!showDataMenu)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                  title="إدارة البيانات والنسخ الاحتياطي"
                >
                  <Database className="w-5 h-5" />
                </button>

                {showDataMenu && (
                  <div className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 px-2 z-50 text-xs">
                    <div className="font-bold text-slate-400 px-3 py-1 text-[11px]">
                      النسخ الاحتياطي والتقارير
                    </div>
                    <button
                      onClick={handleExportSalesCSV}
                      className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition text-right font-medium"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      <span>تصدير المبيعات (Excel/CSV)</span>
                    </button>
                    <button
                      onClick={handleExportPLCSV}
                      className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition text-right font-medium"
                    >
                      <DollarSign className="w-4 h-4 text-teal-600" />
                      <span>تصدير قائمة الدخل (P&L)</span>
                    </button>
                    <button
                      onClick={handleDownloadBackup}
                      className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition text-right font-medium"
                    >
                      <Download className="w-4 h-4 text-blue-600" />
                      <span>تحميل نسخة احتياطية (JSON)</span>
                    </button>
                    <label className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition text-right font-medium cursor-pointer">
                      <Upload className="w-4 h-4 text-purple-600" />
                      <span>استرجاع نسخة احتياطية</span>
                      <input
                        type="file"
                        accept=".json"
                        className="hidden"
                        onChange={handleImportFile}
                      />
                    </label>
                    <div className="border-t border-slate-100 my-1"></div>
                    <button
                      onClick={() => {
                        if (confirm('هل تريد استعادة البيانات التجريبية الغنية؟ سيتم تحديث المنتجات والفواتير والموظفين للتجربة.')) {
                          resetToDemoData();
                          setShowDataMenu(false);
                        }
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-amber-700 hover:bg-amber-50 rounded-xl transition text-right font-medium"
                    >
                      <RefreshCw className="w-4 h-4 text-amber-600" />
                      <span>إعادة تحميل البيانات التجريبية</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Logout / Shift End */}
            <button
              onClick={logout}
              className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-sm active:scale-95"
              title="تقفيل الوردية وتسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">إنهاء الوردية</span>
            </button>

          </div>
        </div>
      </header>

      {/* Mobile Install Instructions Modal */}
      <MobileInstallModal
        isOpen={showMobileModal}
        onClose={() => setShowMobileModal(false)}
        localIpUrl={localIpUrl}
      />
    </>
  );
};
