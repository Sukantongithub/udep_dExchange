import crypto from "crypto";

/**
 * Encryption utilities for data at rest
 */

const ALGORITHM = "aes-256-cbc";

export const encryptData = (text, key) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(key), iv);

  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);

  return iv.toString("hex") + ":" + encrypted.toString("hex");
};

export const decryptData = (text, key) => {
  const parts = text.split(":");
  const iv = Buffer.from(parts.shift(), "hex");
  const encryptedText = Buffer.from(parts.join(":"), "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(key), iv);

  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);

  return decrypted.toString();
};

/**
 * Generate per-tenant encryption key
 */
export const generateTenantKey = () => {
  return crypto.randomBytes(32).toString("hex");
};

/**
 * Hash sensitive data
 */
export const hashData = (data) => {
  return crypto.createHash("sha256").update(data).digest("hex");
};
