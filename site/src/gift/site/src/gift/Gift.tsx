import React from 'react';
import type { Gift as GiftData } from '../lib/payload';
import { flowerById, colourOf, TRACKS } from '../data/palette';
import { Stage3D } from '../components/Stage3D';
import { Music } from '../lib/audio';
import { Link } from '../lib/router';

type Phase = 'sealed' | 'reveal' | 'card';

export function Gift({ gift }: { gift: GiftData }) {
    const [phase, setPhase] = React.useState<Phase>('sealed');
    const cardRef = React.useRef<HTMLDivElement | null>(null);

    // when the card arrives, bring it into view on its own: on a phone the
    // stage fills the screen and the card would otherwise land under the fold
    React.useEffect(() => {
        if (phase !== 'card') return;
        const t = window.setTimeout(() => {
            cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
        return () => window.clearTimeout(t);
    }, [phase]);
    const [mode, setMode] = React.useState<'3d' | '2d'>('3d');
    const [run, setRun] = React.useState(0);
    const [sound, setSound] = React.useState(true);
    const [picked, setPicked] = React.useState<number | null>(null);
    const music = React.useRef<Music | null>(null);
    const pickTimer = React.useRef<number | null>(null);

    const track = TRACKS.find((t) => t.id === gift.music) ?? TRACKS[0];

    React.useEffect(() => {
        document.title = gift.to ? `For ${gift.to} — Finding` : 'A bouquet for you — Finding';
    }, [gift.to]);

    React.useEffect(() => {
        return () => {
            music.current?.dispose();
            if (pickTimer.current) clearTimeout(pickTimer.current);
        };
    }, []);

    const open = () => {
        setPhase('reveal');
        setRun((r) => r + 1);
        if (sound && track.id !== 'none') {
            if (!music.current) music.current = new Music();
            music.current.start(track.id as 'chimes' | 'piano' | 'box' | 'none');
        }
    };

    const toggleSound = () => {
        const next = !sound;
        setSound(next);
        if (!next) music.current?.stop();
        else if (track.id !== 'none') {
            if (!music.current) music.current = new Music();
            music.current.start(track.id as 'chimes' | 'piano' | 'box' | 'none');
        }
    };

    const pick = (i: number | null) => {
        setPicked(i);
        if (pickTimer.current) clearTimeout(pickTimer.current);
        if (i !== null) pickTimer.current = window.setTimeout(() => setPicked(null), 5200);
    };

    const again = () => {
        setPhase('sealed');
        setPicked(null);
        setRun((r) => r + 1);
    };

    const bloom = picked !== null && gift.stems[picked] ? gift.stems[picked] : null;
    const bloomFlower = bloom ? flowerById(bloom.f) : null;
    const bloomColour = bloom && bloomFlower ? colourOf(bloomFlower, bloom.c) : null;

    return (
        <div className={`gift gift--${phase}`}>
            <div className="gift-stage">
                {phase !== 'sealed' && (
                    <>
                        <Stage3D
                            gift={gift}
                            animate
                            run={run}
                            mode={mode}
                            onCard={() => setPhase('card')}
                            onPick={pick}
                            revealed={phase === 'card'}
                            className="gift-canvas"
                        />
                        <div className="gift-toggles">
                            <div className="seg">
                                <button className={mode === '2d' ? 'on' : ''} onClick={() => setMode('2d')} aria-pressed={mode === '2d'}>
                                    2D
                                </button>
                                <button className={mode === '3d' ? 'on' : ''} onClick={() => setMode('3d')} aria-pressed={mode === '3d'}>
                                    3D
                                </button>
                            </div>
                            <button className="sound" onClick={toggleSound} aria-label={sound ? 'Turn music off' : 'Turn music on'}>
                                {sound ? '♪ Music on' : '♪ Music off'}
                            </button>
                        </div>
                        {bloomFlower && bloomColour && (
                            <div className="bloom-note" role="status">
                                <strong>
                                    {bloomColour.name} {bloomFlower.name.toLowerCase()}
                                </strong>
                                <span>{bloomFlower.meaning}</span>
                            </div>
                        )}
                        {phase === 'reveal' && (
                            <p className="gift-hint">Turn it with one finger. Tap a flower to hear what it means.</p>
                        )}
                    </>
                )}

                {phase === 'sealed' && (
                    <div className="envelope-wrap">
                        <button className="envelope" onClick={open} aria-label="Open the envelope">
                            <span className="envelope-body" />
                            <span className="envelope-flap" />
                            <span className="envelope-seal" />
                            <span className="envelope-name">{gift.to || 'For you'}</span>
                        </button>
                        <p className="envelope-waiting">A bouquet is waiting for you</p>
                        <button className="btn btn-primary" onClick={open}>
                            Open it
                        </button>
                        <p className="envelope-hint">One tap. It grows, blooms and ties itself.</p>
                    </div>
                )}
            </div>

            {phase === 'card' && (
                <div className="card-sheet" role="dialog" aria-label="Your card" ref={cardRef}>
                    <div className="card-paper">
                        <p className="card-to">{gift.to ? `For ${gift.to}` : 'For you'}</p>
                        <p className="card-msg">{gift.msg || 'I picked these for you.'}</p>
                        {gift.photo ? <img className="card-photo" src={gift.photo} alt="A photo from the sender" /> : null}
                        <p className="card-from">{gift.from ? `— ${gift.from}` : ''}</p>
                    </div>
                    <div className="card-actions">
                        <button className="btn" onClick={again}>
                            Play again
                        </button>
                        <Link to="/create" className="btn btn-primary">
                            Make your own
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
