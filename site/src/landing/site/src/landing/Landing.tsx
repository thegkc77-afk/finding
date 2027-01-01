import React from 'react';
import { EMPTY, encode, type Gift } from '../lib/payload';
import { FLOWERS, OCCASIONS, TRACKS, VESSELS, colourOf } from '../data/palette';
import { Stage3D } from '../components/Stage3D';
import { Link } from '../lib/router';

const HERO: Gift = {
    ...EMPTY,
    occ: 'love',
    to: 'Lotte',
    from: 'Sam',
    msg: 'Happy birthday. May it be a year full of flowers.',
    vessel: 'glass',
    ribbon: 'ruby',
    ribbonText: 'For you',
    green: 'classic',
    music: 'chimes',
    stems: [
        { f: 'rose', c: 'red' },
        { f: 'peony', c: 'pink' },
        { f: 'rose', c: 'blush' },
        { f: 'tulip', c: 'plum' },
        { f: 'ranunculus', c: 'coral' },
        { f: 'rose', c: 'coral' },
        { f: 'aster', c: 'violet' },
        { f: 'rose', c: 'ivory' },
        { f: 'peony', c: 'ivory' },
    ],
};

const SAMPLE: Gift = {
    ...HERO,
    stems: [
        { f: 'rose', c: 'coral' },
        { f: 'peony', c: 'pink' },
        { f: 'ranunculus', c: 'yellow' },
        { f: 'rose', c: 'blush' },
        { f: 'hydrangea', c: 'white' },
        { f: 'aster', c: 'violet' },
        { f: 'rose', c: 'red' },
    ],
    to: 'Lotte',
    from: 'Sam',
    msg: 'Happy birthday! May it be a year full of flowers.',
    ribbonText: 'For you',
};

export function Landing() {
    React.useEffect(() => {
        document.title = 'Finding — a bouquet that blooms in a link';
    }, []);

    return (
        <div className="home">
            <header className="h-top">
                <Link to="/" className="brand">
                    Finding
                </Link>
                <nav>
                    <a href="#how">How it works</a>
                    <a href="#flowers">Flowers</a>
                    <a href="#questions">Questions</a>
                </nav>
            </header>

            <section className="hero">
                <div className="hero-copy">
                    <h1>
                        Send a bouquet
                        <br />
                        that blooms
                    </h1>
                    <p className="hero-sub">Pick the flowers, write the card, send one link. It grows, opens and ties itself in front of them.</p>
                    <div className="hero-cta">
                        <Link to="/create?occasion=love" className="btn btn-primary btn-lg">
                            Make your bouquet
                        </Link>
                        <a href={`#/g/${encode(SAMPLE)}`} className="btn btn-lg">
                            See one open
                        </a>
                    </div>
                    <p className="hero-note">Free. No account, nothing to install, nothing to pay.</p>
                </div>
                <div className="hero-stage">
                    <Stage3D gift={HERO} className="hero-canvas" />
                    <p className="hero-cap">Drag to turn it</p>
                </div>
            </section>

            <section className="occasions" id="occasions">
                <h2>What is your bouquet for?</h2>
                <p className="section-sub">Pick a stamp. We arrange a bouquet, you make it yours.</p>
                <div className="stamps">
                    {OCCASIONS.map((o) => (
                        <Link key={o.id} to={`/create?occasion=${o.id}`} className="stamp">
                            <span className="stamp-name">{o.name}</span>
                            <span className="stamp-note">{o.note}</span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="how" id="how">
                <h2>Three steps, one link</h2>
                <ol className="how-list">
                    <li>
                        <span className="num">1</span>
                        <h3>Put your bouquet together</h3>
                        <p>
                            Pick 1, 3, 7 or 12 flowers and watch it build in 3D. From three flowers on, greenery and baby&rsquo;s breath go
                            in between them. Choose the vase, the ribbon and the words on it.
                        </p>
                    </li>
                    <li>
                        <span className="num">2</span>
                        <h3>Write the card</h3>
                        <p>Their name, your name, and the few lines you actually mean. A photo if you have one you both like.</p>
                    </li>
                    <li>
                        <span className="num">3</span>
                        <h3>Send the link yourself</h3>
                        <p>You get it right away and send it by WhatsApp, text or email. They tap it and the bouquet opens.</p>
                    </li>
                </ol>
            </section>

            <section className="flowers-sec" id="flowers">
                <h2>Made petal by petal</h2>
                <p className="section-sub">
                    Every bloom is real geometry: rings of curved petals, each one painted with his botanical plates. A rose is thirty
                    petals, a peony forty. They open from the outside in, the way a real one does.
                </p>
                <div className="flower-grid">
                    {FLOWERS.map((f) => {
                        const c = f.colours[0];
                        return (
                            <figure key={f.id} className="flower-card">
                                <img src={colourOf(f, c.id).art} alt={f.name} />
                                <figcaption>
                                    <strong>{f.name}</strong>
                                    <span>{f.meaning}</span>
                                </figcaption>
                            </figure>
                        );
                    })}
                </div>
                <p className="section-sub small">
                    {VESSELS.length} vases and wraps, {TRACKS.length - 1} pieces of music, and a ribbon you can write on.
                </p>
            </section>

            <section className="post">
                <div className="post-copy">
                    <h2>They get post</h2>
                    <p>
                        An envelope with their name on it. They tap it and the stems grow, the flowers open one by one, the ribbon ties
                        itself, and the card arrives last.
                    </p>
                    <ul className="ticks">
                        <li>They turn the bouquet with one finger</li>
                        <li>A tap on a flower tells what it means</li>
                        <li>Music if you chose it, silence if you did not</li>
                        <li>A 2D view for anyone whose phone will not do 3D</li>
                    </ul>
                    <a href={`#/g/${encode(SAMPLE)}`} className="btn btn-primary">
                        Watch one open
                    </a>
                </div>
                <div className="post-stage">
                    <Stage3D gift={SAMPLE} className="post-canvas" />
                </div>
            </section>

            <section className="questions" id="questions">
                <h2>Good to know</h2>
                <div className="faq">
                    <details>
                        <summary>Does the person need an app?</summary>
                        <p>No. The link opens in any browser, on a phone, a tablet or a computer. Nothing to install, no account.</p>
                    </details>
                    <details>
                        <summary>Does the link expire?</summary>
                        <p>No. The bouquet travels inside the link, so there is no file on a server that can be cleaned up or lost.</p>
                    </details>
                    <details>
                        <summary>What does it cost?</summary>
                        <p>Nothing. One flower or twelve, it is the same free link.</p>
                    </details>
                    <details>
                        <summary>Is anything stored?</summary>
                        <p>
                            Nothing. The flowers, the vase, the ribbon, the names, the card and the photo all live in the link. We never
                            see them and have nowhere to keep them.
                        </p>
                    </details>
                    <details>
                        <summary>What if their phone will not do 3D?</summary>
                        <p>The bouquet falls back to a flat painted view with the same flowers, and they can switch between the two.</p>
                    </details>
                    <details>
                        <summary>Can I add a photo?</summary>
                        <p>Yes, one, inside the card. It is shrunk small so the link still sends easily.</p>
                    </details>
                </div>
            </section>

            <footer className="h-foot">
                <Link to="/" className="brand">
                    Finding
                </Link>
                <p>A bouquet in a link. Made by hand, petal by petal.</p>
                <Link to="/create?occasion=love" className="btn">
                    Make your bouquet
                </Link>
            </footer>
        </div>
    );
}
