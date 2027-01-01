import React from 'react';
import { EMPTY, encode, linkFor, shareLine, tidy, type Gift } from '../lib/payload';
import {
    FLOWERS,
    GREENERY,
    LIMITS,
    OCCASIONS,
    RIBBONS,
    SIZES,
    TRACKS,
    VESSELS,
    colourOf,
    flowerById,
    greenById,
    occasionById,
    ribbonById,
    vesselById,
} from '../data/palette';
import { Stage3D } from '../components/Stage3D';
import { shrinkPhoto } from '../lib/photo';
import { Link, navigate } from '../lib/router';

const STEPS = ['Flowers', 'Vase and text', 'Photo', 'Send', 'Overview'];

function seed(occasion: string): Gift {
    const occ = occasionById(occasion);
    const stems = occ.flowers.slice(0, 7).map(([f, c]) => ({ f, c }));
    return tidy({ ...EMPTY, occ: occ.id, stems: stems.length ? stems : [{ f: 'rose', c: 'red' }], vessel: 'glass', ribbon: 'ruby', green: 'classic', music: 'chimes', ribbonText: 'For you' });
}

export function Builder({ occasion }: { occasion: string }) {
    const [gift, setGift] = React.useState<Gift>(() => seed(occasion));
    const [step, setStep] = React.useState(1);
    const [mode, setMode] = React.useState<'3d' | '2d'>('3d');
    const [copied, setCopied] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const fileRef = React.useRef<HTMLInputElement | null>(null);

    const set = (patch: Partial<Gift>) => setGift((g) => tidy({ ...g, ...patch }));

    const stageGift = React.useMemo(
        () => ({ ...gift, to: '', from: '', msg: '', photo: '', music: 'none' }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [JSON.stringify(gift.stems), gift.vessel, gift.ribbon, gift.ribbonText, gift.green]
    );

    const link = linkFor(gift);
    const size = gift.stems.length;

    const resize = (n: number) => {
        setGift((g) => {
            const pool = occasionById(g.occ).flowers.length ? occasionById(g.occ).flowers : [['rose', 'red'] as [string, string]];
            const next = [...g.stems];
            while (next.length < n) {
                const [f, c] = pool[next.length % pool.length];
                next.push({ f, c });
            }
            return tidy({ ...g, stems: next.slice(0, n) });
        });
    };

    const addFlower = (f: string, c: string) => {
        setGift((g) => (g.stems.length >= LIMITS.stems ? g : tidy({ ...g, stems: [...g.stems, { f, c }] })));
    };
    const removeAt = (i: number) => setGift((g) => tidy({ ...g, stems: g.stems.filter((_, k) => k !== i) }));

    const onPhoto = async (file: File | undefined) => {
        if (!file) return;
        setBusy(true);
        try {
            const uri = await shrinkPhoto(file);
            set({ photo: uri });
        } finally {
            setBusy(false);
        }
    };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        } catch {
            setCopied(false);
        }
    };

    const next = () => setStep((s) => Math.min(5, s + 1));
    const back = () => (step === 1 ? navigate('/') : setStep((s) => Math.max(1, s - 1)));

    return (
        <div className="builder">
            <header className="b-top">
                <Link to="/" className="brand">
                    Finding
                </Link>
                <div className="steps" aria-label={`Step ${step} of 5`}>
                    {STEPS.map((name, i) => (
                        <button
                            key={name}
                            className={`step ${i + 1 === step ? 'on' : ''} ${i + 1 < step ? 'done' : ''}`}
                            onClick={() => setStep(i + 1)}
                            aria-current={i + 1 === step}
                        >
                            <span className="step-bar" />
                            <span className="step-name">{name}</span>
                        </button>
                    ))}
                </div>
            </header>

            <div className="b-stage">
                <Stage3D gift={stageGift} mode={mode} className="b-canvas" />
                <div className="stage-badges">
                    <div className="seg">
                        <button className={mode === '2d' ? 'on' : ''} onClick={() => setMode('2d')}>
                            2D
                        </button>
                        <button className={mode === '3d' ? 'on' : ''} onClick={() => setMode('3d')}>
                            3D
                        </button>
                    </div>
                    <span className="stage-count">
                        {size} {size === 1 ? 'flower' : 'flowers'}
                        {size >= 3 ? ' · greenery included' : ''}
                    </span>
                </div>
            </div>

            <main className="b-main">
                {step === 1 && (
                    <section>
                        <h1>Your bouquet</h1>
                        <div className="sizes" role="radiogroup" aria-label="Number of flowers">
                            {SIZES.map((n) => (
                                <button
                                    key={n}
                                    role="radio"
                                    aria-checked={size === n}
                                    className={size === n ? 'size on' : 'size'}
                                    onClick={() => resize(n)}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>

                        <p className="lede">
                            {gift.stems.length === 0
                                ? 'Pick a flower to start.'
                                : `${occasionById(gift.occ).name}: ${flowerById(gift.stems[0].f).meaning}`}
                        </p>

                        <div className="picked">
                            {gift.stems.map((s, i) => {
                                const f = flowerById(s.f);
                                const c = colourOf(f, s.c);
                                return (
                                    <button key={`${s.f}-${s.c}-${i}`} className="chip" onClick={() => removeAt(i)} aria-label={`${f.name}, remove`}>
                                        <img src={c.art} alt="" />
                                        {f.name}
                                        <span aria-hidden>×</span>
                                    </button>
                                );
                            })}
                        </div>
                        <p className="hint">Tap a flower below to add it. Tap one above to take it out.</p>

                        <h2>All year round</h2>
                        <ul className="flower-list">
                            {FLOWERS.map((f) => (
                                <li key={f.id}>
                                    <div className="flower-row">
                                        <div>
                                            <strong>{f.name}</strong>
                                            <span>{f.meaning}</span>
                                        </div>
                                        <div className="swatches">
                                            {f.colours.map((c) => (
                                                <button
                                                    key={c.id}
                                                    className="swatch"
                                                    style={{ backgroundImage: `url(${c.art})` }}
                                                    onClick={() => addFlower(f.id, c.id)}
                                                    aria-label={`Add a ${c.name} ${f.name.toLowerCase()}`}
                                                    title={`${c.name} ${f.name}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {step === 2 && (
                    <section>
                        <h1>Pick a vase</h1>
                        <div className="cards">
                            {VESSELS.map((v) => (
                                <button key={v.id} className={`card ${gift.vessel === v.id ? 'on' : ''}`} onClick={() => set({ vessel: v.id })}>
                                    <span className={`vase-icon vase-icon--${v.kind}`} style={{ background: `linear-gradient(160deg, ${v.a}, ${v.b})`, borderColor: v.edge }} />
                                    <span>{v.name}</span>
                                </button>
                            ))}
                        </div>

                        <h2>Greenery and baby&rsquo;s breath</h2>
                        <p className="hint">The greens between your flowers. No extra cost.</p>
                        <div className="cards cards-wide">
                            {GREENERY.map((g) => (
                                <button key={g.id} className={`card card-text ${gift.green === g.id ? 'on' : ''}`} onClick={() => set({ green: g.id })}>
                                    <strong>{g.name}</strong>
                                    <span>{g.note}</span>
                                </button>
                            ))}
                        </div>

                        <h2>Ribbon</h2>
                        <div className="ribbons">
                            {RIBBONS.map((r) => (
                                <button
                                    key={r.id}
                                    className={`ribbon ${gift.ribbon === r.id ? 'on' : ''}`}
                                    style={{ background: `linear-gradient(120deg, ${r.a}, ${r.b})` }}
                                    onClick={() => set({ ribbon: r.id })}
                                    aria-label={r.name}
                                    title={r.name}
                                />
                            ))}
                        </div>
                        <label className="field">
                            <span>Text on the ribbon</span>
                            <input
                                value={gift.ribbonText}
                                maxLength={LIMITS.ribbon}
                                onChange={(e) => set({ ribbonText: e.target.value })}
                                placeholder="For you"
                            />
                            <em>{LIMITS.ribbon - gift.ribbonText.length} characters left</em>
                        </label>

                        <div className="two">
                            <label className="field">
                                <span>Who is it for?</span>
                                <input value={gift.to} maxLength={LIMITS.to} onChange={(e) => set({ to: e.target.value })} placeholder="Lotte" />
                            </label>
                            <label className="field">
                                <span>Who is it from?</span>
                                <input value={gift.from} maxLength={LIMITS.from} onChange={(e) => set({ from: e.target.value })} placeholder="Sam" />
                            </label>
                        </div>

                        <label className="field">
                            <span>Your message</span>
                            <textarea
                                value={gift.msg}
                                maxLength={LIMITS.msg}
                                rows={5}
                                onChange={(e) => set({ msg: e.target.value })}
                                placeholder="Happy birthday. May it be a year full of flowers."
                            />
                            <em>{LIMITS.msg - gift.msg.length} characters left</em>
                        </label>

                        <h2>Music when it opens</h2>
                        <p className="hint">Plays softly while the bouquet opens. They can always turn it off.</p>
                        <div className="cards cards-wide">
                            {TRACKS.map((t) => (
                                <button key={t.id} className={`card card-text ${gift.music === t.id ? 'on' : ''}`} onClick={() => set({ music: t.id })}>
                                    <strong>{t.name}</strong>
                                    <span>{t.note}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {step === 3 && (
                    <section>
                        <h1>
                            Add a photo <em className="optional">(optional)</em>
                        </h1>
                        <p className="hint">It is shrunk on your phone, so the link stays small. One photo, inside the card.</p>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="visually-hidden"
                            onChange={(e) => onPhoto(e.target.files?.[0])}
                        />
                        <div className="photo-row">
                            <button className="btn" onClick={() => fileRef.current?.click()} disabled={busy}>
                                {busy ? 'Shrinking…' : gift.photo ? 'Choose another photo' : 'Choose a photo'}
                            </button>
                            {gift.photo && (
                                <button className="btn btn-quiet" onClick={() => set({ photo: '' })}>
                                    Remove
                                </button>
                            )}
                        </div>
                        {gift.photo && (
                            <figure className="photo-preview">
                                <img src={gift.photo} alt="Your photo" />
                                <figcaption>{Math.round((gift.photo.length * 3) / 4 / 1024)} KB inside the link</figcaption>
                            </figure>
                        )}
                        <p className="hint">
                            A photo makes the link longer, so it is the one part that is a little slower to send. Everything else stays tiny.
                        </p>
                    </section>
                )}

                {step === 4 && (
                    <section>
                        <h1>Send the link</h1>
                        <p className="lede">You send it yourself, by WhatsApp, text or email. The bouquet lives in the link, so there is nothing to deliver and nothing to pay.</p>
                        <label className="field">
                            <span>Your link</span>
                            <textarea readOnly value={link} rows={4} onFocus={(e) => e.currentTarget.select()} />
                            <em>{link.length.toLocaleString()} characters</em>
                        </label>
                        <div className="row">
                            <button className="btn btn-primary" onClick={copy}>
                                {copied ? 'Copied' : 'Copy link'}
                            </button>
                            <a
                                className="btn"
                                href={`https://wa.me/?text=${encodeURIComponent(shareLine(gift))}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Send on WhatsApp
                            </a>
                        </div>
                        <p className="hint">
                            The line that goes with it: <br />
                            <span className="quote">{shareLine(gift).replace(link, '…')}</span>
                        </p>
                    </section>
                )}

                {step === 5 && (
                    <section>
                        <h1>One last look</h1>
                        <div className="summary">
                            <div className="summary-row">
                                <span>For</span>
                                <strong>{gift.to || 'whoever opens it'}</strong>
                            </div>
                            <div className="summary-row">
                                <span>From</span>
                                <strong>{gift.from || 'you'}</strong>
                            </div>
                            <div className="summary-row">
                                <span>Flowers</span>
                                <strong>
                                    {gift.stems
                                        .map((s) => {
                                            const f = flowerById(s.f);
                                            return `${colourOf(f, s.c).name.toLowerCase()} ${f.name.toLowerCase()}`;
                                        })
                                        .join(', ') || 'none yet'}
                                </strong>
                            </div>
                            <div className="summary-row">
                                <span>Vase</span>
                                <strong>{vesselById(gift.vessel).name}</strong>
                            </div>
                            <div className="summary-row">
                                <span>Ribbon</span>
                                <strong>
                                    {ribbonById(gift.ribbon).name}
                                    {gift.ribbonText ? `, “${gift.ribbonText}”` : ''}
                                </strong>
                            </div>
                            <div className="summary-row">
                                <span>Greenery</span>
                                <strong>{greenById(gift.green).name}</strong>
                            </div>
                            <div className="summary-row">
                                <span>Message</span>
                                <strong className="summary-msg">{gift.msg || 'No message yet'}</strong>
                            </div>
                        </div>
                        <div className="row">
                            <a className="btn btn-primary" href={`#/g/${encode(gift)}`} target="_blank" rel="noreferrer">
                                Open the bouquet
                            </a>
                            <button className="btn" onClick={copy}>
                                {copied ? 'Copied' : 'Copy link'}
                            </button>
                        </div>
                        <p className="hint">
                            Nothing is stored: the flowers, the vase, the ribbon, the words and the photo all live in the link.
                        </p>
                    </section>
                )}
            </main>

            <footer className="b-foot">
                <button className="btn btn-quiet" onClick={back}>
                    Back
                </button>
                <span className="foot-note">No account needed</span>
                {step < 5 ? (
                    <button className="btn btn-primary" onClick={next}>
                        Next
                    </button>
                ) : (
                    <button className="btn btn-primary" onClick={copy}>
                        {copied ? 'Copied' : 'Copy link'}
                    </button>
                )}
            </footer>
        </div>
    );
}
