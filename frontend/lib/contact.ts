export const HELPLINE_NUMBER = "+919899644177";
export const HELPLINE_DISPLAY = "+91 98996 44177";
export const SUPPORT_EMAIL = "info@tripime.com";

/**
 * Tripime's own Instagram profile, e.g. "https://www.instagram.com/<handle>/".
 * The footer shows the Instagram icon only once this is set.
 */
export const INSTAGRAM_URL = "";

const WHATSAPP_DIGITS = "919899644177";

export function telLink(): string {
  return `tel:${HELPLINE_NUMBER}`;
}

export function mailLink(): string {
  return `mailto:${SUPPORT_EMAIL}`;
}

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`;
}
