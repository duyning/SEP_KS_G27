export const POPULAR_BANK_BINS = [
  '970436', // Vietcombank
  '970422', // MB Bank
  '970407', // Techcombank
  '970418', // BIDV
  '970423', // TPBank
  '970416', // ACB
];

export const MAX_QR_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_QR_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

/**
 * Normalizes Vietnamese text (diacritics + đ/Đ -> ASCII lowercase) for accent-insensitive search.
 */
export function normalizeVietnamese(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Filters bank list by full name, short name, bank code, or BIN (Vietnamese accent & non-accent).
 */
export function filterBanks(banks, query) {
  const list = Array.isArray(banks) ? banks : [];
  const q = normalizeVietnamese(query);
  if (!q) return list;
  return list.filter(bank => {
    const haystack = normalizeVietnamese(
      `${bank.shortName || ''} ${bank.name || ''} ${bank.bankCode || ''} ${bank.bin || ''}`
    );
    return haystack.includes(q);
  });
}

/**
 * Splits real API bank list into Popular Banks (preserving canonical order) and Remaining Banks.
 */
export function splitPopularBanks(banks) {
  const list = Array.isArray(banks) ? banks : [];
  const byBin = new Map(list.map(b => [String(b.bin), b]));
  const popular = [];
  const popularSet = new Set();

  for (const bin of POPULAR_BANK_BINS) {
    const found = byBin.get(bin);
    if (found) {
      popular.push(found);
      popularSet.add(bin);
    }
  }
  const others = list.filter(b => !popularSet.has(String(b.bin)));
  return { popular, others };
}

/**
 * Sanitizes account number input while strictly preserving leading zeros as String.
 */
export function sanitizeAccountNumber(raw) {
  return String(raw ?? '').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
}

/**
 * Visual spacing for the Preview Card ONLY (never persisted to backend/database).
 */
export function formatAccountNumberPreview(raw) {
  const clean = sanitizeAccountNumber(raw);
  if (!clean) return '';
  return clean.replace(/(.{4})(?=.)/g, '$1 ');
}

/**
 * Uppercases and trims redundant spaces on blur without altering Vietnamese legal characters.
 */
export function normalizeAccountHolderForSubmit(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
}

/**
 * Validates an uploaded QR image File before sending to the backend.
 */
export function validateQrImageFile(file) {
  if (!file) return 'Vui lòng chọn tệp ảnh mã QR.';
  const type = String(file.type || '').toLowerCase();
  if (type && !ALLOWED_QR_MIME_TYPES.has(type)) {
    return 'Chỉ hỗ trợ ảnh mã QR định dạng PNG, JPG, JPEG hoặc WEBP.';
  }
  if (typeof file.size === 'number' && file.size > MAX_QR_IMAGE_BYTES) {
    return 'Ảnh mã QR vượt quá dung lượng tối đa 5 MB.';
  }
  if (typeof file.size === 'number' && file.size <= 0) {
    return 'Tệp ảnh mã QR không hợp lệ.';
  }
  return '';
}

/**
 * Human-readable title for either a MANUAL_ACCOUNT or UPLOADED_QR payment account.
 */
export function formatPaymentAccountTitle(acc) {
  if (!acc) return 'Chưa thiết lập';
  if (acc.setupMethod === 'UPLOADED_QR') {
    if (acc.nickname) return acc.nickname;
    if (acc.bankShortName || acc.bankName) return `${acc.bankShortName || acc.bankName} (Ảnh QR)`;
    return 'Ảnh mã QR nhận tiền';
  }
  return `${acc.bankShortName || acc.bankName || 'Ngân hàng'}${acc.nickname ? ` · ${acc.nickname}` : ''}`;
}

/**
 * Validates Payment Account Dialog form values matching backend BankAccountService constraints.
 * Supports both MANUAL_ACCOUNT and UPLOADED_QR methods.
 */
export function validateBankAccountForm({
  setupMethod = 'MANUAL_ACCOUNT',
  bankBin,
  accountNumber,
  accountHolder,
  nickname,
  qrImageId,
}) {
  const errors = {};
  const cleanAcc = sanitizeAccountNumber(accountNumber);
  const cleanHolder = normalizeAccountHolderForSubmit(accountHolder);
  const cleanNick = String(nickname ?? '').trim();

  if (cleanNick.length > 100) {
    errors.nickname = 'Tên gợi nhớ tối đa 100 ký tự.';
  }

  if (setupMethod === 'UPLOADED_QR') {
    if (!qrImageId || !String(qrImageId).trim()) {
      errors.qrImageId = 'Vui lòng tải lên ảnh mã QR nhận tiền.';
    }
    if (cleanAcc && !/^[A-Za-z0-9]{4,32}$/.test(cleanAcc)) {
      errors.accountNumber = 'Số tài khoản gồm 4–32 ký tự chữ hoặc số liền nhau (giữ nguyên số 0 đầu).';
    }
    if (cleanHolder && (cleanHolder.length < 2 || cleanHolder.length > 150)) {
      errors.accountHolder = 'Tên chủ tài khoản phải từ 2 đến 150 ký tự.';
    }
    return errors;
  }

  if (!bankBin || !String(bankBin).trim()) {
    errors.bankBin = 'Vui lòng chọn ngân hàng thụ hưởng.';
  }
  if (!cleanAcc) {
    errors.accountNumber = 'Số tài khoản không được để trống.';
  } else if (!/^[A-Za-z0-9]{4,32}$/.test(cleanAcc)) {
    errors.accountNumber = 'Số tài khoản gồm 4–32 ký tự chữ hoặc số liền nhau (giữ nguyên số 0 đầu).';
  }
  if (!cleanHolder) {
    errors.accountHolder = 'Tên chủ tài khoản không được để trống.';
  } else if (cleanHolder.length < 2 || cleanHolder.length > 150) {
    errors.accountHolder = 'Tên chủ tài khoản phải từ 2 đến 150 ký tự.';
  }
  return errors;
}

/**
 * Returns selected properties that currently use a DIFFERENT custom bank account
 * so the UI can warn the landlord clearly before replacing.
 */
export function detectReplacedProperties(selectedPropertyIds, properties, editingAccountId = null) {
  const selectedSet = new Set(selectedPropertyIds || []);
  return (properties || []).filter(prop => {
    if (!selectedSet.has(prop.propertyId)) return false;
    if (prop.useDefaultAccount) return false;
    if (!prop.customBankAccountId) return false;
    if (editingAccountId != null && Number(prop.customBankAccountId) === Number(editingAccountId)) {
      return false;
    }
    return true;
  });
}

/**
 * Lists human-readable missing required fields for the live configuration summary.
 */
export function getMissingFormItems({
  setupMethod = 'MANUAL_ACCOUNT',
  bankBin,
  accountNumber,
  accountHolder,
  qrImageId,
}) {
  const missing = [];
  if (setupMethod === 'UPLOADED_QR') {
    if (!qrImageId || !String(qrImageId).trim()) missing.push('Ảnh mã QR nhận tiền');
    return missing;
  }
  if (!bankBin) missing.push('Ngân hàng thụ hưởng');
  const cleanAcc = sanitizeAccountNumber(accountNumber);
  if (!cleanAcc || cleanAcc.length < 4) missing.push('Số tài khoản hợp lệ');
  const cleanHolder = normalizeAccountHolderForSubmit(accountHolder);
  if (!cleanHolder || cleanHolder.length < 2) missing.push('Tên chủ tài khoản');
  return missing;
}
