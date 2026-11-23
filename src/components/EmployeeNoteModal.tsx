import React, { useState } from 'react';
import { X, Send, MessageSquare, AlertCircle, Sparkles, Wrench, HandCoins, HelpCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmployeeNote } from '../types';

export const EmployeeNoteModal: React.FC = () => {
  const { showEmployeeNoteModal, setShowEmployeeNoteModal, sendEmployeeNote, currentUser } = useApp();

  const [category, setCategory] = useState<EmployeeNote['category']>('out_of_stock');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!showEmployeeNoteModal || !currentUser) return null;

  const categories: { id: EmployeeNote['category']; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'out_of_stock', label: 'طلب صنف ناقص', icon: AlertCircle },
    { id: 'tech_issue', label: 'عطل فني أو ميزان', icon: Wrench },
    { id: 'suggestion', label: 'اقتراح تطوير', icon: Sparkles },
    { id: 'advance_request', label: 'طلب سلفة / إذن', icon: HandCoins },
    { id: 'general', label: 'ملاحظة عامة', icon: HelpCircle },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('يرجى كتابة نص الملاحظة');
      return;
    }
    const selectedCat = categories.find(c => c.id === category);
    sendEmployeeNote(category, selectedCat?.label || 'ملاحظة', message.trim());
    setMessage('');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-500 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">إرسال ملاحظة للمدير</h3>
              <p className="text-[11px] text-amber-100 font-medium">
                تصل ملاحظتك مباشرة للإدارة في لوحة المتابعة
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowEmployeeNoteModal(false)}
            className="p-1.5 rounded-lg text-amber-100 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-rose-50 text-rose-700 text-xs font-bold p-2.5 rounded-xl border border-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              نوع الملاحظة / الطلب:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition text-right ${
                      isSelected
                        ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-600' : 'text-slate-400'}`} />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              تفاصيل الرسالة أو الملاحظة *
            </label>
            <textarea
              rows={4}
              required
              placeholder="اكتب رسالتك للمدير بالتفصيل هنا..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowEmployeeNoteModal(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-md shadow-amber-200 transition flex items-center gap-1.5 active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span>إرسال للإدارة الآن</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
