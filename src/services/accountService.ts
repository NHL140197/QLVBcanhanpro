const ACCOUNTS_KEY = 'qlvb:local-accounts:v1';
const SESSION_KEY = 'qlvb:local-session:v1';
const ACCOUNT_CHANGED_EVENT = 'qlvb-local-account-changed';
const PBKDF2_ITERATIONS = 210_000;

export interface LocalAccountUser {
  uid: string;
  email: null;
  displayName: string;
}

type LocalAccountRecord = {
  uid: string;
  username: string;
  salt: string;
  passwordHash: string;
};

type AccountRegistry = Record<string, LocalAccountRecord>;

function readRegistry(): AccountRegistry {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as AccountRegistry
      : {};
  } catch {
    return {};
  }
}

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

function getAccountForUid(uid: string | null): LocalAccountUser | null {
  if (!uid) return null;
  const record = Object.values(readRegistry()).find((account) => account.uid === uid);
  return record ? { uid: record.uid, email: null, displayName: record.username } : null;
}

function notifyAccountChanged(): void {
  window.dispatchEvent(new Event(ACCOUNT_CHANGED_EVENT));
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function derivePasswordHash(password: string, saltHex: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Trình duyệt cần HTTPS và Web Crypto để tạo tài khoản ngoại tuyến.');
  }
  const salt = Uint8Array.from(saltHex.match(/.{2}/g) || [], (part) => Number.parseInt(part, 16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    key,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

function validateUsername(username: string): string {
  const normalized = normalizeUsername(username);
  if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(normalized)) {
    throw new Error('Tên tài khoản cần có 3–24 ký tự: chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.');
  }
  return normalized;
}

function activateAccount(uid: string): void {
  localStorage.setItem(SESSION_KEY, uid);
  notifyAccountChanged();
}

export function subscribeToAccount(onChange: (user: LocalAccountUser | null) => void): () => void {
  const update = () => onChange(getAccountForUid(localStorage.getItem(SESSION_KEY)));
  update();
  window.addEventListener(ACCOUNT_CHANGED_EVENT, update);
  window.addEventListener('storage', update);
  return () => {
    window.removeEventListener(ACCOUNT_CHANGED_EVENT, update);
    window.removeEventListener('storage', update);
  };
}

export async function signInToAccount(username: string, password: string): Promise<void> {
  const normalized = validateUsername(username);
  const account = readRegistry()[normalized];
  if (!account) throw new Error('Không tìm thấy tài khoản trên thiết bị này. Hãy tạo tài khoản trước.');
  const passwordHash = await derivePasswordHash(password, account.salt);
  if (passwordHash !== account.passwordHash) throw new Error('Tên tài khoản hoặc mật khẩu chưa chính xác.');
  activateAccount(account.uid);
}

export async function createAccount(username: string, password: string): Promise<void> {
  const normalized = validateUsername(username);
  const registry = readRegistry();
  if (registry[normalized]) throw new Error('Tên tài khoản này đã được tạo trên thiết bị. Hãy đăng nhập.');
  if (password.length < 8) throw new Error('Mật khẩu cần có ít nhất 8 ký tự.');

  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = bytesToHex(saltBytes);
  const uid = `local_${crypto.randomUUID()}`;
  const passwordHash = await derivePasswordHash(password, salt);
  registry[normalized] = { uid, username: normalized, salt, passwordHash };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(registry));
  activateAccount(uid);
}

export async function signOutOfAccount(): Promise<void> {
  localStorage.removeItem(SESSION_KEY);
  notifyAccountChanged();
}

export function getAccountErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Chưa thể xử lý tài khoản trên thiết bị này. Hãy thử lại.';
}

