import React from 'react';
import { BouquetStage } from '../three/stage';
import type { Gift } from '../lib/payload';
import { Bouquet2D } from './Bouquet2D';

export function hasWebGL(): boolean {
    try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        return !!gl;
    } catch {
        return false;
    }
}

type Props = {
    gift: Gift;
    animate?: boolean;
    onCard?: () => void;
    onPick?: (i: number | null) => void;
    mode?: '3d' | '2d';
    className?: string;
    /** how far the reveal has got, for the 2D toggle */
    revealed?: boolean;
    /** bump to play the reveal again */
    run?: number;
};

export function Stage3D({ gift, animate = false, onCard, onPick, mode = '3d', className, revealed, run = 0 }: Props) {
    const ref = React.useRef<HTMLCanvasElement | null>(null);
    const stage = React.useRef<BouquetStage | null>(null);
    const [webgl] = React.useState(() => hasWebGL());
    const events = React.useRef({ onCard, onPick });
    events.current = { onCard, onPick };

    React.useEffect(() => {
        if (!webgl || mode !== '3d') return;
        const canvas = ref.current;
        if (!canvas) return;
        const s = new BouquetStage(canvas, {
            onCard: () => events.current.onCard?.(),
            onPick: (i) => events.current.onPick?.(i),
        });
        stage.current = s;
        const box = canvas.parentElement;
        const resize = () => {
            if (!box) return;
            const r = box.getBoundingClientRect();
            s.resize(r.width, r.height);
        };
        resize();
        const ro = new ResizeObserver(resize);
        if (box) ro.observe(box);
        return () => {
            ro.disconnect();
            s.dispose();
            stage.current = null;
        };
    }, [webgl, mode]);

    const key = React.useMemo(() => JSON.stringify(gift), [gift]);

    React.useEffect(() => {
        const s = stage.current;
        if (!s) return;
        s.setGift(gift, { animate });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, animate, run]);

    if (!webgl || mode === '2d') {
        return <Bouquet2D gift={gift} animate={animate && !revealed} className={className} />;
    }
    return <canvas ref={ref} className={className} aria-label="Your bouquet" />;
}
