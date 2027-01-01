import React from 'react';
import { useRoute } from './lib/router';
import { decode } from './lib/payload';
import { Landing } from './landing/Landing';
import { Builder } from './builder/Builder';
import { Gift } from './gift/Gift';
import { Link } from './lib/router';

function Lost() {
    return (
        <div className="lost">
            <h1>This link has no flowers in it.</h1>
            <p>The part of the address that carries the bouquet is missing or was cut short.</p>
            <Link to="/" className="btn btn-primary">
                Go to Finding
            </Link>
        </div>
    );
}

export function App() {
    const route = useRoute();
    const gift = React.useMemo(() => (route.kind === 'gift' ? decode(route.payload) : null), [route]);

    if (route.kind === 'gift') {
        if (!gift || gift.stems.length === 0) return <Lost />;
        return <Gift gift={gift} />;
    }
    if (route.kind === 'create') return <Builder key={route.occasion} occasion={route.occasion} />;
    return <Landing />;
}
