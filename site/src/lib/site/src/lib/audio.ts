// Music is made in the page, not downloaded: a few oscillators and a gentle
// envelope. Nothing to fetch, nothing to license, and it stops when asked.

type Track = 'chimes' | 'piano' | 'box' | 'none';

const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
const BASE = 261.63; // C4

export class Music {
    private ctx: AudioContext | null = null;
    private master: GainNode | null = null;
    private timer: number | null = null;
    private track: Track = 'chimes';
    private step = 0;

    private ensure() {
        if (this.ctx) return this.ctx;
        const Ctor = window.AudioContext || (window as any).webkitAudioContext;
        if (!Ctor) return null;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0;
        this.master.connect(this.ctx.destination);
        return this.ctx;
    }

    private note(freq: number, when: number, dur: number, gain: number, type: OscillatorType) {
        const ctx = this.ctx;
        const master = this.master;
        if (!ctx || !master) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0, when);
        g.gain.linearRampToValueAtTime(gain, when + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        osc.connect(g).connect(master);
        osc.start(when);
        osc.stop(when + dur + 0.05);
    }

    start(track: Track) {
        this.track = track;
        if (track === 'none') return;
        const ctx = this.ensure();
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        if (this.master) {
            this.master.gain.cancelScheduledValues(ctx.currentTime);
            this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
            this.master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.2);
        }
        if (this.timer) return;
        const beat = track === 'box' ? 300 : track === 'piano' ? 420 : 700;
        this.timer = window.setInterval(() => this.tick(), beat);
        this.tick();
    }

    private tick() {
        const ctx = this.ctx;
        if (!ctx) return;
        const now = ctx.currentTime + 0.02;
        const t = this.track;
        if (t === 'chimes') {
            const pick = SCALE[Math.floor(Math.random() * SCALE.length)];
            this.note(BASE * Math.pow(2, pick / 12), now, 2.4, 0.16, 'sine');
            if (Math.random() > 0.6) this.note(BASE * Math.pow(2, (pick + 7) / 12), now + 0.18, 2.0, 0.08, 'sine');
        } else if (t === 'piano') {
            const pattern = [0, 4, 7, 9, 7, 4];
            const pick = SCALE[pattern[this.step % pattern.length]];
            this.note(BASE * Math.pow(2, pick / 12), now, 1.8, 0.18, 'triangle');
            if (this.step % 4 === 0) this.note(BASE / 2 * Math.pow(2, pick / 12), now, 2.2, 0.1, 'sine');
            this.step++;
        } else if (t === 'box') {
            const pick = SCALE[(this.step * 3) % SCALE.length];
            this.note(BASE * 2 * Math.pow(2, pick / 12), now, 1.1, 0.1, 'sine');
            this.step++;
        }
    }

    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        const ctx = this.ctx;
        if (ctx && this.master) {
            this.master.gain.cancelScheduledValues(ctx.currentTime);
            this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
        }
    }

    dispose() {
        this.stop();
        this.ctx?.close();
        this.ctx = null;
    }
}
