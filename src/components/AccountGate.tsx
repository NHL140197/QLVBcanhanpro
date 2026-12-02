import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, BadgeCheck, KeyRound, LoaderCircle, ShieldCheck, Smartphone, UserRound } from 'lucide-react';
import emblem from '../assets/cand-emblem.png';
import {
  createAccount,
  getAccountErrorMessage,
  signInToAccount,
  signOutOfAccount,
  subscribeToAccount,
  type LocalAccountUser,
} from '../services/accountService';
import { setActiveAccountUid } from '../services/accountScopedStorage';
import { usePWAInstall } from '../hooks/usePWAInstall';

type AccountGateProps = {
  children: (user: LocalAccountUser, onSignOut: () => Promise<void>) => ReactNode;
};

type AccountMode = 'login' | 'register';

export function AccountGate({ children }: AccountGateProps) {
  const [user, setUser] = useState<LocalAccountUser | null>(null);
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
          <span className="text-sm font-semibold">Đang kiểm tra tài khoản trên thiết bị…</span>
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
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const isRegistering = mode === 'register';

  const changeMode = (nextMode: AccountMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setPassword('');
    setConfirmPassword('');
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (isRegistering && password !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegistering) await createAccount(username, password);
      else await signInToAccount(username, password);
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
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">QLVB - PA02</h1>
          <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
            Tạo tài khoản ngay trên thiết bị để quản lý dữ liệu riêng của bạn.
          </p>
        </div>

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

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="account-username" className="mb-1.5 block text-xs font-bold text-slate-700">Tên tài khoản</label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="account-username"
                type="text"
                autoComplete="username"
                minLength={3}
                maxLength={24}
                pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,23}"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="vd: canbo01"
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            {isRegistering && <p className="mt-1.5 text-[11px] text-slate-500">3–24 ký tự: chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.</p>}
          </div>

          <div>
            <label htmlFor="account-password" className="mb-1.5 block text-xs font-bold text-slate-700">Mật khẩu</label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="account-password"
                type="password"
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                required
                minLength={isRegistering ? 8 : 1}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isRegistering ? 'Ít nhất 8 ký tự' : 'Nhập mật khẩu'}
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
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Xác nhận mật khẩu"
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
              />
            </div>
          )}

          {errorMessage && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm font-medium leading-5 text-rose-800">{errorMessage}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 text-sm font-extrabold text-white shadow-md shadow-blue-900/15 transition hover:bg-blue-800 active:scale-[0.99] disabled:cursor-wait disabled:opacity-65"
          >
            {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <>{isRegistering ? 'Tạo tài khoản' : 'Đăng nhập'} <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-[11px] leading-5 text-slate-500">
          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <p>Tài khoản được tạo trên thiết bị, không cần email/Gmail hay mạng. Mỗi tài khoản có vùng dữ liệu riêng trên thiết bị này. Hãy nhớ mật khẩu vì không thể đặt lại khi ngoại tuyến.</p>
        </div>

        <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-3.5 text-blue-950">
          <div className="flex items-start gap-2.5">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-800" />
            <div className="text-[11px] leading-5">
              <p className="font-bold">Dùng QLVB - PA02 trên điện thoại</p>
              {isInstalled ? (
                <p className="mt-0.5">QLVB - PA02 đã được thêm vào màn hình chính của thiết bị này.</p>
              ) : isInstallable ? (
                <button type="button" onClick={() => void install()} className="mt-1 min-h-9 rounded-lg bg-blue-900 px-3 font-bold text-white">Cài đặt QLVB - PA02</button>
              ) : (
                <p className="mt-0.5">
                  {isIOS
                    ? 'Mở bằng Safari, chọn Chia sẻ → Thêm vào màn hình chính.'
                    : 'Trên Android, mở menu Chrome rồi chọn Cài đặt ứng dụng/Thêm vào màn hình chính.'}
                  {' '}Cài ứng dụng lần đầu bằng địa chỉ HTTPS; sau khi cài, có thể dùng và tạo tài khoản khi ngoại tuyến.
                </p>
              )}
            </div>
          </div>
        </div>
        <p className="mt-5 text-center text-[11px] leading-5 text-slate-500">
          Tác giả: Nguyễn Hữu Lợi – Phòng PA02, Công an tỉnh Nghệ An
        </p>
      </section>
    </main>
  );
}

