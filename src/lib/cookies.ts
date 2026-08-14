export const SESSION_COOKIE = "lhp_radio_session";
export const DEVICE_COOKIE = "lhp_radio_device";
export const SESSION_MAX_AGE = 12 * 60 * 60;
export const DEVICE_MAX_AGE = 365 * 24 * 60 * 60;
export const secureCookie = process.env.NODE_ENV === "production";
