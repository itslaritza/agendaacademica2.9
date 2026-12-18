const LOCK_STORAGE_KEY = 'vk_lock_v1';
const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const DERIVED_BITS = 256;

export interface LockConfig {
  saltHex: string;
  hashHex: string;
  iterations: number;
  updatedAt: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function deriveHashHex(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<string> {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Tu navegador no admite el cifrado local seguro.');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const saltBuffer = salt.buffer.slice(salt.byteOffset, salt.byteOffset + salt.byteLength) as ArrayBuffer;
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    DERIVED_BITS,
  );
  return bytesToHex(new Uint8Array(bits));
}

export function getLockConfig(): LockConfig | null {
  try {
    const raw = window.localStorage.getItem(LOCK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LockConfig>;
    if (
      typeof parsed.saltHex === 'string' &&
      parsed.saltHex.length >= 16 &&
      typeof parsed.hashHex === 'string' &&
      parsed.hashHex.length >= 32
    ) {
      return {
        saltHex: parsed.saltHex,
        hashHex: parsed.hashHex,
        iterations:
          typeof parsed.iterations === 'number' && parsed.iterations > 0
            ? parsed.iterations
            : PBKDF2_ITERATIONS,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function hasPasswordConfigured(): boolean {
  return getLockConfig() !== null;
}

export async function setLocalPassword(password: string): Promise<void> {
  if (password.length < 4) {
    throw new Error('La contraseña debe tener al menos 4 caracteres.');
  }
  const salt = new Uint8Array(SALT_BYTES);
  window.crypto.getRandomValues(salt);
  const hashHex = await deriveHashHex(password, salt, PBKDF2_ITERATIONS);
  const config: LockConfig = {
    saltHex: bytesToHex(salt),
    hashHex,
    iterations: PBKDF2_ITERATIONS,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(config));
}

export async function verifyLocalPassword(password: string): Promise<boolean> {
  const config = getLockConfig();
  if (!config) return true;
  if (!password) return false;
  const salt = hexToBytes(config.saltHex);
  const computed = await deriveHashHex(password, salt, config.iterations);
  return timingSafeEqualHex(computed, config.hashHex);
}

export function clearLocalPassword(): void {
  window.localStorage.removeItem(LOCK_STORAGE_KEY);
}
