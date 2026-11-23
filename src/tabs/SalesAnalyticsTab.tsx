import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Receipt, 
  RotateCcw, 
  Calendar, 
  Search, 
  CheckCircle, 
  AlertCircle,
  Eye,
  DollarSign,
  Package,
  Layers
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Invoice, InvoiceItem } from '../types';

export const SalesAnalyticsTab: React.FC = () => {
  const { invoices, employees, products, refundInvoice, settings } = useApp();

  const [dateFilter, setDateFilter] = useState<'all' | 'today' | '7days' | 'month'>('all');
  const [activeSubTab, setActiveSubTab] = useState<'performance' | 'employees' | 'invoices'>('performance');
  const [selectedEmployeeFilter, setSelectedEmployeeFilter] = useState<string>('all');
  const [invoiceSearch, setInvoiceSearch] = useState<string>('');

  // Refund Modal State
  const [selectedInvoiceForRefund, setSelectedInvoiceForRefund] = useState<Invoice | null>(null);
  const [refundReason, setRefundReason] = useState<string>('رغبة العميل في الإرجاع');

  // Selected Invoice Detail Modal
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  const currency = settings?.currency || 'ج.م';

  // Filter invoices by date
  const filteredInvoices = useMemo(() => {
    const now = new Date();
    return invoices.filter(inv => {
      const invDate = new Date(inv.date);
      if (dateFilter === 'today') {
        return invDate.toDateString() === now.toDateString();
      }
      if (dateFilter === '7days') {
        const diffDays = (now.getTime() - invDate.getTime()) / (1000 * 3600 * 24);
        return diffDays <= 7;
      }
      if (dateFilter === 'month') {
        return invDate.getMonth() === now.getMonth() && invDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [invoices, dateFilter]);

  // Overall KPIs
  const completedInvoices = useMemo(() => filteredInvoices.filter(i => i.status === 'completed'), [filteredInvoices]);
  const refundedInvoices = useMemo(() => filteredInvoices.filter(i => i.status === 'refunded'), [filteredInvoices]);

  const totalGrossRevenue = completedInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalInvoicesCount = completedInvoices.length;
  const avgBasketSize = totalInvoicesCount > 0 ? (totalGrossRevenue / totalInvoicesCount).toFixed(1) : '0';
  const totalItemsCount = completedInvoices.reduce((sum, inv) => sum + inv.items.reduce((s, it) => s + it.quantity, 0), 0);

  // Product Performance: Best-Selling & Least-Selling calculation
  const productStats = useMemo(() => {
    const map: Record<string, { id: string; name: string; unitType: string; quantitySold: number; revenueGenerated: number }> = {};
    
    // Initialize all existing products
    products.forEach(p => {
      map[p.id] = {
        id: p.id,
        name: p.name,
        unitType: p.unitType,
        quantitySold: 0,
        revenueGenerated: 0,
      };
    });

    // Accumulate from completed invoices
    completedInvoices.forEach(inv => {
      inv.items.forEach(item => {
        if (!map[item.productId]) {
          map[item.productId] = {
            id: item.productId,
            name: item.productName,
            unitType: item.unitType,
            quantitySold: 0,
            revenueGenerated: 0,
          };
        }
        map[item.productId].quantitySold += item.quantity;
        map[item.productId].revenueGenerated += item.totalPrice;
      });
    });

    const list = Object.values(map);
    const sorted = [...list].sort((a, b) => b.quantitySold - a.quantitySold);

    const bestSelling = sorted.filter(p => p.quantitySold > 0).slice(0, 6);
    const leastSelling = sorted.slice(-6).reverse(); // lowest sales

    return { bestSelling, leastSelling, all: sorted };
  }, [products, completedInvoices]);

  // Employee Sales Tracking: What each employee sold exactly
  const employeeSalesBreakdown = useMemo(() => {
    return employees.map(emp => {
      const empInvoices = completedInvoices.filter(inv => inv.employeeId === emp.id);
      const totalSales = empInvoices.reduce((sum, inv) => sum + inv.total, 0);
      const invoicesCount = empInvoices.length;

      // Itemized list of what this specific employee sold
      const itemsMap: Record<string, { name: string; quantity: number; revenue: number; unitType: string }> = {};
      empInvoices.forEach(inv => {
        inv.items.forEach(it => {
          if (!itemsMap[it.productId]) {
            itemsMap[it.productId] = { name: it.productName, quantity: 0, revenue: 0, unitType: it.unitType };
          }
          itemsMap[it.productId].quantity += it.quantity;
          itemsMap[it.productId].revenue += it.totalPrice;
        });
      });

      const itemizedList = Object.values(itemsMap).sort((a, b) => b.quantity - a.quantity);

      return {
        employee: emp,
        totalSales,
        invoicesCount,
        itemizedList,
      };
    });
  }, [employees, completedInvoices]);

  // Handle invoice refund execution
  const handleExecuteRefund = () => {
    if (!selectedInvoiceForRefund) return;
    const res = refundInvoice(selectedInvoiceForRefund.id, refundReason);
    if (res.success) {
      alert(res.message);
      setSelectedInvoiceForRefund(null);
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="pb-24 pt-3 px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
      
      {/* Header & Date Range */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-600" />
            <span>تحليلات المبيعات وأداء الموظفين</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            متابعة حركة المبيعات، المنتجات الأكثر والأقل طلباً، وتتبع مبيعات كل كاشير
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setDateFilter('today')}
            className={`px-3 py-1.5 rounded-lg transition ${
              dateFilter === 'today' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            اليوم
          </button>
          <button
            onClick={() => setDateFilter('7days')}
            className={`px-3 py-1.5 rounded-lg transition ${
              dateFilter === '7days' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            آخر 7 أيام
          </button>
          <button
            onClick={() => setDateFilter('month')}
            className={`px-3 py-1.5 rounded-lg transition ${
              dateFilter === 'month' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            هذا الشهر
          </button>
          <button
            onClick={() => setDateFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              dateFilter === 'all' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            كل الأوقات
          </button>
        </div>
      </div>

      {/* High-level KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-bold text-slate-400 mb-1 flex items-center gap-1">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span>إجمالي الإيرادات</span>
          </div>
          <div className="text-lg sm:text-2xl font-black text-emerald-700">
            {totalGrossRevenue.toLocaleString('ar-EG')} <span className="text-xs font-bold text-slate-500">{currency}</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">صافي الفواتير المكتملة</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-bold text-slate-400 mb-1 flex items-center gap-1">
            <Receipt className="w-4 h-4 text-blue-600" />
            <span>عدد الفواتير</span>
          </div>
          <div className="text-lg sm:text-2xl font-black text-blue-700">
            {totalInvoicesCount} <span className="text-xs font-bold text-slate-500">فاتورة</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            متوسط الفاتورة: {avgBasketSize} {currency}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-bold text-slate-400 mb-1 flex items-center gap-1">
            <Package className="w-4 h-4 text-purple-600" />
            <span>إجمالي الكميات المباعة</span>
          </div>
          <div className="text-lg sm:text-2xl font-black text-purple-700">
            {totalItemsCount.toFixed(1)} <span className="text-xs font-bold text-slate-500">وحدة/كجم</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">شامل القطع والكيلوجرامات</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-bold text-slate-400 mb-1 flex items-center gap-1">
            <RotateCcw className="w-4 h-4 text-rose-600" />
            <span>المرتجعات</span>
          </div>
          <div className="text-lg sm:text-2xl font-black text-rose-700">
            {refundedInvoices.length} <span className="text-xs font-bold text-slate-500">مرتجع</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            قيمة المرتجع: {refundedInvoices.reduce((s, i) => s + i.total, 0).toLocaleString('ar-EG')} {currency}
          </div>
        </div>
      </div>

      {/* Subtabs Selector */}
      <div className="flex border-b border-slate-200 bg-white rounded-2xl p-1.5 shadow-sm">
        <button
          onClick={() => setActiveSubTab('performance')}
          className={`flex-1 py-2.5 rounded-xl font-black text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
            activeSubTab === 'performance'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>أداء المنتجات (الأكثر والأقل مبيعاً)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('employees')}
          className={`flex-1 py-2.5 rounded-xl font-black text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
            activeSubTab === 'employees'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>تتبع مبيعات الموظفين والكاشير</span>
        </button>

        <button
          onClick={() => setActiveSubTab('invoices')}
          className={`flex-1 py-2.5 rounded-xl font-black text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
            activeSubTab === 'invoices'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>سجل الفواتير والمرتجعات ({invoices.length})</span>
        </button>
      </div>

      {/* Subtab 1: Product Performance */}
      {activeSubTab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          
          {/* Best Selling Products */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xs">
                  ★
                </div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                  المنتجات الأكثر مبيعاً (Top Sellers)
                </h3>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                الأعلى طلباً
              </span>
            </div>

            {productStats.bestSelling.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                لا توجد مبيعات مسجلة في هذه الفترة
              </div>
            ) : (
              <div className="space-y-3">
                {productStats.bestSelling.map((prod, idx) => {
                  const maxQty = productStats.bestSelling[0]?.quantitySold || 1;
                  const percent = Math.min(100, Math.round((prod.quantitySold / maxQty) * 100));

                  return (
                    <div key={prod.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="font-bold text-slate-800">{prod.name}</span>
                        </div>
                        <div className="text-left font-black text-emerald-700">
                          {prod.revenueGenerated.toLocaleString('ar-EG')} {currency}
                        </div>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>الكمية المباعة: {prod.quantitySold} {prod.unitType === 'kg' ? 'كجم' : 'قطعة'}</span>
                        <span>{percent}% من مبيعات المتصدر</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Least Selling Products (Stagnant Inventory) */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-black text-xs">
                  <TrendingDown className="w-4 h-4 text-amber-600" />
                </div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                  المنتجات الأقل مبيعاً (بضاعة راكدة)
                </h3>
              </div>
              <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                تحتاج لتنشيط أو عروض
              </span>
            </div>

            {productStats.leastSelling.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                جميع المنتجات تحقق معدلات بيع جيدة
              </div>
            ) : (
              <div className="space-y-3">
                {productStats.leastSelling.map((prod) => (
                  <div key={prod.id} className="p-2.5 rounded-xl bg-amber-50/40 border border-amber-100/60 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-800">{prod.name}</div>
                      <div className="text-[10px] text-slate-500">
                        وحدة البيع: {prod.unitType === 'kg' ? 'بالكيلو' : 'بالقطعة'}
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="font-black text-slate-700">
                        {prod.quantitySold} {prod.unitType === 'kg' ? 'كجم' : 'قطعة'}
                      </div>
                      <div className="text-[10px] text-amber-700 font-bold">
                        إجمالي: {prod.revenueGenerated} {currency}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Subtab 2: Employee Sales Tracking */}
      {activeSubTab === 'employees' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl text-xs text-emerald-900 font-medium">
            💡 يعرض هذا القسم تحليلاً تفصيلياً لحجم المبيعات التي حققها كل موظف، مع حصر الأصناف التي قام ببيعها بنفسه خلال الفواتير.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {employeeSalesBreakdown.map(({ employee, totalSales, invoicesCount, itemizedList }) => (
              <div key={employee.id} className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
                
                {/* Employee Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-700">
                      <Users className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <div className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-1.5">
                        <span>{employee.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-slate-100 text-slate-600">
                          {employee.role === 'manager' ? 'المدير' : 'كاشير'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">اسم المستخدم: @{employee.username}</div>
                    </div>
                  </div>

                  <div className="text-left">
                    <div className="text-sm sm:text-base font-black text-emerald-700">
                      {totalSales.toLocaleString('ar-EG')} {currency}
                    </div>
                    <div className="text-[10px] font-bold text-slate-500">
                      {invoicesCount} فاتورة
                    </div>
                  </div>
                </div>

                {/* Itemized List What this employee sold */}
                <div>
                  <div className="font-extrabold text-xs text-slate-700 mb-2 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تفصيل الأصناف التي باعها هذا الموظف ({itemizedList.length}):</span>
                  </div>

                  {itemizedList.length === 0 ? (
                    <div className="text-center py-4 text-slate-400 text-xs">
                      لم يقم هذا الموظف بإصدار أي فواتير في الفترة المحددة
                    </div>
                  ) : (
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {itemizedList.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                          <span className="font-bold text-slate-800 truncate max-w-[180px]">{item.name}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-slate-500 text-[11px]">
                              {item.quantity} {item.unitType === 'kg' ? 'كجم' : 'ق'}
                            </span>
                            <span className="font-black text-emerald-800">
                              {item.revenue.toFixed(1)} {currency}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 3: Invoices History & Returns */}
      {activeSubTab === 'invoices' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          
          {/* Search invoices */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
            <input
              type="text"
              placeholder="ابحث برقم الفاتورة أو اسم الكاشير..."
              value={invoiceSearch}
              onChange={(e) => setInvoiceSearch(e.target.value)}
              className="w-full pl-3 pr-9 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
            />
          </div>

          {/* Invoices Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">رقم الفاتورة</th>
                  <th className="py-2.5 px-3">التاريخ والوقت</th>
                  <th className="py-2.5 px-3">الكاشير</th>
                  <th className="py-2.5 px-3">الأصناف</th>
                  <th className="py-2.5 px-3">الإجمالي</th>
                  <th className="py-2.5 px-3">الدفع</th>
                  <th className="py-2.5 px-3">الحالة</th>
                  <th className="py-2.5 px-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices
                  .filter(inv => 
                    inv.invoiceNumber.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
                    inv.employeeName.toLowerCase().includes(invoiceSearch.toLowerCase())
                  )
                  .map(inv => {
                    const isRefunded = inv.status === 'refunded';
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-3 font-bold font-mono text-slate-900">{inv.invoiceNumber}</td>
                        <td className="py-3 px-3 text-slate-600">
                          {new Date(inv.date).toLocaleDateString('ar-EG')} - {new Date(inv.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{inv.employeeName}</td>
                        <td className="py-3 px-3 text-slate-600">
                          {inv.items.length} أصناف
                        </td>
                        <td className="py-3 px-3 font-black text-emerald-800">
                          {inv.total.toFixed(2)} {currency}
                        </td>
                        <td className="py-3 px-3">
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-700">
                            {inv.paymentMethod === 'cash' ? 'نقدي' : inv.paymentMethod === 'card' ? 'بطاقة' : 'إنستاباي'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            isRefunded ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {isRefunded ? 'مرتجعة' : 'مكتملة'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setViewingInvoice(inv)}
                              className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                              title="عرض تفاصيل الفاتورة"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {!isRefunded && (
                              <button
                                onClick={() => setSelectedInvoiceForRefund(inv)}
                                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-[11px] flex items-center gap-1 transition"
                                title="إجراء مرتجع مبيعات"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>مرتجع</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Refund Invoice Confirmation Modal */}
      {selectedInvoiceForRefund && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-rose-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  إجراء مرتجع للفاتورة ({selectedInvoiceForRefund.invoiceNumber})
                </h3>
              </div>
              <button
                onClick={() => setSelectedInvoiceForRefund(null)}
                className="p-1 rounded text-rose-200 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="bg-rose-50 p-3 rounded-xl border border-rose-200 text-rose-900 leading-relaxed font-semibold">
                ⚠️ تنبيه: عند تأكيد المرتجع، سيتم تلقائياً إعادة جميع الأصناف المباعة إلى رصيد المخزن، وخصم قيمة الفاتورة ({selectedInvoiceForRefund.total} {currency}) من إجمالي المبيعات.
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">سبب المرتجع:</label>
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceForRefund(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleExecuteRefund}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold shadow transition"
                >
                  تأكيد واسترجاع الأصناف للمخزن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Details Quick View Modal */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm">
                تفاصيل فاتورة: {viewingInvoice.invoiceNumber}
              </h3>
              <button
                onClick={() => setViewingInvoice(null)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>الكاشير: <b className="text-slate-800">{viewingInvoice.employeeName}</b></span>
                <span>الحالة: <b className={viewingInvoice.status === 'completed' ? 'text-emerald-700' : 'text-rose-700'}>
                  {viewingInvoice.status === 'completed' ? 'مكتملة' : 'مرتجعة'}
                </b></span>
              </div>

              <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto border border-slate-100 rounded-xl p-2 bg-slate-50">
                {viewingInvoice.items.map((it, idx) => (
                  <div key={idx} className="py-1.5 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-slate-800">{it.productName}</div>
                      <div className="text-[10px] text-slate-400">
                        {it.quantity} {it.unitType === 'kg' ? 'كجم' : 'قطعة'} × {it.unitPrice} {currency}
                      </div>
                    </div>
                    <div className="font-black text-slate-900">{it.totalPrice.toFixed(2)} {currency}</div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-100 p-2.5 rounded-xl font-bold flex justify-between text-slate-800">
                <span>الإجمالي الصافي:</span>
                <span className="text-emerald-700 font-black text-sm">{viewingInvoice.total.toFixed(2)} {currency}</span>
              </div>

              <div className="text-left pt-2">
                <button
                  onClick={() => setViewingInvoice(null)}
                  className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 font-bold"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
