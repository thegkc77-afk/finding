import React from 'react';
import type { Gift } from '../lib/payload';
import { flowerById, colourOf, vesselById, ribbonById, greenById } from '../data/palette';
import { arrange } from '../three/stage';

/**
 * The flat bouquet. It is the fallback when a device has no WebGL, and the 2D
 * side of the 2D/3D switch. Same arrangement maths as the 3D stage, drawn with
 * his painted blooms on stems.
 */
export function Bouquet2D({ gift, animate, className }: { gift: Gift; animate?: boolean; className?: string }) {
    const places = arrange(gift.stems.length);
    const vessel = vesselById(gift.vessel);
    const ribbon = ribbonById(gift.ribbon);
    const green = greenById(gift.green);
    const W = 300;
    const H = 400;
    const u = H / 2.4;
    const px = (x: number) => W / 2 + x * u;
    const py = (y: number) => H - y * u;

    const breath = [];
    const n = Math.round(16 * green.density);
    for (let i = 0; i < n; i++) {
        const a = i * 2.39996;
        const r = 0.1 + 0.34 * Math.sqrt((i + 1) / n);
        breath.push({ x: px(Math.cos(a) * r), y: py(1.45 + 0.45 * Math.sin((i / n) * Math.PI)) });
    }

    return (
        <div className={`bq2 ${className ?? ''}`} aria-label="Your bouquet, flat">
            <svg viewBox={`0 0 ${W} ${H}`} className="bq2-svg" role="img">
                <defs>
                    {gift.stems.map((s, i) => {
                        const f = flowerById(s.f);
                        const c = colourOf(f, s.c);
                        const r = f.head * u;
                        return (
                            <clipPath id={`c${i}`} key={i}>
                                <circle cx={px(places[i].x)} cy={py(places[i].y)} r={r} />
                            </clipPath>
                        );
                    })}
                </defs>
                {gift.stems.map((s, i) => (
                    <path
                        key={`s${i}`}
                        d={`M ${px(0)} ${py(0.5)} C ${px(places[i].x * 0.5)} ${py(0.9)}, ${px(places[i].x * 0.85)} ${py(places[i].y - 0.5)}, ${px(places[i].x)} ${py(places[i].y - 0.08)}`}
                        stroke={i % 2 ? '#6c8a55' : '#5d7a4a'}
                        strokeWidth={2}
                        fill="none"
                        className={animate ? 'bq2-stem bq2-anim' : 'bq2-stem'}
                        style={animate ? { animationDelay: `${0.25 + i * 0.06}s` } : undefined}
                    />
                ))}
                {breath.map((b, i) => (
                    <circle key={`b${i}`} cx={b.x} cy={b.y} r={1.9} fill={green.breath} className={animate ? 'bq2-anim bq2-fade' : ''} style={animate ? { animationDelay: `${0.9 + i * 0.02}s` } : undefined} />
                ))}
                {gift.stems.map((s, i) => {
                    const f = flowerById(s.f);
                    const c = colourOf(f, s.c);
                    const r = f.head * u * places[i].s;
                    return (
                        <image
                            key={`f${i}`}
                            href={c.art}
                            x={px(places[i].x) - r}
                            y={py(places[i].y) - r}
                            width={r * 2}
                            height={r * 2}
                            clipPath={`url(#c${i})`}
                            className={animate ? 'bq2-anim bq2-bloom' : ''}
                            style={animate ? { animationDelay: `${0.5 + i * 0.16}s` } : undefined}
                        />
                    );
                })}
                {vessel.kind === 'kraft' ? (
                    <path d={`M ${px(-0.34)} ${py(0.66)} L ${px(0.34)} ${py(0.66)} L ${px(0.24)} ${py(0)} L ${px(-0.24)} ${py(0)} Z`} fill="url(#kraft)" />
                ) : (
                    <g>
                        <path
                            d={`M ${px(-0.23)} ${py(0.62)} C ${px(-0.31)} ${py(0.45)}, ${px(-0.3)} ${py(0.2)}, ${px(-0.24)} ${py(0.04)} L ${px(0.24)} ${py(0.04)} C ${px(0.3)} ${py(0.2)}, ${px(0.31)} ${py(0.45)}, ${px(0.23)} ${py(0.62)} Z`}
                            fill={vessel.a}
                            fillOpacity={vessel.kind === 'ceramic' ? 1 : 0.55}
                            stroke={vessel.edge}
                            strokeWidth={1.2}
                        />
                        {vessel.kind !== 'ceramic' && (
                            <path
                                d={`M ${px(-0.2)} ${py(0.5)} L ${px(-0.17)} ${py(0.06)} L ${px(0.17)} ${py(0.06)} L ${px(0.2)} ${py(0.5)} Z`}
                                fill="#cfe3df"
                                fillOpacity={0.45}
                            />
                        )}
                    </g>
                )}
                <rect x={px(-0.25)} y={py(0.64)} width={px(0.25) - px(-0.25)} height={10} rx={2} fill={ribbon.a} />
                <defs>
                    <linearGradient id="kraft" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#d9bd92" />
                        <stop offset="100%" stopColor="#b08c5c" />
                    </linearGradient>
                </defs>
            </svg>
            {gift.ribbonText ? (
                <span className="bq2-ribbon-text" style={{ color: '#fff6ea' }}>
                    {gift.ribbonText}
                </span>
            ) : null}
        </div>
    );
}
