import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  CreditCard, 
  Smartphone, 
  AlertCircle,
  Coins,
  Receipt
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ShiftClosingModal: React.FC = () => {
  const {
    showShiftClosingModal,
    setShowShiftClosingModal,
    activeShift,
    currentUser,
    finishShiftAndLogout,
    settings,
  } = useApp();

  const [physicalCash, setPhysicalCash] = useState<string>('');
  const [shiftNotes, setShiftNotes] = useState<string>('');

  if (!showShiftClosingModal || !activeShift || !currentUser) {
    return null;
  }

  const expectedCash = activeShift.cashSalesInShift || 0;
  const countedCash = parseFloat(physicalCash) || 0;
  const diff = countedCash - expectedCash;

  const clockInDate = new Date(activeShift.clockIn);
  const now = new Date();
  const durationMinutes = Math.max(1, Math.round((now.getTime() - clockInDate.getTime()) / (1000 * 60)));
  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;

  const handlePrint = () => {
    window.print();
  };

  const handleConfirmClosing = () => {
    finishShiftAndLogout(physicalCash !== '' ? countedCash : undefined, shiftNotes.trim() || undefined);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">
                تقفيل الوردية ومطابقة الخزينة (Shift Z-Report)
              </h3>
              <p className="text-xs text-slate-300">
                الموظف: {currentUser.name} ({currentUser.role === 'manager' ? 'المدير' : 'كاشير'})
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowShiftClosingModal(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          
          {/* Shift Timing Stats */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
            <div>
              <div className="text-slate-400 font-semibold mb-0.5">وقت بدء الوردية:</div>
              <div className="font-bold text-slate-800 dir-ltr text-right">
                {clockInDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <div>
              <div className="text-slate-400 font-semibold mb-0.5">إجمالي مدة الوردية:</div>
              <div className="font-bold text-emerald-700">
                {hours > 0 ? `${hours} ساعة و ${mins} دقيقة` : `${mins} دقيقة`}
              </div>
            </div>
          </div>

          {/* Sales Summary Cards */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-2.5">
              <div className="text-[11px] text-emerald-800 font-bold mb-1 flex items-center justify-center gap-1">
                <Coins className="w-3.5 h-3.5" />
                <span>نقدية بالدرج</span>
              </div>
              <div className="font-black text-sm sm:text-base text-emerald-900">
                {expectedCash.toLocaleString('ar-EG')} {settings?.currency || 'ج.م'}
              </div>
            </div>

            <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-2.5">
              <div className="text-[11px] text-blue-800 font-bold mb-1 flex items-center justify-center gap-1">
                <Smartphone className="w-3.5 h-3.5" />
                <span>إجمالي المبيعات</span>
              </div>
              <div className="font-black text-sm sm:text-base text-blue-900">
                {activeShift.totalSalesInShift.toLocaleString('ar-EG')} {settings?.currency || 'ج.م'}
              </div>
            </div>

            <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-2.5">
              <div className="text-[11px] text-purple-800 font-bold mb-1 flex items-center justify-center gap-1">
                <Receipt className="w-3.5 h-3.5" />
                <span>عدد الفواتير</span>
              </div>
              <div className="font-black text-sm sm:text-base text-purple-900">
                {activeShift.invoicesCount} فاتورة
              </div>
            </div>
          </div>

          {/* Physical Cash Count Reconciliation */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
            <label className="block text-xs font-black text-slate-800">
              مطابقة النقدية: أدخل المبلغ الفعلي الموجود بالدرج الآن ({settings?.currency || 'ج.م'})
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                placeholder="0.00"
                value={physicalCash}
                onChange={(e) => setPhysicalCash(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-black text-lg text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              />
              <span className="absolute right-3 top-3 text-xs font-bold text-slate-400">
                {settings?.currency || 'ج.م'}
              </span>
            </div>

            {/* Reconciliation status badge */}
            {physicalCash !== '' && (
              <div className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-between ${
                diff === 0
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : diff > 0
                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                  : 'bg-rose-100 text-rose-800 border border-rose-300'
              }`}>
                <div className="flex items-center gap-1.5">
                  {diff === 0 ? (
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                  <span>
                    {diff === 0
                      ? 'الخزينة مطابقة تماماً للمبيعات المسجلة بالسيستم ✅'
                      : diff > 0
                      ? `يوجد فائض في الخزينة بمبلغ: +${diff.toFixed(2)} ${settings?.currency || 'ج.م'}`
                      : `يوجد عجز في الخزينة بمبلغ: -${Math.abs(diff).toFixed(2)} ${settings?.currency || 'ج.م'}`}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Optional notes */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              ملاحظات تقفيل الوردية (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: تم تسليم العهدة للكاشير التالي / ملاحظات الصندوق"
              value={shiftNotes}
              onChange={(e) => setShiftNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col sm:flex-row gap-2 justify-end">
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة التقرير (Z-Report)</span>
          </button>
          
          <button
            type="button"
            onClick={() => setShowShiftClosingModal(false)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 font-bold text-xs transition"
          >
            إلغاء والعودة
          </button>

          <button
            type="button"
            onClick={handleConfirmClosing}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md shadow-rose-200 transition flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4" />
            <span>تأكيد الإغلاق وإنهاء الوردية</span>
          </button>
        </div>

      </div>
    </div>
  );
};
