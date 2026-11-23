import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Share2, 
  Copy, 
  Check, 
  Plus, 
  Store, 
  Phone, 
  MapPin, 
  Calendar, 
  User, 
  CreditCard,
  QrCode
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ReceiptModal: React.FC = () => {
  const { 
    isReceiptModalOpen, 
    setIsReceiptModalOpen, 
    lastCompletedInvoice, 
    settings 
  } = useApp();

  const [copied, setCopied] = useState(false);

  if (!isReceiptModalOpen || !lastCompletedInvoice) return null;

  const inv = lastCompletedInvoice;
  const currency = settings?.currency || 'ج.م';

  const handlePrint = () => {
    window.print();
  };

  const generateReceiptText = () => {
    const lines = [
      `🧾 ${settings?.storeName || 'متجر كاشير برو'}`,
      `📍 ${settings?.address || 'الفرع الرئيسي'}`,
      `📞 ${settings?.phone || ''}`,
      `---------------------------------`,
      `رقم الفاتورة: ${inv.invoiceNumber}`,
      `التاريخ: ${new Date(inv.date).toLocaleDateString('ar-EG')} - ${new Date(inv.date).toLocaleTimeString('ar-EG')}`,
      `الكاشير: ${inv.employeeName}`,
      `طريقة الدفع: ${inv.paymentMethod === 'cash' ? 'نقدي' : inv.paymentMethod === 'card' ? 'بطاقة' : 'إنستاباي'}`,
      `---------------------------------`,
      ...inv.items.map(item => 
        `• ${item.productName}\n  ${item.quantity} ${item.unitType === 'kg' ? 'كجم' : 'قطعة'} × ${item.unitPrice} = ${item.totalPrice} ${currency}`
      ),
      `---------------------------------`,
      `المجموع: ${inv.subtotal} ${currency}`,
      inv.discount > 0 ? `الخصم: -${inv.discount} ${currency}` : '',
      `الإجمالي الصافي: ${inv.total} ${currency}`,
      inv.paymentMethod === 'cash' ? `المدفوع: ${inv.amountPaid} ${currency} | الباقي: ${inv.change} ${currency}` : '',
      `---------------------------------`,
      settings?.footerMessage || 'شكراً لتعاملكم معنا!',
    ].filter(Boolean);

    return lines.join('\n');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateReceiptText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(generateReceiptText());
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Bar */}
        <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
            <Printer className="w-4 h-4 text-emerald-600" />
            <span>معاينة الفاتورة الإلكترونية ({inv.invoiceNumber})</span>
          </div>
          <button
            onClick={() => setIsReceiptModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Receipt Body (Formatted for 80mm thermal paper) */}
        <div className="p-4 sm:p-6 bg-slate-50 flex justify-center">
          <div 
            id="printable-receipt" 
            className="w-full max-w-[340px] bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 text-slate-900 text-xs font-mono"
          >
            {/* Store Header */}
            <div className="text-center pb-3 border-b-2 border-dashed border-slate-300">
              <h2 className="font-extrabold text-base tracking-tight text-slate-900">
                {settings?.storeName || 'كاشير برو'}
              </h2>
              {settings?.address && (
                <p className="text-[11px] text-slate-600 mt-0.5">{settings.address}</p>
              )}
              {settings?.phone && (
                <p className="text-[11px] text-slate-600 dir-ltr text-center font-bold">
                  {settings.phone}
                </p>
              )}
            </div>

            {/* Invoice Meta */}
            <div className="py-2.5 border-b border-dashed border-slate-300 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">رقم الفاتورة:</span>
                <span className="font-bold text-slate-900">{inv.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">التاريخ:</span>
                <span className="font-medium">
                  {new Date(inv.date).toLocaleDateString('ar-EG')} - {new Date(inv.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">الكاشير:</span>
                <span className="font-bold">{inv.employeeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">الدفع:</span>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-1.5 rounded">
                  {inv.paymentMethod === 'cash' ? 'نقدي' : inv.paymentMethod === 'card' ? 'بطاقة بنكية' : 'إنستاباي'}
                </span>
              </div>
            </div>

            {/* Items List */}
            <div className="py-2.5 border-b-2 border-dashed border-slate-300">
              <div className="grid grid-cols-12 font-bold text-slate-600 pb-1.5 border-b border-slate-100 text-[10px]">
                <div className="col-span-6">الصنف</div>
                <div className="col-span-3 text-center">الكمية</div>
                <div className="col-span-3 text-left">المجموع</div>
              </div>

              <div className="divide-y divide-slate-100">
                {inv.items.map((item, idx) => (
                  <div key={idx} className="py-1.5 grid grid-cols-12 text-[11px] items-center">
                    <div className="col-span-6 font-semibold truncate text-slate-800">
                      {item.productName}
                    </div>
                    <div className="col-span-3 text-center text-slate-600">
                      {item.quantity} {item.unitType === 'kg' ? 'كجم' : 'ق'}
                    </div>
                    <div className="col-span-3 text-left font-bold text-slate-900">
                      {item.totalPrice.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="py-2.5 border-b border-dashed border-slate-300 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>المجموع الفرعي:</span>
                <span className="font-bold">{inv.subtotal.toFixed(2)} {currency}</span>
              </div>
              {inv.discount > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>الخصم الممنوح:</span>
                  <span>-{inv.discount.toFixed(2)} {currency}</span>
                </div>
              )}
              <div className="flex justify-between text-sm sm:text-base font-extrabold text-slate-900 pt-1 border-t border-slate-200">
                <span>الإجمالي النهائي:</span>
                <span className="text-emerald-700">{inv.total.toFixed(2)} {currency}</span>
              </div>

              {inv.paymentMethod === 'cash' && (
                <div className="pt-1 text-[11px] text-slate-500 space-y-0.5">
                  <div className="flex justify-between">
                    <span>المبلغ المستلم:</span>
                    <span>{inv.amountPaid.toFixed(2)} {currency}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>الباقي للعميل:</span>
                    <span>{inv.change.toFixed(2)} {currency}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Barcode & Footer note */}
            <div className="text-center pt-3 text-[10px] text-slate-500 space-y-1">
              <div className="font-mono text-xs tracking-widest text-slate-800 font-black">
                |||| | |||||| || ||||| |||||
              </div>
              <div className="text-[10px] font-mono text-slate-400">*{inv.invoiceNumber}*</div>
              <p className="font-medium text-slate-600 pt-1">
                {settings?.footerMessage || 'شكراً لتعاملكم معنا! نسعد بخدمتكم دائماً'}
              </p>
            </div>

          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-wrap gap-2 justify-between">
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
              title="نسخ نص الفاتورة"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ!' : 'نسخ'}</span>
            </button>
            <button
              onClick={handleShareWhatsApp}
              className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition"
              title="مشاركة الفاتورة عبر واتساب"
            >
              <Share2 className="w-4 h-4 text-emerald-600" />
              <span>واتساب</span>
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة حرارية</span>
            </button>
            <button
              onClick={() => setIsReceiptModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-emerald-200 transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>فاتورة جديدة</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
