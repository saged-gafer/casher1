import React, { useState } from 'react';
import { 
  X, 
  Smartphone, 
  QrCode, 
  Copy, 
  Check, 
  Download, 
  ExternalLink, 
  Wifi, 
  Apple, 
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface MobileInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  localIpUrl: string;
}

export const MobileInstallModal: React.FC<MobileInstallModalProps> = ({ isOpen, onClose, localIpUrl }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'pwa' | 'apk'>('pwa');

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(localIpUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate QR Code image url using quick QR service API or SVG
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(localIpUrl)}&color=065f46`;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shadow-inner">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">
                تشغيل وتثبيت التطبيق على الهاتف
              </h3>
              <p className="text-xs text-emerald-100">
                يعمل كتطبيق كامل (PWA) على أجهزة أندرويد وآيفون
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-emerald-100 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-100 bg-slate-50 p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('pwa')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'pwa'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>التثبيت الفوري (PWA - بدون متجر)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('apk')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'apk'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Download className="w-4 h-4 text-teal-600" />
            <span>حزمة أندرويد (ملف APK مستقل)</span>
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          
          {activeTab === 'pwa' ? (
            <>
              {/* Step 1: Open link or scan QR */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-3">
                <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-slate-800">
                  <Wifi className="w-4 h-4 text-emerald-600" />
                  <span>تأكد أن هاتفك متصل بنفس شبكة الواي فاي (Wi-Fi)</span>
                </div>

                {/* QR Code */}
                <div className="flex justify-center py-1">
                  <div className="bg-white p-3 rounded-2xl border-2 border-dashed border-emerald-300 shadow-sm">
                    <img
                      src={qrApiUrl}
                      alt="QR Code"
                      className="w-36 h-36 mx-auto rounded-lg"
                      onError={(e) => {
                        // Fallback if offline
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="text-[10px] text-slate-400 font-bold mt-1">
                      امسح الكود بكاميرا الموبايل للفتح المباشر 📷
                    </div>
                  </div>
                </div>

                {/* Direct Link box */}
                <div>
                  <div className="text-[11px] text-slate-500 font-bold mb-1">
                    أو اكتب هذا الرابط في متصفح الهاتف:
                  </div>
                  <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl p-1.5 dir-ltr">
                    <input
                      type="text"
                      readOnly
                      value={localIpUrl}
                      className="w-full text-center font-mono font-bold text-xs text-emerald-800 bg-transparent select-all outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1 transition"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Step 2: Install steps */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm">
                  طريقة إضافة التطبيق لشاشة هاتفك (خطوات سريعة):
                </h4>

                {/* Android Chrome */}
                <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-1">
                  <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] flex items-center justify-center font-black">1</span>
                    <span>على أجهزة أندرويد (متصفح Chrome):</span>
                  </div>
                  <p className="text-slate-600 pr-6 leading-relaxed">
                    افتح الرابط في جوجل كروم 👈 اضغط على زر القائمة (<b>الثلاث نقاط ⋮</b> بالأعلى) 👈 اختر <b>"تثبيت التطبيق (Install app)"</b> أو <b>"إضافة إلى الشاشة الرئيسية"</b>.
                  </p>
                </div>

                {/* iPhone Safari */}
                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-1">
                  <div className="font-extrabold text-blue-900 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-black">2</span>
                    <span>على هواتف آيفون (متصفح Safari):</span>
                  </div>
                  <p className="text-slate-600 pr-6 leading-relaxed">
                    افتح الرابط في سفاري 👈 اضغط على زر <b>المشاركة (Share ⬆️)</b> بالأسفل 👈 مرر واختر <b>"إضافة إلى الصفحة الرئيسية (Add to Home Screen)"</b>.
                  </p>
                </div>

                <div className="p-2.5 bg-slate-100 rounded-xl text-slate-600 font-medium text-[11px] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    النتيجة: سيظهر التطبيق بأيقونته واسمه على شاشة الموبايل ويفتح كتطبيق كامل ملء الشاشة بدون شريط المتصفح!
                  </span>
                </div>
              </div>
            </>
          ) : (
            /* APK Tab */
            <div className="space-y-3">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <h4 className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>تحويل المشروع إلى ملف تطبيق أندرويد بصيغة (APK):</span>
                </h4>
                <p className="text-slate-600 leading-relaxed">
                  نظراً لأن المشروع مبني بتقنيات الويب الحديثة (React + Vite)، يمكن تحويله إلى ملف <b className="text-slate-800">APK</b> مستقل بفضل أداة <b>Capacitor</b> أو أدوات التحويل السريع:
                </p>
              </div>

              {/* Method 1: Instant Online Generator */}
              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2">
                <div className="font-extrabold text-emerald-900">
                  الطريقة 1: الرفع على خادم سحابي مجاني وتحميل APK فوراً (الأسهل)
                </div>
                <p className="text-slate-700 leading-relaxed text-[11px]">
                  1. رفع مجلد <code>dist</code> بعد أمر <code>npm run build</code> على استضافة مجانية مثل Vercel أو Netlify.
                  <br />
                  2. وضع رابط الموقع في موقع مثل <a href="https://www.webintoapp.com" target="_blank" rel="noreferrer" className="text-emerald-700 font-bold underline">WebIntoApp</a> أو <a href="https://pwabuilder.com" target="_blank" rel="noreferrer" className="text-emerald-700 font-bold underline">PWABuilder</a> ليقوم بإنشاء وتنزيل ملف APK مباشر لتثبيته على أي هاتف أندرويد.
                </p>
              </div>

              {/* Method 2: Capacitor */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-800">
                  الطريقة 2: عبر أداة Capacitor الرسمية لأندرويد:
                </div>
                <div className="bg-slate-900 text-slate-100 p-2.5 rounded-xl font-mono text-[11px] dir-ltr space-y-1">
                  <div>npm install @capacitor/core @capacitor/cli @capacitor/android</div>
                  <div>npx cap init "Smart POS" "com.smartpos.app"</div>
                  <div>npm run build</div>
                  <div>npx cap add android</div>
                  <div>npx cap open android</div>
                </div>
                <p className="text-[11px] text-slate-500">
                  يفتح مشروع أندرويد في Android Studio وتقوم بتصدير ملف APK موقع وجاهز للتشغيل.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs transition"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};
