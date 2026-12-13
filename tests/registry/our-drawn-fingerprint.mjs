// fingerprint of a layer's engine entry at check time (R16 rows store it as entryHash; a changed entry = re-check)
import { createHash } from 'node:crypto';
export const fingerprint = (e) => createHash('sha256').update(JSON.stringify(e)).digest('hex').slice(0, 16);
