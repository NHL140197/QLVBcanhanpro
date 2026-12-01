import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, BadgeCheck, KeyRound, LoaderCircle, Mail, ShieldCheck, Smartphone } from 'lucide-react';
import type { User } from 'firebase/auth';
import emblem from '../assets/cand-emblem.png';
import {
  createAccount,
  getAccountErrorMessage,
  sendAccountPasswordReset,
  signInToAccount,
  signOutOfAccount,
  subscribeToAccount,
} from '../services/accountService';
import { setActiveAccountUid } from '../services/accountScopedStorage';
import { usePWAInstall } from '../hooks/usePWAInstall';

type AccountGateProps = {
  children: (user: User, onSignOut: () => Promise<void>) => ReactNode;
};

type AccountMode = 'login' | 'register' | 'reset';

export function AccountGate({ children }: AccountGateProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingAccount, setIsCheckingAccount] = useState(true);

  useEffect(() => subscribeToAccount((nextUser) => {
    setActiveAccountUid(nextUser?.uid ?? null);
    setUser(nextUser);
    setIsCheckingAccount(false);
  }), []);

  if (isCheckingAccount) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-100 px-6 text-slate-600">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <LoaderCircle className="h-5 w-5 animate-spin text-blue-800" />
          <span className="text-sm font-semibold">Đang kiểm tra tài khoản…</span>
        </div>
      </div>
    );
  }

  if (user) return children(user, signOutOfAccount);
  return <AccountSignIn />;
}

function AccountSignIn() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [mode, setMode] = useState<AccountMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const isReset = mode === 'reset';
  const isRegistering = mode === 'register';

  const changeMode = (nextMode: AccountMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessMessage('');
    setPassword('');
    setConfirmPassword('');
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (isRegistering && password !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isReset) {
        await sendAccountPasswordReset(email);
        setSuccessMessage('Đã gửi hướng dẫn đặt lại mật khẩu tới email của bạn.');
      } else if (isRegistering) {
        await createAccount(email, password);
      } else {
        await signInToAccount(email, password);
      }
    } catch (error) {
      setErrorMessage(getAccountErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#dbeafe_0%,_#eff6ff_34%,_#f8fafc_74%)] px-4 py-8 sm:grid sm:place-items-center sm:px-6">
      <section className="mx-auto w-full max-w-md rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.42)] backdrop-blur sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 grid h-28 w-28 place-items-center rounded-3xl border border-amber-200 bg-white p-2 shadow-sm">
            <img src={emblem} alt="Công an hiệu Công an nhân dân" className="h-full w-full object-contain" />
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-blue-800">
            <ShieldCheck className="h-4 w-4" /> Quản lý văn bản & báo cáo
          </div>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">QLVB</h1>
          <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
            Đăng nhập để truy cập dữ liệu của tài khoản trên thiết bị này.
          </p>
        </div>

        {!isReset && (
          <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Chọn tác vụ tài khoản">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegistering}
              onClick={() => changeMode('login')}
              className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${!isRegistering ? 'bg-white text-blue-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegistering}
              onClick={() => changeMode('register')}
              className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${isRegistering ? 'bg-white text-blue-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Tạo tài khoản
            </button>
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="account-email" className="mb-1.5 block text-xs font-bold text-slate-700">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="account-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ten@donvi.gov.vn"
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          {!isReset && (
            <>
              <div>
                <label htmlFor="account-password" className="mb-1.5 block text-xs font-bold text-slate-700">Mật khẩu</label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="account-password"
                    type="password"
                    autoComplete={isRegistering ? 'new-password' : 'current-password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={isRegistering ? 'Ít nhất 6 ký tự' : 'Nhập mật khẩu'}
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>
              {isRegistering && (
                <div>
                  <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-bold text-slate-700">Nhập lại mật khẩu</label>
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Xác nhận mật khẩu"
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              )}
            </>
          )}

          {errorMessage && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm font-medium leading-5 text-rose-800">{errorMessage}</p>}
          {successMessage && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-medium leading-5 text-emerald-800">{successMessage}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 text-sm font-extrabold text-white shadow-md shadow-blue-900/15 transition hover:bg-blue-800 active:scale-[0.99] disabled:cursor-wait disabled:opacity-65"
          >
            {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <>{isReset ? 'Gửi email đặt lại mật khẩu' : isRegistering ? 'Tạo tài khoản' : 'Đăng nhập'} <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between gap-3 text-xs font-semibold">
          {isReset ? (
            <button type="button" onClick={() => changeMode('login')} className="text-blue-800 hover:underline">Quay lại đăng nhập</button>
          ) : (
            <button type="button" onClick={() => changeMode('reset')} className="ml-auto text-blue-800 hover:underline">Quên mật khẩu?</button>
          )}
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-[11px] leading-5 text-slate-500">
          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <p>Mỗi tài khoản lưu dữ liệu riêng trên thiết bị này. Đăng nhập không tự đồng bộ dữ liệu sang thiết bị khác.</p>
        </div>

        <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-3.5 text-blue-950">
          <div className="flex items-start gap-2.5">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-800" />
            <div className="text-[11px] leading-5">
              <p className="font-bold">Dùng QLVB trên điện thoại</p>
              {isInstalled ? (
                <p className="mt-0.5">QLVB đã được thêm vào màn hình chính của thiết bị này.</p>
              ) : isInstallable ? (
                <button type="button" onClick={() => void install()} className="mt-1 min-h-9 rounded-lg bg-blue-900 px-3 font-bold text-white">Cài đặt QLVB</button>
              ) : (
                <p className="mt-0.5">
                  {isIOS
                    ? 'Mở bằng Safari, chọn Chia sẻ → Thêm vào màn hình chính.'
                    : 'Trên Android, mở menu Chrome rồi chọn Cài đặt ứng dụng/Thêm vào màn hình chính.'}
                  {' '}Cần mở địa chỉ HTTPS đã triển khai; localhost trên máy tính không dùng được từ điện thoại.
                </p>
              )}
              <p className="mt-1 text-blue-900/75">Đăng nhập một lần khi có mạng; sau đó có thể mở và làm việc với dữ liệu đã lưu trên máy khi ngoại tuyến.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
