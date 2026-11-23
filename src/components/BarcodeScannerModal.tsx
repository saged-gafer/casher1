import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, Flashlight, AlertCircle, RefreshCw, Barcode } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { soundEffects } from '../utils/storage';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (barcodeText: string) => void;
  title?: string;
  subtitle?: string;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
  title = 'مسح الباركود عبر الكاميرا',
  subtitle = 'وجه كاميرا الهاتف نحو الباركود أو كود QR للمسح الفوري',
}) => {
  const [error, setError] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [manualCode, setManualCode] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setError('');

    const startScanner = async () => {
      try {
        const qrId = 'barcode-reader-view';
        const scanner = new Html5Qrcode(qrId);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' }, // Back camera by default
          {
            fps: 15,
            qrbox: { width: 260, height: 180 },
            aspectRatio: 1.333333,
          },
          (decodedText) => {
            if (isMounted) {
              soundEffects.playScanSuccess();
              scanner
                .stop()
                .then(() => {
                  onScan(decodedText.trim());
                  onClose();
                })
                .catch(() => {
                  onScan(decodedText.trim());
                  onClose();
                });
            }
          },
          () => {
            // Frame error - scanning in progress
          }
        );

        if (isMounted) setIsScanning(true);
      } catch (err: unknown) {
        console.error('Camera barcode scanner error:', err);
        if (isMounted) {
          setError(
            'تعذر فتح كاميرا الهاتف. يرجى التأكد من منح الإذن لاستخدام الكاميرا، أو إدخال الباركود يدوياً أدناه.'
          );
        }
      }
    };

    // Delay 200ms to allow DOM render of container element
    const timeout = setTimeout(startScanner, 200);

    return () => {
      isMounted = false;
      clearTimeout(timeout);
      if (scannerRef.current) {
        try {
          scannerRef.current.stop().catch(() => {});
        } catch {}
        scannerRef.current = null;
      }
    };
  }, [isOpen, onScan, onClose]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      soundEffects.playScanSuccess();
      onScan(manualCode.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">{title}</h3>
              <p className="text-[11px] text-slate-400">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder */}
        <div className="p-4 bg-slate-950 flex flex-col items-center justify-center relative min-h-[300px]">
          {/* Target Element for Html5Qrcode */}
          <div
            id="barcode-reader-view"
            className="w-full max-w-xs overflow-hidden rounded-2xl relative border-2 border-emerald-500/40"
          ></div>

          {/* Visual Scanning Laser overlay */}
          {isScanning && (
            <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center">
              <div className="w-full h-0.5 bg-emerald-500 shadow-[0_0_12px_#10b981] animate-pulse"></div>
              <span className="text-[10px] text-emerald-400 font-bold bg-slate-900/80 px-2 py-0.5 rounded-full mt-2">
                جارِ قراءة الباركود...
              </span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs text-center space-y-2 mt-2">
              <AlertCircle className="w-5 h-5 mx-auto text-rose-400" />
              <p>{error}</p>
            </div>
          )}
        </div>

        {/* Manual barcode fallback */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
          <div className="text-center text-[11px] text-slate-400 font-bold">
            أو اكتب كود الباركود يدوياً (للتجربة السريعة):
          </div>

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Barcode className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              <input
                type="text"
                placeholder="أدخل كود الباركود هنا..."
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-slate-300 font-mono text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition"
            >
              تأكيد
            </button>
          </form>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 font-bold text-xs transition"
            >
              إلغاء
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
