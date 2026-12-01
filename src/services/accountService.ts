import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const ACCOUNT_APP_NAME = 'qlvb-account';
const defaultApp = getApps().some((app) => app.name === '[DEFAULT]')
  ? getApp()
  : initializeApp(firebaseConfig);
const accountApp = getApps().some((app) => app.name === ACCOUNT_APP_NAME)
  ? getApp(ACCOUNT_APP_NAME)
  : initializeApp(firebaseConfig, ACCOUNT_APP_NAME);

void defaultApp;

export const accountAuth = getAuth(accountApp);

export function subscribeToAccount(onChange: (user: User | null) => void): () => void {
  return onAuthStateChanged(accountAuth, onChange);
}

export async function signInToAccount(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(accountAuth, email.trim(), password);
}

export async function createAccount(email: string, password: string): Promise<void> {
  await createUserWithEmailAndPassword(accountAuth, email.trim(), password);
}

export async function sendAccountPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(accountAuth, email.trim());
}

export async function signOutOfAccount(): Promise<void> {
  await signOut(accountAuth);
}

export function getAccountErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Địa chỉ email chưa đúng định dạng.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email hoặc mật khẩu chưa chính xác.';
    case 'auth/email-already-in-use':
      return 'Email này đã có tài khoản. Hãy đăng nhập.';
    case 'auth/weak-password':
      return 'Mật khẩu cần có ít nhất 6 ký tự.';
    case 'auth/too-many-requests':
      return 'Bạn đã thử quá nhiều lần. Hãy chờ một lúc rồi thử lại.';
    case 'auth/network-request-failed':
      return 'Không có kết nối mạng. Hãy kiểm tra Internet rồi thử lại.';
    case 'auth/operation-not-allowed':
      return 'Đăng nhập email/mật khẩu chưa được bật trong Firebase Authentication.';
    case 'auth/unauthorized-domain':
      return 'Tên miền hiện tại chưa được thêm vào danh sách Authorized domains của Firebase.';
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return 'Firebase API key không hợp lệ. Kiểm tra firebase-applet-config.json.';
    case 'auth/app-not-authorized':
      return 'Ứng dụng chưa được phép dùng Firebase project này. Kiểm tra API key và cấu hình Firebase.';
    case 'auth/unverified-email':
      return 'Email chưa được xác minh. Hãy mở thư xác minh Firebase gửi tới hộp thư của bạn.';
    case 'auth/user-disabled':
      return 'Tài khoản này đã bị vô hiệu hóa trong Firebase. Hãy liên hệ quản trị viên.';
    default:
      return code
        ? `Firebase chưa thể xác thực tài khoản (mã ${code}). Kiểm tra cấu hình Firebase hoặc thử lại sau.`
        : 'Chưa thể xác thực tài khoản. Hãy kiểm tra kết nối mạng rồi thử lại.';
  }
}
