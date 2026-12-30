const idByteCount = 16;

const asHex = (byte: number): string => byte.toString(16).padStart(2, '0');

const fresh = (): string => Array.from(crypto.getRandomValues(new Uint8Array(idByteCount)), asHex).join('');

export const ids = {fresh};
