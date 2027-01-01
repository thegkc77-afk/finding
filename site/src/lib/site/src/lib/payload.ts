// The bouquet travels inside the link: no server, no account, no expiry.
// v1 is JSON, deflated by nothing but its own brevity, then base64url in the hash.

import { LIMITS } from '../data/palette';

export type Stem = { f: string; c: string };

export type Gift = {
    v: 1;
    occ: string;
    to: string;
    from: string;
    msg: string;
    vessel: string;
    ribbon: string;
    ribbonText: string;
    green: string;
    music: string;
    stems: Stem[];
    /** small compressed photo as a data URI, or '' */
    photo: string;
};

export const EMPTY: Gift = {
    v: 1,
    occ: 'love',
    to: '',
    from: '',
    msg: '',
    vessel: 'glass',
    ribbon: 'ruby',
    ribbonText: 'For you',
    green: 'classic',
    music: 'chimes',
    stems: [],
    photo: '',
};

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);

export function tidy(g: Gift): Gift {
    return {
        v: 1,
        occ: g.occ,
        to: cut(g.to, LIMITS.to),
        from: cut(g.from, LIMITS.from),
        msg: cut(g.msg, LIMITS.msg),
        vessel: g.vessel,
        ribbon: g.ribbon,
        ribbonText: cut(g.ribbonText, LIMITS.ribbon),
        green: g.green,
        music: g.music,
        stems: g.stems.slice(0, LIMITS.stems),
        photo: g.photo,
    };
}

function toB64Url(bytes: Uint8Array): string {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64Url(s: string): Uint8Array {
    const clean = s.replace(/-/g, '+').replace(/_/g, '/');
    const pad = clean.length % 4 ? '='.repeat(4 - (clean.length % 4)) : '';
    const raw = atob(clean + pad);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
}

export function encode(g: Gift): string {
    const json = JSON.stringify(tidy(g));
    return toB64Url(new TextEncoder().encode(json));
}

export function decode(payload: string): Gift | null {
    try {
        const json = new TextDecoder().decode(fromB64Url(payload));
        const raw = JSON.parse(json) as Partial<Gift>;
        if (!raw || !Array.isArray(raw.stems)) return null;
        return tidy({ ...EMPTY, ...raw, v: 1 } as Gift);
    } catch {
        return null;
    }
}

export function linkFor(g: Gift): string {
    const base = window.location.origin + window.location.pathname;
    return `${base}#/g/${encode(g)}`;
}

/** The line to paste next to the link. */
export function shareLine(g: Gift): string {
    const who = g.to ? `${g.to}, ` : '';
    return `${who}I made you a bouquet. Open it here: ${linkFor(g)}`;
}
