import React, { useState, useMemo } from 'react';
import { 
  Truck, 
  Coins, 
  Calendar, 
  Plus, 
  FileSpreadsheet, 
  TrendingUp, 
  ArrowUpRight, 
  Receipt, 
  Clock, 
  User, 
  Trash2, 
  CheckCircle,
  AlertCircle,
  Wallet,
  DollarSign
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToCSV } from '../utils/storage';

export const ShippingTab: React.FC = () => {
  const { 
    shippingRecords, 
    shippingDeposits, 
    addShippingDeposit, 
    deleteShippingDeposit,
    settings 
  } = useApp();

  const [periodFilter, setPeriodFilter] = useState<'today' | 'week' | 'month' | 'all'>('month');
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositNotes, setDepositNotes] = useState('');
  const [depositError, setDepositError] = useState('');

  const currency = settings?.currency || 'ج.م';

  // Filter shipping records by selected period
  const filteredRecords = useMemo(() => {
    const now = new Date();
    return shippingRecords.filter(rec => {
      const recDate = new Date(rec.date);
      if (periodFilter === 'today') {
        return recDate.toDateString() === now.toDateString();
      }
      if (periodFilter === 'week') {
        const diffDays = (now.getTime() - recDate.getTime()) / (1000 * 3600 * 24);
        return diffDays <= 7;
      }
      if (periodFilter === 'month') {
        return recDate.getMonth() === now.getMonth() && recDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [shippingRecords, periodFilter]);

  // Overall Financial Calculations
  const totalCapitalDeposited = useMemo(() => {
    return shippingDeposits.reduce((sum, d) => sum + d.amount, 0);
  }, [shippingDeposits]);

  const totalAllTimeShipped = useMemo(() => {
    return shippingRecords
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + r.amount, 0);
  }, [shippingRecords]);

  // Period specific shipped total
  const periodShippedTotal = useMemo(() => {
    return filteredRecords
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + r.amount, 0);
  }, [filteredRecords]);

  // Remaining Balance from Capital
  const remainingCapitalBalance = totalCapitalDeposited - totalAllTimeShipped;
  const utilizationPercentage = totalCapitalDeposited > 0 
    ? Math.min(100, Math.round((totalAllTimeShipped / totalCapitalDeposited) * 100))
    : 0;

  // Handle Save Deposit
  const handleSaveDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (!amt || amt <= 0) {
      setDepositError('يرجى إدخال مبلغ صحيح لرأس المال');
      return;
    }
    addShippingDeposit(amt, depositNotes.trim());
    setIsDepositModalOpen(false);
    setDepositAmount('');
    setDepositNotes('');
    setDepositError('');
  };

  // Export Shipping Report to CSV
  const handleExportCSV = () => {
    const headers = ['رقم الفاتورة', 'التاريخ والوقت', 'الكاشير', 'قيمة الشحن', 'الملاحظات / العنوان', 'الحالة'];
    const rows = filteredRecords.map(r => [
      r.invoiceNumber,
      new Date(r.date).toLocaleString('ar-EG'),
      r.cashierName,
      r.amount,
      r.notes || 'خدمة شحن وتوصيل',
      r.status === 'completed' ? 'مكتمل' : 'مرتجع'
    ]);
    exportToCSV(`تقرير_عمليات_الشحن_${periodFilter}_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="pb-24 pt-3 px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-md shadow-teal-200">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-1.5">
                <span>خانة الشحن ومحفظة رأس المال</span>
                <span className="text-[10px] bg-teal-100 text-teal-800 font-extrabold px-2 py-0.5 rounded-full border border-teal-200">
                  خاص بالإدارة فقط 🔒
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                متابعة حركة الشحن والتوصيل، رأس مال المحفظة، وحساب المبالغ المشحونة (يومي، أسبوعي، شهري)
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
            title="تصدير تقرير الشحن إكسيل"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">تصدير تقرير (Excel)</span>
          </button>

          <button
            onClick={() => setIsDepositModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-md shadow-teal-200 transition flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>إيداع رأس مال للشحن</span>
          </button>
        </div>
      </div>

      {/* Hero Financial Wallet Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        
        {/* Total Capital Deposited */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-teal-600" />
              <span>إجمالي رأس مال الشحن المودع</span>
            </span>
            <span className="text-[10px] bg-teal-50 text-teal-700 font-extrabold px-1.5 py-0.5 rounded">
              {shippingDeposits.length} إيداعات
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {totalCapitalDeposited.toLocaleString('ar-EG')} <span className="text-xs font-bold text-slate-500">{currency}</span>
          </div>
          <div className="text-[10px] text-slate-400 font-medium">
            المبالغ التي تم رصدها بواسطة الإدارة لتغطية خدمات الشحن
          </div>
        </div>

        {/* Total Shipped Amount (اتشحن بكام) */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-600" />
              <span>إجمالي ما تم شحنه (اتشحن بكام)</span>
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded">
              {shippingRecords.filter(r => r.status === 'completed').length} عملية
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-700">
            {totalAllTimeShipped.toLocaleString('ar-EG')} <span className="text-xs font-bold text-slate-500">{currency}</span>
          </div>
          <div className="text-[10px] text-slate-400 font-medium">
            شحن مستهلك بنسبة: <b className="text-emerald-700 font-bold">{utilizationPercentage}%</b> من رأس المال
          </div>
        </div>

        {/* Remaining Capital Balance */}
        <div className={`p-4 rounded-2xl border shadow-sm space-y-2 ${
          remainingCapitalBalance >= 0 
            ? 'bg-gradient-to-br from-teal-50 to-emerald-50 border-teal-200 text-teal-950'
            : 'bg-rose-50 border-rose-200 text-rose-950'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-teal-700" />
              <span>الرصيد المتبقي من رأس مال الشحن</span>
            </span>
            <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
              remainingCapitalBalance >= 0 ? 'bg-teal-200 text-teal-900' : 'bg-rose-200 text-rose-900'
            }`}>
              {remainingCapitalBalance >= 0 ? 'متبقي بالمحفظة' : 'تجاوز رأس المال'}
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black">
            {remainingCapitalBalance.toLocaleString('ar-EG')} <span className="text-xs font-bold">{currency}</span>
          </div>
          <div className="text-[10px] opacity-80 font-medium">
            {remainingCapitalBalance >= 0 
              ? 'رصيدك كافي ومتاح لمزيد من عمليات الشحن والتوصيل'
              : 'يرجى إيداع مبالغ إضافية لتغطية مصاريف الشحن المتزايدة'}
          </div>
        </div>

      </div>

      {/* Time-Based Analytics Bar (يوم، أسبوع، شهر، كل الأوقات) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-teal-600" />
            <h3 className="font-extrabold text-sm text-slate-800">
              حساب مبالغ الشحن حسب الفترة الزمنية (اتشحن بكام خلال الفترة):
            </h3>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setPeriodFilter('today')}
              className={`px-3 py-1.5 rounded-lg transition ${
                periodFilter === 'today' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              اليوم
            </button>
            <button
              onClick={() => setPeriodFilter('week')}
              className={`px-3 py-1.5 rounded-lg transition ${
                periodFilter === 'week' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              هذا الأسبوع
            </button>
            <button
              onClick={() => setPeriodFilter('month')}
              className={`px-3 py-1.5 rounded-lg transition ${
                periodFilter === 'month' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              هذا الشهر
            </button>
            <button
              onClick={() => setPeriodFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                periodFilter === 'all' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              كل الأوقات
            </button>
          </div>
        </div>

        {/* Selected Period Live Badge */}
        <div className="bg-teal-50 border border-teal-200 p-3 rounded-2xl flex items-center justify-between">
          <div className="text-xs text-teal-900 font-bold">
            إجمالي ما تم شحنه خلال (
            {periodFilter === 'today' ? 'اليوم' : periodFilter === 'week' ? 'هذا الأسبوع' : periodFilter === 'month' ? 'هذا الشهر' : 'جميع الأوقات'}
            ):
          </div>
          <div className="text-lg sm:text-xl font-black text-teal-900">
            {periodShippedTotal.toLocaleString('ar-EG')} {currency}
            <span className="text-xs font-bold text-teal-700 mr-2">
              ({filteredRecords.filter(r => r.status === 'completed').length} طلب شحن)
            </span>
          </div>
        </div>
      </div>

      {/* Main Tables Grid: Shipping Transactions & Capital Deposits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Shipping Transactions Table (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-600" />
              <h3 className="font-extrabold text-sm text-slate-800">
                سجل عمليات الشحن بالفواتير ({filteredRecords.length})
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-semibold">
              مضافة تلقائياً من شاشة البيع
            </span>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs font-semibold">
              لا توجد عمليات شحن مسجلة خلال هذه الفترة
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">رقم الفاتورة</th>
                    <th className="py-2.5 px-3">التاريخ والوقت</th>
                    <th className="py-2.5 px-3">الكاشير</th>
                    <th className="py-2.5 px-3">قيمة الشحن</th>
                    <th className="py-2.5 px-3">ملاحظات / العنوان</th>
                    <th className="py-2.5 px-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{rec.invoiceNumber}</td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {new Date(rec.date).toLocaleDateString('ar-EG')} - {new Date(rec.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{rec.cashierName}</td>
                      <td className="py-2.5 px-3 font-black text-teal-700">
                        {rec.amount} {currency}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 max-w-[200px] truncate">
                        {rec.notes || 'خدمة توصيل'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rec.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {rec.status === 'completed' ? 'مكتمل' : 'مرتجع'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Capital Deposits Ledger (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-teal-600" />
              <h3 className="font-extrabold text-sm text-slate-800">
                سجل إيداعات رأس المال ({shippingDeposits.length})
              </h3>
            </div>
            <button
              onClick={() => setIsDepositModalOpen(true)}
              className="text-xs font-bold text-teal-700 hover:underline"
            >
              + إيداع جديد
            </button>
          </div>

          {shippingDeposits.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-semibold">
              لم يتم تسجيل أي إيداعات لرأس مال الشحن بعد
            </div>
          ) : (
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {shippingDeposits.map((dep) => (
                <div key={dep.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-emerald-700 text-sm">
                      +{dep.amount.toLocaleString('ar-EG')} {currency}
                    </span>
                    <button
                      onClick={() => {
                        if (confirm(`هل تريد حذف إيداع رأس المال بمبلغ ${dep.amount} ${currency}؟`)) {
                          deleteShippingDeposit(dep.id);
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 transition"
                      title="حذف الإيداع"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium">{dep.notes || 'إيداع رأس مال الشحن'}</p>
                  <div className="flex justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                    <span>التاريخ: {dep.date}</span>
                    <span>بواسطة: {dep.addedBy}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Add Capital Deposit Modal */}
      {isDepositModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  إيداع رأس مال جديد لمحفظة الشحن
                </h3>
              </div>
              <button
                onClick={() => setIsDepositModalOpen(false)}
                className="p-1 rounded text-teal-100 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDeposit} className="p-5 space-y-4">
              {depositError && (
                <div className="bg-rose-50 text-rose-700 text-xs font-bold p-2.5 rounded-xl border border-rose-200">
                  {depositError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  مبلغ رأس المال المودع ({currency}) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="مثال: 5000"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-4 py-2.5 text-base font-black rounded-xl border border-slate-300 text-left dir-ltr focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ملاحظات أو سبب الإيداع (اختياري)
                </label>
                <textarea
                  rows={3}
                  placeholder="مثال: تغطية تكلفة مناديب التوصيل لهذا الشهر أو رأس مال المحفظة"
                  value={depositNotes}
                  onChange={(e) => setDepositNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsDepositModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow transition"
                >
                  تأكيد الإيداع في المحفظة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
