// Everything the builder and the renderer share: flowers, colours, vases,
// ribbons, greenery and the music that can play while the bouquet opens.
//
// The art is his own: the painted botanical plates that already live in Finding
// Her, re-cut into petal atlases. Nothing here is drawn from another site.

import roseRed from '../assets/blooms/rose-red.webp';
import roseBlush from '../assets/blooms/rose-blush.webp';
import roseCoral from '../assets/blooms/rose-coral.webp';
import rosePink from '../assets/blooms/rose-pink.webp';
import rosePlum from '../assets/blooms/rose-plum.webp';
import roseYellow from '../assets/blooms/rose-yellow.webp';
import roseIvory from '../assets/blooms/rose-ivory.webp';
import peonyPink from '../assets/blooms/peony-pink.webp';
import peonyIvory from '../assets/blooms/peony-ivory.webp';
import tulipPlum from '../assets/blooms/tulip-plum.webp';
import tulipRed from '../assets/blooms/tulip-red.webp';
import tulipIvory from '../assets/blooms/tulip-ivory.webp';
import ranunculusOrange from '../assets/blooms/ranunculus-orange.webp';
import ranunculusYellow from '../assets/blooms/ranunculus-yellow.webp';
import ranunculusCoral from '../assets/blooms/ranunculus-coral.webp';
import sunflowerGold from '../assets/blooms/sunflower-gold.webp';
import asterViolet from '../assets/blooms/aster-violet.webp';
import hydrangeaWhite from '../assets/blooms/hydrangea-white.webp';
import hydrangeaBlue from '../assets/blooms/hydrangea-blue.webp';
import hydrangeaLavender from '../assets/blooms/hydrangea-lavender.webp';
import hydrangeaBlush from '../assets/blooms/hydrangea-blush.webp';
import carnationCoral from '../assets/blooms/carnation-coral.webp';
import carnationIvory from '../assets/blooms/carnation-ivory.webp';

import leaf from '../assets/foliage/leaf.webp';
import acacia from '../assets/foliage/acacia.webp';
import berries from '../assets/foliage/berries.webp';
import paper from '../assets/tex/paper-kraft.webp';

export const TEX = { leaf, acacia, berries, paper };

export type Colour = { id: string; name: string; art: string };

export type Flower = {
    id: string;
    name: string;
    /** what the flower says, shown when the recipient taps it */
    meaning: string;
    /** head radius in stage units */
    head: number;
    colours: Colour[];
};

export const FLOWERS: Flower[] = [
    {
        id: 'rose',
        name: 'Garden rose',
        meaning: 'Love that does not need many words.',
        head: 0.2,
        colours: [
            { id: 'red', name: 'Red', art: roseRed },
            { id: 'blush', name: 'Blush', art: roseBlush },
            { id: 'coral', name: 'Coral', art: roseCoral },
            { id: 'pink', name: 'Pink', art: rosePink },
            { id: 'plum', name: 'Plum', art: rosePlum },
            { id: 'yellow', name: 'Yellow', art: roseYellow },
            { id: 'ivory', name: 'Cream', art: roseIvory },
        ],
    },
    {
        id: 'peony',
        name: 'Peony',
        meaning: 'Happiness, and a good life together.',
        head: 0.24,
        colours: [
            { id: 'pink', name: 'Pink', art: peonyPink },
            { id: 'ivory', name: 'White', art: peonyIvory },
        ],
    },
    {
        id: 'tulip',
        name: 'Tulip',
        meaning: 'A new beginning.',
        head: 0.17,
        colours: [
            { id: 'plum', name: 'Plum', art: tulipPlum },
            { id: 'red', name: 'Red', art: tulipRed },
            { id: 'ivory', name: 'Cream', art: tulipIvory },
        ],
    },
    {
        id: 'ranunculus',
        name: 'Ranunculus',
        meaning: 'You are charming, exactly as you are.',
        head: 0.16,
        colours: [
            { id: 'orange', name: 'Orange', art: ranunculusOrange },
            { id: 'yellow', name: 'Yellow', art: ranunculusYellow },
            { id: 'coral', name: 'Coral', art: ranunculusCoral },
        ],
    },
    {
        id: 'sunflower',
        name: 'Sunflower',
        meaning: 'Admiration. I look up to you.',
        head: 0.22,
        colours: [{ id: 'gold', name: 'Gold', art: sunflowerGold }],
    },
    {
        id: 'aster',
        name: 'Aster',
        meaning: 'Patience, and quiet devotion.',
        head: 0.19,
        colours: [{ id: 'violet', name: 'Violet', art: asterViolet }],
    },
    {
        id: 'hydrangea',
        name: 'Hydrangea',
        meaning: 'Thank you for understanding.',
        head: 0.2,
        colours: [
            { id: 'white', name: 'White', art: hydrangeaWhite },
            { id: 'blue', name: 'Blue', art: hydrangeaBlue },
            { id: 'lavender', name: 'Lavender', art: hydrangeaLavender },
            { id: 'blush', name: 'Blush', art: hydrangeaBlush },
        ],
    },
    {
        id: 'carnation',
        name: 'Carnation',
        meaning: 'Devotion that lasts.',
        head: 0.18,
        colours: [
            { id: 'coral', name: 'Coral', art: carnationCoral },
            { id: 'ivory', name: 'Ivory', art: carnationIvory },
        ],
    },
];

export const flowerById = (id: string): Flower => FLOWERS.find((f) => f.id === id) ?? FLOWERS[0];
export const colourOf = (f: Flower, id: string): Colour => f.colours.find((c) => c.id === id) ?? f.colours[0];

export type Occasion = { id: string; name: string; note: string; flowers: [string, string][] };

export const OCCASIONS: Occasion[] = [
    {
        id: 'love',
        name: 'Love',
        note: 'Roses, deep and close.',
        flowers: [['rose', 'red'], ['peony', 'pink'], ['rose', 'blush'], ['rose', 'coral'], ['rose', 'red'], ['ranunculus', 'coral'], ['rose', 'plum']],
    },
    {
        id: 'birthday',
        name: 'Birthday',
        note: 'Bright, and a little loud.',
        flowers: [['peony', 'pink'], ['sunflower', 'gold'], ['rose', 'yellow'], ['ranunculus', 'orange'], ['rose', 'coral'], ['tulip', 'red'], ['aster', 'violet']],
    },
    {
        id: 'missyou',
        name: 'Miss you',
        note: 'Blue and quiet.',
        flowers: [['hydrangea', 'blue'], ['aster', 'violet'], ['rose', 'ivory'], ['hydrangea', 'lavender'], ['tulip', 'ivory'], ['rose', 'blush'], ['hydrangea', 'white']],
    },
    {
        id: 'sorry',
        name: 'Sorry',
        note: 'Low, soft colours.',
        flowers: [['tulip', 'ivory'], ['rose', 'ivory'], ['peony', 'ivory'], ['hydrangea', 'blush'], ['rose', 'blush'], ['carnation', 'ivory'], ['tulip', 'plum']],
    },
    {
        id: 'thanks',
        name: 'Thank you',
        note: 'Warm and generous.',
        flowers: [['sunflower', 'gold'], ['rose', 'coral'], ['ranunculus', 'orange'], ['peony', 'pink'], ['rose', 'yellow'], ['carnation', 'coral'], ['rose', 'ivory']],
    },
    {
        id: 'congrats',
        name: 'Congrats',
        note: 'For something worth a whole bouquet.',
        flowers: [['peony', 'pink'], ['rose', 'red'], ['sunflower', 'gold'], ['rose', 'yellow'], ['ranunculus', 'coral'], ['aster', 'violet'], ['rose', 'coral'], ['peony', 'ivory']],
    },
    {
        id: 'getwell',
        name: 'Get well',
        note: 'Fresh, light, easy to look at.',
        flowers: [['hydrangea', 'white'], ['rose', 'ivory'], ['tulip', 'ivory'], ['ranunculus', 'yellow'], ['peony', 'ivory'], ['rose', 'blush'], ['hydrangea', 'blue']],
    },
    {
        id: 'because',
        name: 'Just because',
        note: 'No reason is a good reason.',
        flowers: [['rose', 'blush'], ['tulip', 'plum'], ['aster', 'violet'], ['ranunculus', 'yellow'], ['rose', 'pink'], ['hydrangea', 'lavender'], ['carnation', 'coral']],
    },
    {
        id: 'other',
        name: 'Something else',
        note: 'Start from nothing and build it yourself.',
        flowers: [],
    },
];

export const occasionById = (id: string): Occasion => OCCASIONS.find((o) => o.id === id) ?? OCCASIONS[OCCASIONS.length - 1];

export type Vessel = {
    id: string;
    name: string;
    kind: 'glass' | 'crystal' | 'ceramic' | 'kraft';
    a: string;
    b: string;
    edge: string;
};

export const VESSELS: Vessel[] = [
    { id: 'glass', name: 'Glass vase', kind: 'glass', a: '#e9f1f1', b: '#cfdedd', edge: '#a9bfbe' },
    { id: 'crystal', name: 'Crystal vase', kind: 'crystal', a: '#eef4f6', b: '#c8d8dc', edge: '#9db3b8' },
    { id: 'ceramic', name: 'Ceramic vase', kind: 'ceramic', a: '#c98d74', b: '#a96a52', edge: '#7d4a37' },
    { id: 'kraft', name: 'Kraft paper', kind: 'kraft', a: '#c9a878', b: '#b08c5c', edge: '#8a6a41' },
];

export const vesselById = (id: string): Vessel => VESSELS.find((v) => v.id === id) ?? VESSELS[0];

export type Ribbon = { id: string; name: string; a: string; b: string; c: string };

export const RIBBONS: Ribbon[] = [
    { id: 'ruby', name: 'Ruby', a: '#a83244', b: '#c9576a', c: '#6f1626' },
    { id: 'ivory', name: 'Ivory', a: '#e6d8bf', b: '#f6ecda', c: '#bda57e' },
    { id: 'gold', name: 'Gold', a: '#bd9a45', b: '#e3c475', c: '#8a6d24' },
    { id: 'sage', name: 'Sage', a: '#7e9679', b: '#a4bb9b', c: '#587055' },
    { id: 'navy', name: 'Navy', a: '#2f3e5c', b: '#4d6189', c: '#1b2538' },
    { id: 'plum', name: 'Plum', a: '#7d3255', b: '#ac6088', c: '#4c172e' },
];

export const ribbonById = (id: string): Ribbon => RIBBONS.find((r) => r.id === id) ?? RIBBONS[0];

export type Greenery = {
    id: string;
    name: string;
    note: string;
    /** baby's breath colour, and how much of it */
    breath: string;
    density: number;
    leaves: 'classic' | 'silver' | 'green';
};

export const GREENERY: Greenery[] = [
    { id: 'classic', name: 'Classic', note: 'White baby\u2019s breath, fig leaves and glossy greens', breath: '#fbf7ee', density: 1, leaves: 'classic' },
    { id: 'blush', name: 'Blush pink', note: 'Soft pink baby\u2019s breath among the greens', breath: '#f4cfd2', density: 1.1, leaves: 'classic' },
    { id: 'cloud', name: 'Cloud', note: 'Lots of white baby\u2019s breath, your flowers in a cloud', breath: '#fdfaf3', density: 1.9, leaves: 'green' },
    { id: 'lilac', name: 'Lilac and blue', note: 'Baby\u2019s breath in lilac and soft blue', breath: '#d9d3ee', density: 1.3, leaves: 'silver' },
    { id: 'eucalyptus', name: 'Eucalyptus', note: 'Silver-green eucalyptus with white baby\u2019s breath', breath: '#fbf7ee', density: 0.6, leaves: 'silver' },
];

export const greenById = (id: string): Greenery => GREENERY.find((g) => g.id === id) ?? GREENERY[0];

export type Track = { id: string; name: string; note: string };

export const TRACKS: Track[] = [
    { id: 'chimes', name: 'Soft chimes', note: 'Calm, dreamy tones' },
    { id: 'piano', name: 'Soft piano', note: 'A gentle melody' },
    { id: 'box', name: 'Music box', note: 'A sweet, tinkling tune' },
    { id: 'none', name: 'No music', note: 'Your bouquet opens in silence' },
];

export const SIZES = [1, 3, 7, 12];

export const LIMITS = { to: 24, from: 24, msg: 500, ribbon: 40, stems: 12 };
