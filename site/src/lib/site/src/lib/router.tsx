import React from 'react';

export type Route = { kind: 'home' } | { kind: 'create'; occasion: string } | { kind: 'gift'; payload: string };

const GIFT = /\/g\/([A-Za-z0-9\-_]+)/;
const LISTENERS = new Set<() => void>();

function currentPath(): string {
    if (typeof window === 'undefined' || !window.location) return '/';
    const hash = window.location.hash || '';
    let decoded = hash;
    try {
        decoded = decodeURIComponent(hash);
    } catch {
        decoded = hash;
    }
    const fromHash = decoded.replace(/^#/, '');
    if (fromHash) return fromHash.startsWith('/') ? fromHash : `/${fromHash}`;
    return window.location.pathname || '/';
}

function parse(): Route {
    if (typeof window === 'undefined' || !window.location) return { kind: 'home' };
    const path = currentPath();
    const gift = GIFT.exec(path);
    if (gift) return { kind: 'gift', payload: gift[1] };
    if (/^\/create/.test(path)) {
        const q = path.split('?')[1] ?? '';
        const m = /(?:^|&)occasion=([a-z]+)/.exec(q);
        return { kind: 'create', occasion: m ? m[1] : 'love' };
    }
    return { kind: 'home' };
}

export function useRoute(): Route {
    const [route, setRoute] = React.useState<Route>(parse);
    React.useEffect(() => {
        const update = () => setRoute(parse());
        LISTENERS.add(update);
        window.addEventListener('hashchange', update);
        window.addEventListener('popstate', update);
        return () => {
            LISTENERS.delete(update);
            window.removeEventListener('hashchange', update);
            window.removeEventListener('popstate', update);
        };
    }, []);
    return route;
}

export function href(path: string): string {
    const clean = path.startsWith('/') ? path : `/${path}`;
    return `#${clean}`;
}

export function navigate(path: string) {
    if (typeof window === 'undefined' || !window.location) return;
    const target = href(path);
    if (window.location.hash === target) {
        LISTENERS.forEach((l) => l());
        return;
    }
    window.location.hash = target;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

export function Link({ to, className, children, onClick }: { to: string; className?: string; children: React.ReactNode; onClick?: () => void }) {
    return (
        <a
            className={className}
            href={href(to)}
            onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                onClick?.();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}
