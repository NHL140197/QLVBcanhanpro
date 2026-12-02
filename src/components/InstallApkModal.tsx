import React, { useState } from 'react';
import { CheckCircle2, Download, Info, Smartphone, Sparkles, X } from 'lucide-react';
import emblem from '../assets/cand-emblem.png';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallApkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallApkModal: React.FC<InstallApkModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [installing, setInstalling] = useState(false);

  if (!isOpen) return null;

  const handleInstall = async () => {
    setInstalling(true);
    try {
      await install();
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs animate-fadeIn">
      <section role="dialog" aria-modal="true" aria-labelledby="install-qlvb-title" className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 p-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-amber-300 bg-white p-1 shadow-md">
              <img src={emblem} alt="Công an hiệu Công an nhân dân" className="h-full w-full object-contain" />
            </div>
            <div>
              <h2 id="install-qlvb-title" className="text-sm font-extrabold">Cài đặt QLVB - PA02</h2>
              <p className="mt-0.5 text-[11px] text-blue-100/80">Thêm ứng dụng vào màn hình chính</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="space-y-4 overflow-y-auto p-4 text-sm text-slate-700">
          <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-blue-900 shadow-sm">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-blue-950">Bản cài đặt web (PWA)</p>
              <p className="mt-1 text-xs leading-5 text-blue-900/75">Mở QLVB - PA02 từ biểu tượng trên màn hình chính và dùng lại dữ liệu đã lưu trên thiết bị.</p>
            </div>
          </div>

          {isInstalled ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-xs font-semibold leading-5">QLVB - PA02 đã được cài đặt trên thiết bị này.</p>
            </div>
          ) : isInstallable ? (
            <button type="button" onClick={handleInstall} disabled={installing} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 text-sm font-extrabold text-white shadow-md transition hover:bg-blue-800 active:scale-[0.99] disabled:opacity-60">
              <Download className="h-4 w-4" />
              {installing ? 'Đang mở trình cài đặt…' : 'Cài đặt QLVB - PA02'}
            </button>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-950">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="text-xs leading-5">
                  {isIOS ? (
                    <>Trên iPhone/iPad, mở bằng Safari, chạm nút <strong>Chia sẻ</strong> rồi chọn <strong>Thêm vào MH chính</strong>.</>
                  ) : (
                    <>Trên Android, mở menu Chrome (⋮) rồi chọn <strong>Cài đặt ứng dụng</strong> hoặc <strong>Thêm vào màn hình chính</strong>.</>
                  )}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-slate-600">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-xs leading-5">QLVB - PA02 chạy trên điện thoại dạng PWA. Hãy mở địa chỉ triển khai HTTPS trên điện thoại để cài; địa chỉ localhost chỉ hoạt động trên máy đang chạy app. Bản APK riêng chưa được phát hành.</p>
          </div>
        </div>

        <footer className="flex justify-end border-t border-slate-200 bg-slate-50 p-3">
          <button type="button" onClick={onClose} className="min-h-10 rounded-xl bg-slate-200 px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-300">Đóng</button>
        </footer>
      </section>
    </div>
  );
};

