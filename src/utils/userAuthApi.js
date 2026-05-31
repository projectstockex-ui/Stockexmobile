import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../config';

export const USER_LOGIN_URL = `${API_URL}/user/login`;
export const USER_REGISTER_URL = `${API_URL}/user/register`;
export const USER_PHONE_SETTINGS_URL = `${API_URL}/user/phone-verification-settings`;
export const USER_SEND_OTP_URL = `${API_URL}/user/send-otp`;
export const USER_VERIFY_OTP_URL = `${API_URL}/user/verify-otp`;

/** Same rules as server validateUserRegistration username regex. */
export function deriveUsername(email, fullName) {
  const fromEmail = String(email || '')
    .split('@')[0]
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .slice(0, 20);
  if (fromEmail.length >= 3) return fromEmail;

  const fromName = String(fullName || 'user')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .slice(0, 20);
  if (fromName.length >= 3) return fromName;

  return `u${Date.now().toString(36).slice(-8)}`.slice(0, 20);
}

export function buildRegisterPayload(formData, phoneVerified) {
  const fullName =
    [formData.firstName, formData.lastName].filter(Boolean).join(' ').trim() ||
    String(formData.firstName || '').trim();

  const payload = {
    username: deriveUsername(formData.email, fullName),
    email: String(formData.email || '').trim(),
    password: formData.password,
    fullName,
    phone: String(formData.phone || '').replace(/\D/g, ''),
    phoneVerified: !!phoneVerified,
  };

  const referralCode = String(formData.referralCode || '').trim();
  const adminCode = String(formData.adminCode || '').trim();
  if (referralCode) payload.referralCode = referralCode.toUpperCase();
  if (adminCode) payload.adminCode = adminCode.toUpperCase();

  return payload;
}

/** Flatten login response `{ token, user: {...} }` for mobile screens (web parity). */
export function normalizeStoredUser(raw) {
  if (!raw) return null;
  if (raw.user && typeof raw.user === 'object') {
    return { ...raw.user, token: raw.token || raw.user.token };
  }
  return raw;
}

/** Stockex server login/register return user fields + token at top level. */
export async function persistUserSession(data) {
  if (!data) return;
  const normalized = normalizeStoredUser(data);
  await SecureStore.setItemAsync('user', JSON.stringify(normalized));
  const token = normalized?.token || data.token;
  if (token) {
    await SecureStore.setItemAsync('token', token);
  }
}

export async function loginWithEmailPassword(email, password) {
  const response = await fetch(USER_LOGIN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: String(email).trim(), password }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }
  await persistUserSession(data);
  return data;
}

export async function registerClientUser(formData, phoneVerified) {
  const payload = buildRegisterPayload(formData, phoneVerified);
  const response = await fetch(USER_REGISTER_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Signup failed');
  }
  if (data.token) {
    await persistUserSession(data);
    return data;
  }
  return loginWithEmailPassword(payload.email, payload.password);
}
