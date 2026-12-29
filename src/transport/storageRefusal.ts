export type StorageRefusal = 'blocked' | 'full';

const from = (thrown: unknown): StorageRefusal =>
  thrown instanceof DOMException && thrown.name === 'QuotaExceededError' ? 'full' : 'blocked';

export const storageRefusal = {from};
