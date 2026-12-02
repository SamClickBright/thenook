/**
 * Contact-field rules shared by the browser (instant feedback) and the API
 * route (the check that counts). Kept dependency-free so the client bundle
 * stays small.
 */

export interface ContactInput {
  name: string;
  email: string;
  phone: string;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;

/**
 * Normalise a phone number to E.164. Local numbers (leading 0) are assumed to
 * be in the venue's country. Returns null if it doesn't look like a real number.
 */
export function normalisePhone(raw: string, countryCode: string): string | null {
  let s = raw.trim().replace(/[\s().\-/]/g, "");
  if (s.startsWith("00")) s = `+${s.slice(2)}`;

  if (s.startsWith("+")) {
    if (!/^\+[1-9]\d{7,14}$/.test(s)) return null;
    if (s.startsWith(`+${countryCode}`)) {
      // Fix the common "+44 07…" mistake.
      let national = s.slice(countryCode.length + 1);
      if (national.startsWith("0")) national = national.slice(1);
      if (!/^[1-9]\d{7,10}$/.test(national)) return null;
      return `+${countryCode}${national}`;
    }
    return s;
  }

  if (/^0[1-9]\d{7,10}$/.test(s)) return `+${countryCode}${s.slice(1)}`;
  return null;
}

export function splitName(full: string): { first: string; last: string } {
  const parts = full.trim().replace(/\s+/g, " ").split(" ");
  const first = parts.shift() ?? "";
  return { first, last: parts.join(" ") };
}

export function validateContact(input: ContactInput, countryCode: string): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();

  if (name.length < 2) errors.name = "Please enter your name.";
  else if (name.length > 80) errors.name = "That name is a little long. Please shorten it.";
  else if (!NAME.test(name)) errors.name = "Please use letters only.";

  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > 254 || !EMAIL.test(email))
    errors.email = "That email doesn’t look right. Please check it.";

  if (!input.phone.trim()) errors.phone = "Please enter your phone number.";
  else if (!normalisePhone(input.phone, countryCode))
    errors.phone = "That number doesn’t look right. Please check it.";

  return errors;
}
