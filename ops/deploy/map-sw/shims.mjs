// The only Node piece GEV's weather handler uses: a PNG header check.
class Buf extends Uint8Array {
  equals(o) { return this.length === o.length && this.every((v, i) => v === o[i]); }
  readUInt32BE(i) { return new DataView(this.buffer, this.byteOffset, this.byteLength).getUint32(i); }
  toString(_enc, a = 0, b = this.length) { return new TextDecoder().decode(new Uint8Array(this.buffer, this.byteOffset + a, b - a)); }
}
export const Buffer = {
  from: (x, off, len) => (Array.isArray(x) ? Buf.from(x) : typeof x === 'string' ? new Buf(new TextEncoder().encode(x)) : new Buf(x, off, len)),
  concat: (parts) => { const out = new Buf(parts.reduce((n, p) => n + p.byteLength, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.byteLength; } return out; },
  byteLength: (s) => (typeof s === 'string' ? new TextEncoder().encode(s).length : s.byteLength),
};
