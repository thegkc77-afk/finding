// Flower heads built from real geometry: rings of curved petals, textured with
// windows cut from his painted botanical plates. Each ring carries a closed and
// an open pose as a morph target, so a bloom opens by sliding one influence.

import * as THREE from 'three';

export type RingSpec = {
    n: number;
    len: number;
    wid: number;
    curl: number;
    cup: number;
    tilt: number;
    r0: number;
    y: number;
    phase?: number;
};

export type BloomSpec = {
    rings: RingSpec[];
    core?: { r: number; y: number; kind: 'disc' | 'sphere'; color?: string };
    calyx?: boolean;
};

export const BLOOM_SPECS: Record<string, BloomSpec> = {
    rose: {
        calyx: true,
        core: { r: 0.14, y: 0.1, kind: 'sphere' },
        rings: [
            { n: 6, len: 1.0, wid: 0.78, curl: 0.5, cup: 0.16, tilt: 1.2, r0: 0.2, y: 0 },
            { n: 5, len: 0.84, wid: 0.7, curl: 0.56, cup: 0.14, tilt: 0.98, r0: 0.16, y: 0.02, phase: 0.4 },
            { n: 5, len: 0.68, wid: 0.6, curl: 0.62, cup: 0.12, tilt: 0.76, r0: 0.12, y: 0.05, phase: 0.9 },
            { n: 4, len: 0.52, wid: 0.5, curl: 0.7, cup: 0.1, tilt: 0.54, r0: 0.08, y: 0.08, phase: 0.2 },
            { n: 3, len: 0.38, wid: 0.4, curl: 0.76, cup: 0.08, tilt: 0.36, r0: 0.05, y: 0.1, phase: 0.7 },
        ],
    },
    peony: {
        calyx: true,
        core: { r: 0.16, y: 0.12, kind: 'sphere' },
        rings: [
            { n: 7, len: 1.0, wid: 0.86, curl: 0.44, cup: 0.18, tilt: 1.28, r0: 0.22, y: 0 },
            { n: 6, len: 0.88, wid: 0.8, curl: 0.5, cup: 0.16, tilt: 1.04, r0: 0.18, y: 0.02, phase: 0.3 },
            { n: 6, len: 0.76, wid: 0.72, curl: 0.56, cup: 0.14, tilt: 0.84, r0: 0.14, y: 0.05, phase: 0.8 },
            { n: 5, len: 0.64, wid: 0.62, curl: 0.62, cup: 0.12, tilt: 0.64, r0: 0.1, y: 0.08, phase: 0.15 },
            { n: 4, len: 0.5, wid: 0.52, curl: 0.68, cup: 0.1, tilt: 0.46, r0: 0.07, y: 0.1, phase: 0.6 },
            { n: 3, len: 0.38, wid: 0.42, curl: 0.74, cup: 0.08, tilt: 0.3, r0: 0.04, y: 0.12, phase: 0.95 },
        ],
    },
    tulip: {
        calyx: true,
        rings: [
            { n: 3, len: 1.05, wid: 0.62, curl: 0.12, cup: 0.5, tilt: 0.3, r0: 0.18, y: 0 },
            { n: 3, len: 1.0, wid: 0.58, curl: 0.1, cup: 0.52, tilt: 0.24, r0: 0.16, y: 0.02, phase: 1.05 },
            { n: 3, len: 0.8, wid: 0.44, curl: 0.2, cup: 0.44, tilt: 0.18, r0: 0.1, y: 0.06, phase: 0.5 },
        ],
    },
    ranunculus: {
        calyx: true,
        core: { r: 0.1, y: 0.06, kind: 'sphere' },
        rings: [
            { n: 8, len: 0.82, wid: 0.56, curl: 0.44, cup: 0.3, tilt: 1.2, r0: 0.16, y: 0 },
            { n: 7, len: 0.7, wid: 0.5, curl: 0.52, cup: 0.28, tilt: 0.98, r0: 0.13, y: 0.02, phase: 0.35 },
            { n: 7, len: 0.58, wid: 0.44, curl: 0.6, cup: 0.26, tilt: 0.78, r0: 0.1, y: 0.04, phase: 0.75 },
            { n: 6, len: 0.46, wid: 0.38, curl: 0.68, cup: 0.24, tilt: 0.6, r0: 0.07, y: 0.06, phase: 0.1 },
            { n: 5, len: 0.34, wid: 0.3, curl: 0.74, cup: 0.22, tilt: 0.42, r0: 0.04, y: 0.08, phase: 0.55 },
        ],
    },
    sunflower: {
        calyx: true,
        core: { r: 0.44, y: 0.12, kind: 'disc' },
        rings: [
            { n: 18, len: 0.86, wid: 0.4, curl: 0.06, cup: 0.08, tilt: 1.4, r0: 0.36, y: 0 },
            { n: 16, len: 0.72, wid: 0.36, curl: 0.1, cup: 0.1, tilt: 1.16, r0: 0.3, y: 0.03, phase: 0.2 },
        ],
    },
    aster: {
        calyx: true,
        core: { r: 0.3, y: 0.1, kind: 'disc' },
        rings: [
            { n: 22, len: 0.88, wid: 0.28, curl: 0.1, cup: 0.1, tilt: 1.34, r0: 0.24, y: 0 },
            { n: 18, len: 0.74, wid: 0.26, curl: 0.14, cup: 0.1, tilt: 1.12, r0: 0.2, y: 0.03, phase: 0.25 },
            { n: 14, len: 0.58, wid: 0.24, curl: 0.2, cup: 0.12, tilt: 0.9, r0: 0.14, y: 0.05, phase: 0.6 },
        ],
    },
    hydrangea: {
        calyx: true,
        core: { r: 0.2, y: 0.1, kind: 'sphere' },
        rings: [
            { n: 14, len: 0.46, wid: 0.36, curl: 0.3, cup: 0.24, tilt: 1.1, r0: 0.3, y: 0 },
            { n: 12, len: 0.4, wid: 0.32, curl: 0.34, cup: 0.22, tilt: 0.92, r0: 0.24, y: 0.05, phase: 0.3 },
            { n: 10, len: 0.34, wid: 0.28, curl: 0.4, cup: 0.2, tilt: 0.72, r0: 0.17, y: 0.1, phase: 0.7 },
            { n: 8, len: 0.28, wid: 0.24, curl: 0.46, cup: 0.18, tilt: 0.5, r0: 0.1, y: 0.14, phase: 0.1 },
        ],
    },
    carnation: {
        calyx: true,
        core: { r: 0.1, y: 0.08, kind: 'sphere' },
        rings: [
            { n: 8, len: 0.84, wid: 0.44, curl: 0.3, cup: 0.42, tilt: 1.14, r0: 0.16, y: 0 },
            { n: 8, len: 0.72, wid: 0.4, curl: 0.36, cup: 0.44, tilt: 0.94, r0: 0.12, y: 0.03, phase: 0.4 },
            { n: 7, len: 0.6, wid: 0.36, curl: 0.42, cup: 0.42, tilt: 0.74, r0: 0.09, y: 0.06, phase: 0.85 },
            { n: 6, len: 0.46, wid: 0.3, curl: 0.5, cup: 0.4, tilt: 0.54, r0: 0.06, y: 0.09, phase: 0.2 },
        ],
    },
};

function mulberry32(a: number) {
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const SU = 10;
const SV = 6;

/** One petal's local grid: +y runs up the petal, +z is the outward face. */
function petalPoints(len: number, wid: number, curl: number, cup: number) {
    const pos: number[] = [];
    const uv: number[] = [];
    for (let iu = 0; iu <= SU; iu++) {
        const u = iu / SU;
        const w =
            u < 0.6
                ? wid * (0.36 + (u / 0.6) * 0.64)
                : wid * (1 - Math.pow((u - 0.6) / 0.4, 2) * 0.42);
        for (let iv = 0; iv <= SV; iv++) {
            const v = (iv / SV) * 2 - 1;
            const recurve = 0.13 * Math.pow(Math.max(0, (u - 0.55) / 0.45), 2);
            pos.push(v * w, u * len, curl * u * u + cup * 1.6 * v * v * (1 - 0.35 * u) + 0.05 * u * u * u - recurve);
            uv.push((v + 1) / 2, u);
        }
    }
    const idx: number[] = [];
    for (let iu = 0; iu < SU; iu++) {
        for (let iv = 0; iv < SV; iv++) {
            const a = iu * (SV + 1) + iv;
            const b = a + SV + 1;
            const c = a + 1;
            const d = b + 1;
            idx.push(a, c, b, b, c, d);
        }
    }
    return { pos, uv, idx };
}

type RingGeo = { geo: THREE.BufferGeometry; closed: Float32Array };

/** A whole ring of petals as one geometry, with the closed pose as a morph target. */
export function buildRing(spec: RingSpec, seed: number, inner: number): RingGeo {
    const rnd = mulberry32(seed * 7919 + 13);
    const openPos: number[] = [];
    const closedPos: number[] = [];
    const uvs: number[] = [];
    const cols: number[] = [];
    const idx: number[] = [];
    let base = 0;

    const count = spec.n;
    for (let i = 0; i < count; i++) {
        const jitterA = (rnd() - 0.5) * 0.85;
        const jitterT = (rnd() - 0.5) * 0.7;
        const size = 0.78 + rnd() * 0.44;
        const a = (i / count) * Math.PI * 2 + (spec.phase ?? 0) + jitterA;
        const p = petalPoints(spec.len * size, spec.wid * size, spec.curl * (0.85 + rnd() * 0.4), spec.cup * (0.8 + rnd() * 0.5));
        const twist = (rnd() - 0.5) * 0.5;

        // painted window for this petal: a patch of lit petal from the plate,
        // picked from a ring around the heart so it never lands in the deep
        // shadow at the very middle of the flower
        const wsize = 0.22 + rnd() * 0.16;
        const hsize = 0.72 + rnd() * 0.22;
        const cx = 0.5 + (rnd() - 0.5) * 0.5;
        const cy = 0.5 + (rnd() - 0.5) * 0.1;
        const rot = rnd() > 0.85 ? 1 : 0;

        const outward = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));

        for (const pose of ['open', 'closed'] as const) {
            const tilt = pose === 'open' ? spec.tilt + jitterT : spec.tilt * 0.1 + 0.03;
            const shrink = pose === 'open' ? 1 : 0.8;
            const r0 = pose === 'open' ? spec.r0 : spec.r0 * 0.45;
            const q = new THREE.Quaternion().setFromEuler(
                new THREE.Euler(-tilt, a + twist * 0.5, twist, 'YXZ')
            );
            const origin = outward.clone().multiplyScalar(r0);
            origin.y = spec.y;
            const v = new THREE.Vector3();
            for (let k = 0; k < p.pos.length; k += 3) {
                v.set(p.pos[k] * shrink, p.pos[k + 1] * shrink, p.pos[k + 2] * shrink);
                v.applyQuaternion(q).add(origin);
                (pose === 'open' ? openPos : closedPos).push(v.x, v.y, v.z);
            }
        }

        for (let k = 0; k < p.uv.length; k += 2) {
            let u = p.uv[k];
            let v = p.uv[k + 1];
            if (rot === 1) {
                const t = u;
                u = v;
                v = 1 - t;
            } else if (rot === 2) {
                u = 1 - u;
                v = 1 - v;
            } else if (rot === 3) {
                const t = u;
                u = 1 - v;
                v = t;
            }
            uvs.push(cx - wsize / 2 + u * wsize, cy - hsize / 2 + v * hsize);
        }

        // base of the petal sits in shadow, the tip catches the light
        const hj = (rnd() - 0.5) * 0.1;
        for (let k = 0; k < p.pos.length; k += 3) {
            const u = p.pos[k + 1] / (spec.len * size);
            const shade = (0.78 + 0.42 * Math.min(1, u * 1.05)) * (1 - inner * 0.3);
            cols.push(shade * (1 + hj), shade, shade * (1 - hj * 0.8));
        }

        for (const i3 of p.idx) idx.push(base + i3);
        base += p.pos.length / 3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(openPos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    geo.morphAttributes.position = [new THREE.Float32BufferAttribute(closedPos, 3)];
    return { geo, closed: new Float32Array(closedPos) };
}

export type BloomParts = {
    group: THREE.Group;
    rings: { mesh: THREE.Mesh; influence: number }[];
    /** seconds into the bloom before this ring starts opening */
    order: number[];
};

export function buildBloom(specKey: string, texture: THREE.Texture, seed: number): BloomParts {
    const spec = BLOOM_SPECS[specKey] ?? BLOOM_SPECS.rose;
    const group = new THREE.Group();
    const rings: { mesh: THREE.Mesh; influence: number }[] = [];
    const order: number[] = [];

    const mat = new THREE.MeshStandardMaterial({
        map: texture,
        vertexColors: true,
        color: new THREE.Color(1.04, 1.04, 1.04),
        roughness: 0.38,
        metalness: 0.02,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: true,
        emissive: new THREE.Color('#2a1210'),
        emissiveIntensity: 0.1,
    });

    // Petal surface: procedural veins fanning from the base, a base-to-tip
    // lightening, soft falloff at the petal's edge, and light passing through
    // the thin part of the petal where it faces away from the key light.
    mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTip = { value: new THREE.Color(1.04, 1.02, 1.0) };
        shader.uniforms.uGlow = { value: 0.95 };
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec2 vPUv;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPUv = uv;');
        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                '#include <common>\nvarying vec2 vPUv;\nuniform vec3 uTip;\nuniform float uGlow;'
            )
            .replace(
                '#include <color_fragment>',
                `#include <color_fragment>
                float pv = clamp(vPUv.y, 0.0, 1.0);
                float pu = clamp(vPUv.x, 0.0, 1.0);
                // veins: a fan of fine ribs running out to the tip
                float ang = (pu - 0.5) * 3.4;
                float rib = sin((ang * 6.0 + pv * 1.6) * 3.14159);
                rib = smoothstep(0.35, 1.0, abs(rib));
                float vein = 1.0 - 0.42 * rib * (0.25 + 0.75 * pv);
                float midrib = 1.0 + 0.12 * smoothstep(0.06, 0.0, abs(pu - 0.5)) * (0.4 + 0.6 * pv);
                vein *= midrib;
                // faint cross-wrinkles so the surface never reads flat
                vein *= 1.0 - 0.05 * smoothstep(0.6, 1.0, sin(pv * 46.0 + pu * 5.0));
                // the base of the petal sits in its own shadow, the tip catches light
                float grad = mix(0.44, 1.04, smoothstep(0.0, 0.86, pv));
                // soft edge falloff
                float edge = smoothstep(0.0, 0.18, pu) * smoothstep(1.0, 0.82, pu);
                float grain = 1.0 - 0.07 * smoothstep(0.35, 1.0, sin(pv * 74.0 + pu * 9.0));
                diffuseColor.rgb *= vein * grad * grain * mix(0.8, 1.0, edge) * uTip;
                // thin, translucent rim: the petal fades rather than being cut
                diffuseColor.a *= smoothstep(0.0, 0.07, pu) * smoothstep(1.0, 0.93, pu) * smoothstep(1.0, 0.9, pv);
                `
            )
            .replace(
                '#include <emissivemap_fragment>',
                `#include <emissivemap_fragment>
                float thin = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.6);
                totalEmissiveRadiance += diffuseColor.rgb * thin * uGlow * smoothstep(0.15, 1.0, pv);
                `
            );
    };
    mat.customProgramCacheKey = () => 'petal-v1';

    const dense = spec.rings.map((r, ri) => ({
        ...r,
        tilt: r.tilt * (ri === 0 ? 0.86 : 0.95),
        cup: r.cup * 1.3,
        len: r.len * (ri === 0 ? 0.82 : 1),
        n: Math.max(4, Math.round(r.n * 2.3)),
        len: r.len * 0.82,
        wid: r.wid * 1.05,
    }));
    dense.forEach((ring, i) => {
        const { geo } = buildRing(ring, seed + i * 31, i / dense.length);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.morphTargetInfluences = [1];
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        rings.push({ mesh, influence: 1 });
        order.push(i);
    });

    if (spec.core) {
        const coreMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9, metalness: 0, color: '#ffffff' });
        const coreGeo =
            spec.core.kind === 'disc'
                ? new THREE.CircleGeometry(spec.core.r, 28)
                : new THREE.SphereGeometry(spec.core.r, 16, 12);
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.y = spec.core.y;
        if (spec.core.kind === 'disc') core.rotation.x = -Math.PI / 2;
        // the disc shows the very middle of the plate
        const uv = coreGeo.getAttribute('uv') as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) {
            uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * 0.22, 0.5 + (uv.getY(i) - 0.5) * 0.22);
        }
        core.castShadow = true;
        group.add(core);
    }

    if (spec.calyx !== false) {
        const calyx = new THREE.Mesh(
            new THREE.ConeGeometry(0.24, 0.3, 10, 1, true),
            new THREE.MeshStandardMaterial({ color: '#6f8a58', roughness: 0.9, side: THREE.DoubleSide })
        );
        calyx.position.y = -0.08;
        calyx.rotation.x = Math.PI;
        group.add(calyx);
    }

    return { group, rings, order };
}
