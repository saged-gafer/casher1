import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Receipt, 
  Zap, 
  Home, 
  Wrench, 
  Truck, 
  Coffee, 
  Layers, 
  Trash2, 
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  PieChart
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Expense, ExpenseCategory } from '../types';

export const ProfitLossTab: React.FC = () => {
  const { invoices, expenses, employees, addExpense, deleteExpense, settings } = useApp();

  const [datePeriod, setDatePeriod] = useState<'all' | 'month' | 'today'>('all');
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // New Expense Form State
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('electricity');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
  const [expDescription, setExpDescription] = useState('');
  const [formError, setFormError] = useState('');

  const currency = settings?.currency || 'ج.م';

  const categoryLabels: Record<ExpenseCategory, { label: string; icon: React.FC<{ className?: string }> }> = {
    electricity: { label: 'كهرباء ومرافق', icon: Zap },
    rent: { label: 'إيجار المحل', icon: Home },
    maintenance: { label: 'صيانة ونظافة', icon: Wrench },
    shipping: { label: 'نقل وشحن بضائع', icon: Truck },
    hospitality: { label: 'ضيافة وبوفيه', icon: Coffee },
    utilities: { label: 'إنترنت ومصاريف بنكية', icon: Layers },
    other: { label: 'مصروفات متنوعة', icon: DollarSign },
  };

  // Filter invoices and expenses by datePeriod
  const { filteredInvoices, filteredExpenses } = useMemo(() => {
    const now = new Date();
    const invs = invoices.filter(inv => {
      const d = new Date(inv.date);
      if (datePeriod === 'today') return d.toDateString() === now.toDateString();
      if (datePeriod === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      return true;
    });

    const exps = expenses.filter(e => {
      const d = new Date(e.date);
      if (datePeriod === 'today') return d.toDateString() === now.toDateString();
      if (datePeriod === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      return true;
    });

    return { filteredInvoices: invs, filteredExpenses: exps };
  }, [invoices, expenses, datePeriod]);

  // Academic Accounting Calculations
  const completedInvoices = useMemo(() => filteredInvoices.filter(i => i.status === 'completed'), [filteredInvoices]);
  const refundedInvoices = useMemo(() => filteredInvoices.filter(i => i.status === 'refunded'), [filteredInvoices]);

  // 1. Total Revenue / Gross Sales
  const grossSales = completedInvoices.reduce((sum, inv) => sum + inv.subtotal, 0);
  const salesDiscounts = completedInvoices.reduce((sum, inv) => sum + (inv.discount || 0), 0);
  const salesReturns = refundedInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const netSalesRevenue = grossSales - salesDiscounts; // Net sales after invoice discounts

  // 2. Cost of Goods Sold (COGS)
  const cogs = completedInvoices.reduce((sum, inv) => {
    return sum + inv.items.reduce((itemSum, item) => itemSum + item.totalCost, 0);
  }, 0);

  // 3. Gross Profit
  const grossProfit = netSalesRevenue - cogs;
  const grossMarginPercent = netSalesRevenue > 0 ? ((grossProfit / netSalesRevenue) * 100).toFixed(1) : '0';

  // 4. Operating Expenses (OPEX)
  const totalExternalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  
  // Total salaries (active employees)
  const totalSalaries = employees.filter(e => e.isActive).reduce((sum, e) => sum + (e.salaryAmount || 0), 0);
  const totalOperatingExpenses = totalExternalExpenses + totalSalaries;

  // 5. Net Profit / Net Loss
  const netProfit = grossProfit - totalOperatingExpenses;
  const netProfitMarginPercent = netSalesRevenue > 0 ? ((netProfit / netSalesRevenue) * 100).toFixed(1) : '0';

  // Handle Save Expense
  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expAmount);
    if (!amount || amount <= 0) {
      setFormError('يرجى إدخال مبلغ صحيح');
      return;
    }
    if (!expDescription.trim()) {
      setFormError('يرجى كتابة سبب أو تفاصيل المصروف');
      return;
    }

    addExpense({
      category: expCategory,
      categoryName: categoryLabels[expCategory].label,
      amount,
      date: expDate,
      description: expDescription.trim(),
      recordedBy: 'المدير',
    });

    setIsExpenseModalOpen(false);
    setExpAmount('');
    setExpDescription('');
    setFormError('');
  };

  return (
    <div className="pb-24 pt-3 px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
      
      {/* Header & Date selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <span>قائمة الأرباح والخسائر المحاسبية (P&L)</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            حسابات أكاديمية دقيقة: المبيعات، تكلفة البضاعة المباعة (COGS)، المصروفات التشغيلية، وصافي الربح
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period selector */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setDatePeriod('today')}
              className={`px-3 py-1.5 rounded-lg transition ${
                datePeriod === 'today' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              اليوم
            </button>
            <button
              onClick={() => setDatePeriod('month')}
              className={`px-3 py-1.5 rounded-lg transition ${
                datePeriod === 'month' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              هذا الشهر
            </button>
            <button
              onClick={() => setDatePeriod('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                datePeriod === 'all' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              كل الأوقات
            </button>
          </div>

          <button
            onClick={() => setIsExpenseModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold shadow-sm transition flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل مصروف</span>
          </button>
        </div>
      </div>

      {/* Hero Financial Banner: Net Profit / Loss */}
      <div className={`p-5 rounded-3xl border shadow-sm transition-all ${
        netProfit >= 0
          ? 'bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-900 text-white border-emerald-500/30'
          : 'bg-gradient-to-br from-rose-600 via-rose-700 to-rose-900 text-white border-rose-500/30'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-100 mb-1 flex items-center gap-1.5">
              {netProfit >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span>{netProfit >= 0 ? 'صافي الربح المحقق (Net Profit)' : 'صافي الخسارة (Net Loss)'}</span>
            </div>
            <div className="text-3xl sm:text-4xl font-black tracking-tight">
              {netProfit.toLocaleString('ar-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
            </div>
            <div className="text-xs text-emerald-100/90 font-semibold mt-1">
              هامش صافي الربح: <b className="font-extrabold underline">{netProfitMarginPercent}%</b> من إجمالي المبيعات
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-center text-xs">
            <div>
              <div className="text-white/70 font-semibold text-[10px]">صافي المبيعات</div>
              <div className="font-black text-sm">{netSalesRevenue.toLocaleString('ar-EG')} {currency}</div>
            </div>
            <div>
              <div className="text-white/70 font-semibold text-[10px]">مجمل الربح</div>
              <div className="font-black text-sm">{grossProfit.toLocaleString('ar-EG')} {currency}</div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-white/70 font-semibold text-[10px]">المصروفات التشغيلية</div>
              <div className="font-black text-sm">{totalOperatingExpenses.toLocaleString('ar-EG')} {currency}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Academic Income Statement & External Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Academic Income Statement (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                قائمة الدخل المحاسبية المعتمدة (Income Statement)
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg">
              وفقاً للمعايير المحاسبية
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs sm:text-sm">
            
            {/* 1. Gross Revenue */}
            <div className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-black text-slate-800">1. إجمالي المبيعات (Gross Sales)</span>
                <span className="block text-[10px] text-slate-400">إجمالي قيمة الفواتير الصادرة</span>
              </div>
              <span className="font-black text-slate-900 text-sm">
                {grossSales.toFixed(2)} {currency}
              </span>
            </div>

            {/* Discount */}
            {salesDiscounts > 0 && (
              <div className="py-2 flex justify-between items-center text-rose-600 pr-3">
                <span>(-) الخصومات الممنوحة للعملاء</span>
                <span className="font-bold">-{salesDiscounts.toFixed(2)} {currency}</span>
              </div>
            )}

            {/* Net Sales */}
            <div className="py-2.5 flex justify-between items-center bg-slate-50/70 px-2 rounded-xl">
              <span className="font-extrabold text-slate-700">(=) صافي إيراد المبيعات (Net Sales Revenue)</span>
              <span className="font-black text-emerald-800">{netSalesRevenue.toFixed(2)} {currency}</span>
            </div>

            {/* 2. COGS */}
            <div className="py-2.5 flex justify-between items-center text-rose-700">
              <div>
                <span className="font-black">2. (-) تكلفة البضاعة المباعة (COGS)</span>
                <span className="block text-[10px] text-slate-400">
                  مجموع (سعر تكلفة الشراء × الكمية المباعة) لجميع الأصناف
                </span>
              </div>
              <span className="font-black text-sm">
                -{cogs.toFixed(2)} {currency}
              </span>
            </div>

            {/* 3. Gross Profit */}
            <div className="py-2.5 flex justify-between items-center bg-emerald-50/80 px-2 rounded-xl text-emerald-900">
              <div>
                <span className="font-black">3. (=) مجمل الربح (Gross Profit)</span>
                <span className="block text-[10px] text-emerald-700 font-semibold">
                  هامش مجمل الربح: {grossMarginPercent}%
                </span>
              </div>
              <span className="font-black text-sm sm:text-base text-emerald-800">
                {grossProfit.toFixed(2)} {currency}
              </span>
            </div>

            {/* 4. Operating Expenses Header */}
            <div className="pt-3 pb-1">
              <span className="font-black text-slate-800">4. (-) المصروفات التشغيلية (Operating Expenses):</span>
            </div>

            {/* Salaries */}
            <div className="py-2 flex justify-between items-center pr-3 text-slate-600">
              <div>
                <span>أ. رواتب وأجور الموظفين (Salaries & Wages)</span>
                <span className="block text-[10px] text-slate-400">مرتبطة تلقائياً ببيانات قسم الموظفين</span>
              </div>
              <span className="font-bold text-slate-800">-{totalSalaries.toFixed(2)} {currency}</span>
            </div>

            {/* External Expenses */}
            <div className="py-2 flex justify-between items-center pr-3 text-slate-600">
              <div>
                <span>ب. المصروفات الخارجية العامة (External Expenses)</span>
                <span className="block text-[10px] text-slate-400">كهرباء، إيجار، صيانة، شحن، مرافق</span>
              </div>
              <span className="font-bold text-slate-800">-{totalExternalExpenses.toFixed(2)} {currency}</span>
            </div>

            {/* Total OPEX */}
            <div className="py-2 flex justify-between items-center bg-slate-50 px-2 rounded-xl text-slate-700 font-bold">
              <span>إجمالي المصروفات التشغيلية (Total OPEX)</span>
              <span>-{totalOperatingExpenses.toFixed(2)} {currency}</span>
            </div>

            {/* 5. Net Profit / Net Loss */}
            <div className={`py-3 flex justify-between items-center px-3 rounded-2xl mt-2 font-black text-sm sm:text-base ${
              netProfit >= 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
            }`}>
              <div>
                <span>5. (=) صافي الربح / الخسارة (Net Income)</span>
                <span className="block text-[10px] font-bold">هامش صافي الربح: {netProfitMarginPercent}%</span>
              </div>
              <span className="text-base sm:text-lg">
                {netProfit.toFixed(2)} {currency}
              </span>
            </div>

          </div>
        </div>

        {/* External Expenses Module (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                <Receipt className="w-4 h-4" />
              </div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                سجل المصروفات الخارجية ({filteredExpenses.length})
              </h3>
            </div>
            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className="text-xs text-emerald-700 font-bold hover:underline"
            >
              + إضافة مصروف
            </button>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-semibold">
              لا توجد مصروفات خارجية مسجلة في هذه الفترة
            </div>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {filteredExpenses.map((exp) => {
                const CatInfo = categoryLabels[exp.category] || categoryLabels.other;
                const Icon = CatInfo.icon;

                return (
                  <div
                    key={exp.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <Icon className="w-4 h-4 text-emerald-600" />
                        <span>{CatInfo.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-rose-700">
                          -{exp.amount.toLocaleString('ar-EG')} {currency}
                        </span>
                        <button
                          onClick={() => {
                            if (confirm(`هل تريد حذف المصروف "${exp.description}"؟`)) {
                              deleteExpense(exp.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 transition"
                          title="حذف المصروف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 font-medium">{exp.description}</p>

                    <div className="flex justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                      <span>التاريخ: {new Date(exp.date).toLocaleDateString('ar-EG')}</span>
                      <span>سجله: {exp.recordedBy}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Add Expense Modal */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  تسجيل مصروف خارجي جديد
                </h3>
              </div>
              <button
                onClick={() => setIsExpenseModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="p-5 space-y-4">
              {formError && (
                <div className="bg-rose-50 text-rose-700 text-xs font-bold p-2.5 rounded-xl border border-rose-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  تصنيف المصروف *
                </label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {Object.entries(categoryLabels).map(([key, info]) => (
                    <option key={key} value={key}>{info.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    المبلغ ({currency}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="0.00"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-black text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    التاريخ *
                  </label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  سبب أو تفاصيل المصروف *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="مثال: فاتورة كهرباء شهر نوفمبر للثلاجات والتكييف"
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs shadow transition"
                >
                  حفظ المصروف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
