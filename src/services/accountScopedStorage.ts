let activeAccountUid: string | null = null;

export function setActiveAccountUid(uid: string | null): void {
  activeAccountUid = uid;
}

export function accountStorageKey(key: string): string {
  const owner = activeAccountUid ? encodeURIComponent(activeAccountUid) : 'signed-out';
  return `qlvb:${owner}:${key}`;
}
