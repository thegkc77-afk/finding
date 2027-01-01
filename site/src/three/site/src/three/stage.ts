// The stage: a real three.js bouquet. Vase, stems, leaves, blooms and ribbon are
// built from the gift data; the reveal grows the stems, opens the blooms ring by
// ring, ties the ribbon and hands the card back to the page.

import * as THREE from 'three';
import type { Gift } from '../lib/payload';
import { flowerById, colourOf, vesselById, ribbonById, greenById, TEX } from '../data/palette';
import { buildBloom } from './blooms';

const NECK_Y = 0.62;

type Placed = { x: number; y: number; z: number; s: number };

export function arrange(n: number): Placed[] {
    const out: Placed[] = [];
    for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0 : i / (n - 1);
        const a = i * 2.39996 + 0.6;
        const r = n === 1 ? 0.02 : 0.06 + 0.22 * Math.sqrt(t);
        out.push({
            x: Math.cos(a) * r,
            y: 1.44 - 0.22 * t,
            z: Math.sin(a) * r * 0.85,
            s: 1.08 - 0.16 * t,
        });
    }
    return out;
}

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const easeInOut = (x: number) => {
    const k = Math.min(1, Math.max(0, x));
    return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
};

type BloomEntry = {
    group: THREE.Group;
    rings: { mesh: THREE.Mesh }[];
    delay: number;
    phase: number;
};

export type StageEvents = {
    onCard?: () => void;
    onPick?: (index: number | null) => void;
};

export class BouquetStage {
    readonly renderer: THREE.WebGLRenderer;
    readonly scene: THREE.Scene;
    readonly camera: THREE.PerspectiveCamera;
    private canvas: HTMLCanvasElement;
    private root = new THREE.Group();
    private vesselGroup = new THREE.Group();
    private stemGroup = new THREE.Group();
    private leafGroup = new THREE.Group();
    private bloomGroup = new THREE.Group();
    private ribbonGroup = new THREE.Group();
    private breath: THREE.InstancedMesh | null = null;
    private blooms: BloomEntry[] = [];
    private stems: { mesh: THREE.Mesh; count: number; delay: number }[] = [];
    private leaves: { obj: THREE.Object3D; delay: number }[] = [];
    private vaseMats: THREE.Material[] = [];
    private ribbonObjs: { obj: THREE.Object3D; delay: number; from: number }[] = [];
    private textures = new Map<string, THREE.Texture>();
    private raf = 0;
    private clock = new THREE.Clock();
    private t = 0;
    private revealing = false;
    private revealed = false;
    private cardFired = false;
    private events: StageEvents;
    private dragYaw = 0;
    private dragPitch = 0;
    private velYaw = 0;
    private pointer: { x: number; y: number; down: boolean; moved: number; id: number } | null = null;
    private raycaster = new THREE.Raycaster();
    private width = 1;
    private height = 1;
    private gift: Gift | null = null;
    private disposed = false;

    constructor(canvas: HTMLCanvasElement, events: StageEvents = {}) {
        this.canvas = canvas;
        this.events = events;
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

        const hemi = new THREE.HemisphereLight('#fffaf6', '#a58a72', 1.05);
        this.scene.add(hemi);

        const key = new THREE.DirectionalLight('#fff6ea', 1.5);
        key.position.set(2.4, 4.2, 3.2);
        key.castShadow = true;
        key.shadow.mapSize.set(2048, 2048);
        key.shadow.camera.near = 0.5;
        key.shadow.camera.far = 14;
        key.shadow.camera.left = -2;
        key.shadow.camera.right = 2;
        key.shadow.camera.top = 3;
        key.shadow.camera.bottom = -1;
        key.shadow.bias = -0.0008;
        this.scene.add(key);

        const fill = new THREE.DirectionalLight('#ffe7ef', 0.75);
        fill.position.set(-3, 2.2, -1.6);
        this.scene.add(fill);

        const rim = new THREE.DirectionalLight('#fff3e2', 1.15);
        rim.position.set(-0.6, 2.6, -3.8);
        this.scene.add(rim);

        const side = new THREE.DirectionalLight('#fff8f0', 0.55);
        side.position.set(-3.2, 1.8, 2.2);
        this.scene.add(side);

        const bounce = new THREE.DirectionalLight('#ffe3c8', 0.4);
        bounce.position.set(0.6, -1.6, 2.4);
        this.scene.add(bounce);

        this.root.add(this.vesselGroup, this.stemGroup, this.leafGroup, this.bloomGroup, this.ribbonGroup);
        this.scene.add(this.root);

        const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.16 }));
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        this.bindPointer();
        this.loop();
    }

    // ---------- textures ----------
    private tex(url: string): THREE.Texture {
        const hit = this.textures.get(url);
        if (hit) return hit;
        const t = new THREE.TextureLoader().load(url);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
        this.textures.set(url, t);
        return t;
    }

    /** A soft version of a painted plate: the petal colour field without the
     *  hard painted outlines, which read as creases when stretched on geometry. */
    private softTex(url: string): THREE.Texture {
        const key = url + '#soft';
        const hit = this.textures.get(key);
        if (hit) return hit;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 256;
        const ctx = canvas.getContext('2d');
        const small = document.createElement('canvas');
        small.width = small.height = 26;
        const sctx = small.getContext('2d');
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        img.onload = () => {
            if (!ctx || !sctx) return;
            sctx.imageSmoothingQuality = 'high';
            // only the heart of the plate: the bloom, never the white paper around it
            const iw = img.width, ih = img.height;
            const side = Math.min(iw, ih) * 0.62;
            sctx.drawImage(img, (iw - side) / 2, (ih - side) / 2, side, side, 0, 0, 26, 26);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(small, 0, 0, 256, 256);
            // lift the deepest shadows so petals stay painted, not muddy
            ctx.fillStyle = 'rgba(255, 250, 245, 0.12)';
            ctx.fillRect(0, 0, 256, 256);
            ctx.filter = 'saturate(1.35) contrast(1.06)';
            ctx.drawImage(canvas, 0, 0);
            ctx.filter = 'none';
            tex.needsUpdate = true;
        };
        img.src = url;
        this.textures.set(key, tex);
        return tex;
    }

    // ---------- build ----------
    private clear() {
        for (const g of [this.vesselGroup, this.stemGroup, this.leafGroup, this.bloomGroup, this.ribbonGroup]) {
            g.traverse((o) => {
                const m = o as THREE.Mesh;
                if (m.geometry) m.geometry.dispose();
            });
            g.clear();
        }
        this.blooms = [];
        this.stems = [];
        this.leaves = [];
        this.ribbonObjs = [];
        this.vaseMats = [];
        this.breath = null;
    }

    setGift(gift: Gift, opts: { animate?: boolean } = {}) {
        this.clear();
        this.gift = gift;
        this.buildVessel(gift);
        this.buildStems(gift);
        this.buildBlooms(gift);
        this.buildGreenery(gift);
        this.buildRibbon(gift);
        this.t = 0;
        this.cardFired = false;
        this.revealing = !!opts.animate;
        this.revealed = !opts.animate;
        if (!opts.animate) this.finish();
        else this.start();
    }

    private buildVessel(gift: Gift) {
        const v = vesselById(gift.vessel);
        const g = this.vesselGroup;
        if (v.kind === 'glass' || v.kind === 'crystal') {
            // glass: a slim bottle; crystal: the same bottle cut in facets
            const pts: THREE.Vector2[] =
                v.kind === 'crystal'
                    ? [
                          new THREE.Vector2(0.001, 0),
                          new THREE.Vector2(0.14, 0),
                          new THREE.Vector2(0.17, 0.04),
                          new THREE.Vector2(0.175, 0.3),
                          new THREE.Vector2(0.15, 0.44),
                          new THREE.Vector2(0.105, 0.55),
                          new THREE.Vector2(0.115, 0.64),
                      ]
                    : [
                          new THREE.Vector2(0.001, 0),
                          new THREE.Vector2(0.155, 0),
                          new THREE.Vector2(0.185, 0.03),
                          new THREE.Vector2(0.195, 0.2),
                          new THREE.Vector2(0.19, 0.36),
                          new THREE.Vector2(0.155, 0.47),
                          new THREE.Vector2(0.12, 0.56),
                          new THREE.Vector2(0.13, 0.63),
                      ];
            const geo = new THREE.LatheGeometry(pts, v.kind === 'crystal' ? 8 : 40);
            const mat = new THREE.MeshPhysicalMaterial({
                color: v.a,
                roughness: v.kind === 'crystal' ? 0.06 : 0.12,
                metalness: 0,
                transparent: true,
                opacity: v.kind === 'crystal' ? 0.46 : 0.34,
                clearcoat: 1,
                clearcoatRoughness: 0.08,
                side: THREE.DoubleSide,
                envMapIntensity: 0.6,
            });
            const glass = new THREE.Mesh(geo, mat);
            glass.castShadow = false;
            g.add(glass);
            this.vaseMats.push(mat);

            const waterGeo = new THREE.LatheGeometry(
                [
                    new THREE.Vector2(0.001, 0.02),
                    new THREE.Vector2(0.15, 0.02),
                    new THREE.Vector2(0.178, 0.08),
                    new THREE.Vector2(0.18, 0.26),
                    new THREE.Vector2(0.001, 0.26),
                ],
                24
            );
            const waterMat = new THREE.MeshPhysicalMaterial({
                color: '#cfe3df',
                transparent: true,
                opacity: 0.42,
                roughness: 0.1,
                metalness: 0,
            });
            g.add(new THREE.Mesh(waterGeo, waterMat));
            this.vaseMats.push(waterMat);
        } else if (v.kind === 'ceramic') {
            const pts = [
                new THREE.Vector2(0.001, 0),
                new THREE.Vector2(0.16, 0),
                new THREE.Vector2(0.22, 0.03),
                new THREE.Vector2(0.255, 0.16),
                new THREE.Vector2(0.25, 0.34),
                new THREE.Vector2(0.2, 0.5),
                new THREE.Vector2(0.175, 0.58),
                new THREE.Vector2(0.19, 0.63),
            ];
            const geo = new THREE.LatheGeometry(pts, 36);
            const mat = new THREE.MeshStandardMaterial({ color: v.a, roughness: 0.62, metalness: 0.04 });
            const vase = new THREE.Mesh(geo, mat);
            vase.castShadow = true;
            vase.receiveShadow = true;
            g.add(vase);
            this.vaseMats.push(mat);
        } else {
            const paper = this.tex(TEX.paper);
            paper.wrapS = paper.wrapT = THREE.RepeatWrapping;
            paper.repeat.set(2, 2);
            const mat = new THREE.MeshStandardMaterial({ map: paper, color: '#e6cfae', roughness: 0.94, side: THREE.DoubleSide });
            const geo = new THREE.CylinderGeometry(0.24, 0.35, 0.66, 22, 1, true);
            const wrap = new THREE.Mesh(geo, mat);
            wrap.position.y = 0.33;
            wrap.castShadow = true;
            g.add(wrap);
            const rim = new THREE.Mesh(
                new THREE.TorusGeometry(0.245, 0.016, 8, 26),
                new THREE.MeshStandardMaterial({ color: v.b, roughness: 0.9 })
            );
            rim.rotation.x = Math.PI / 2;
            rim.position.y = 0.66;
            g.add(rim);
            this.vaseMats.push(mat);
        }
        this.vesselGroup.position.y = 0;
    }

    private buildStems(gift: Gift) {
        const places = arrange(gift.stems.length);
        const stemMat = new THREE.MeshStandardMaterial({ color: '#6c8a55', roughness: 0.88 });
        const stemMat2 = new THREE.MeshStandardMaterial({ color: '#5a7a48', roughness: 0.9 });
        gift.stems.forEach((s, i) => {
            const f = flowerById(s.f);
            const p = places[i];
            const top = new THREE.Vector3(p.x, p.y - 0.02, p.z);
            const base = new THREE.Vector3(p.x * 0.08, NECK_Y - 0.16, p.z * 0.08);
            const mid = new THREE.Vector3(p.x * 0.55, NECK_Y + (top.y - NECK_Y) * 0.42, p.z * 0.55);
            const curve = new THREE.CatmullRomCurve3([base, mid, top]);
            const geo = new THREE.TubeGeometry(curve, 22, 0.011 + (i % 3) * 0.001, 5, false);
            const mesh = new THREE.Mesh(geo, i % 2 ? stemMat : stemMat2);
            mesh.castShadow = true;
            const count = geo.index ? geo.index.count : 0;
            geo.setDrawRange(0, count);
            mesh.userData.full = count;
            this.stemGroup.add(mesh);
            this.stems.push({ mesh, count, delay: 0.45 + i * 0.07 });

            // leaves along the stem
            const nLeaves = 1 + (i % 2);
            for (let k = 0; k < nLeaves; k++) {
                const at = 0.3 + k * 0.28 + (i % 3) * 0.04;
                const pos = curve.getPoint(Math.min(0.9, at));
                const leaf = this.makeLeaf(gift.green, i + k);
                leaf.position.copy(pos);
                leaf.rotation.y = (i * 1.7 + k * 2.1) % (Math.PI * 2);
                leaf.rotation.z = 0.5 + ((i + k) % 3) * 0.18;
                leaf.scale.setScalar(0);
                leaf.userData.target = 0.26 + ((i + k) % 3) * 0.05;
                this.leafGroup.add(leaf);
                this.leaves.push({ obj: leaf, delay: 1.25 + i * 0.05 + k * 0.05 });
            }
        });
    }

    private makeLeaf(green: string, seed: number): THREE.Object3D {
        const style = greenById(green).leaves;
        const url = style === 'silver' ? TEX.acacia : style === 'green' ? TEX.berries : TEX.leaf;
        const mat = new THREE.MeshStandardMaterial({
            map: this.tex(url),
            transparent: true,
            alphaTest: 0.35,
            side: THREE.DoubleSide,
            roughness: 0.9,
            metalness: 0,
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        mesh.castShadow = false;
        const holder = new THREE.Group();
        holder.add(mesh);
        // a gentle bend so leaves are not flat cards
        const pos = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            pos.setZ(i, Math.abs(x) * 0.25 + y * y * 0.12);
        }
        pos.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
        mesh.scale.setScalar(1);
        return holder;
    }

    private buildBlooms(gift: Gift) {
        const places = arrange(gift.stems.length);
        gift.stems.forEach((s, i) => {
            const f = flowerById(s.f);
            const c = colourOf(f, s.c);
            const tex = this.softTex(c.art);
            const parts = buildBloom(f.id, tex, i + 3);
            const p = places[i];
            parts.group.position.set(p.x, p.y, p.z);
            // heads lean their own way: a bouquet is never a row of upright discs
            const lean = (i * 2.399) % 1;
            parts.group.rotation.z = ((i % 5) - 2) * 0.11 + (lean - 0.5) * 0.16;
            parts.group.rotation.x = ((i % 3) - 1) * 0.12 + (lean - 0.5) * 0.12;
            parts.group.rotation.y = (i % 4) * 0.22;
            parts.group.scale.setScalar(f.head * p.s * 1.36);
            parts.group.userData.bloomIndex = i;
            parts.group.userData.phase = i * 1.3;
            // closed at the start
            parts.rings.forEach((r) => {
                if (r.mesh.morphTargetInfluences) r.mesh.morphTargetInfluences[0] = 1;
                r.mesh.scale.setScalar(0.62);
            });
            this.bloomGroup.add(parts.group);
            this.blooms.push({ group: parts.group, rings: parts.rings, delay: 1.15 + i * 0.19, phase: i * 1.3 });
        });
    }

    private buildGreenery(gift: Gift) {
        const green = greenById(gift.green);
        const n = Math.round(22 * green.density);
        const geo = new THREE.IcosahedronGeometry(0.016, 0);
        const mat = new THREE.MeshStandardMaterial({ color: green.breath, roughness: 0.95 });
        const inst = new THREE.InstancedMesh(geo, mat, n);
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const scl = new THREE.Vector3();
        const pos = new THREE.Vector3();
        for (let i = 0; i < n; i++) {
            const a = i * 2.39996;
            const r = 0.08 + 0.24 * Math.sqrt((i + 1) / n);
            pos.set(Math.cos(a) * r, 1.3 + 0.42 * Math.sin((i / n) * Math.PI) + (i % 5) * 0.02, Math.sin(a) * r * 0.8);
            const s = 0.7 + ((i * 37) % 10) / 14;
            scl.setScalar(s);
            q.setFromEuler(new THREE.Euler(i, i * 0.7, 0));
            m.compose(pos, q, scl);
            inst.setMatrixAt(i, m);
        }
        inst.instanceMatrix.needsUpdate = true;
        inst.scale.setScalar(0);
        this.bloomGroup.add(inst);
        this.breath = inst;
        this.leaves.push({ obj: inst, delay: 1.5 });
        inst.userData.target = 1;
        inst.userData.isBreath = true;
    }

    private buildRibbon(gift: Gift) {
        const r = ribbonById(gift.ribbon);
        const mat = new THREE.MeshStandardMaterial({ color: r.a, roughness: 0.42, metalness: 0.08 });
        const bandGeo = new THREE.CylinderGeometry(0.252, 0.252, 0.1, 32, 1, true);
        const band = new THREE.Mesh(bandGeo, mat);
        band.position.y = NECK_Y - 0.02;
        this.ribbonGroup.add(band);
        this.ribbonObjs.push({ obj: band, delay: 0, from: 1.2 });

        // bow: two loops and two tails
        const bow = new THREE.Group();
        const loop = new THREE.TorusGeometry(0.055, 0.016, 6, 18);
        const l1 = new THREE.Mesh(loop, mat);
        l1.rotation.set(0, 0.5, 0.6);
        l1.position.set(-0.05, 0.02, 0.24);
        const l2 = new THREE.Mesh(loop, mat);
        l2.rotation.set(0, -0.5, -0.6);
        l2.position.set(0.05, 0.02, 0.24);
        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mat);
        knot.position.set(0, 0.02, 0.25);
        const tailGeo = new THREE.PlaneGeometry(0.05, 0.18);
        const t1 = new THREE.Mesh(tailGeo, mat);
        t1.position.set(-0.04, -0.08, 0.25);
        t1.rotation.set(0.1, 0, 0.22);
        const t2 = new THREE.Mesh(tailGeo, mat);
        t2.position.set(0.045, -0.08, 0.25);
        t2.rotation.set(0.1, 0, -0.2);
        bow.add(l1, l2, knot, t1, t2);
        bow.position.set(0, NECK_Y - 0.02, 0);
        this.ribbonGroup.add(bow);
        this.ribbonObjs.push({ obj: bow, delay: 0.12, from: 0.2 });

        // the words on the ribbon, curved with the band
        const text = (gift.ribbonText || '').trim();
        if (text) {
            const cvs = document.createElement('canvas');
            cvs.width = 512;
            cvs.height = 96;
            const ctx = cvs.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, 512, 96);
                ctx.fillStyle = '#fff8ee';
                ctx.font = '600 52px "Cormorant Garamond", Georgia, serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(text.slice(0, 40), 256, 52);
                const t3 = new THREE.CanvasTexture(cvs);
                t3.colorSpace = THREE.SRGBColorSpace;
                const labelMat = new THREE.MeshStandardMaterial({ map: t3, transparent: true, roughness: 0.5, depthWrite: false });
                const labelGeo = new THREE.CylinderGeometry(0.256, 0.256, 0.1, 24, 1, true, -0.85, 1.7);
                const label = new THREE.Mesh(labelGeo, labelMat);
                label.position.y = NECK_Y - 0.02;
                this.ribbonGroup.add(label);
                this.ribbonObjs.push({ obj: label, delay: 0.2, from: 1.2 });
            }
        }
        this.ribbonGroup.traverse((o) => {
            const m = o as THREE.Mesh;
            if (m.isMesh) m.castShadow = true;
        });
    }

    // ---------- reveal ----------
    start() {
        this.revealing = true;
        this.revealed = false;
        this.cardFired = false;
        this.t = 0;
        this.vesselGroup.position.y = -0.5;
    }

    private finish() {
        this.revealing = false;
        this.revealed = true;
        this.vesselGroup.position.y = 0;
        this.vaseMats.forEach((m) => {
            m.transparent = m.transparent || false;
            (m as THREE.MeshStandardMaterial).opacity = 1;
            (m as THREE.MeshStandardMaterial).needsUpdate = true;
        });
        this.stems.forEach((s) => {
            s.mesh.geometry.setDrawRange(0, s.count);
        });
        this.blooms.forEach((b) => {
            b.rings.forEach((r) => {
                if (r.mesh.morphTargetInfluences) r.mesh.morphTargetInfluences[0] = 0;
                r.mesh.scale.setScalar(1);
            });
        });
        this.leaves.forEach((l) => {
            l.obj.scale.setScalar(l.obj.userData.isBreath ? 1 : l.obj.userData.target ?? 1);
        });
        this.ribbonObjs.forEach((r) => r.obj.scale.setScalar(1));
        this.vesselGroup.visible = true;
    }

    private step(dt: number) {
        if (!this.revealing) return;
        this.t += dt;
        const t = this.t;

        const vaseK = easeOut(t / 0.7);
        this.vesselGroup.position.y = -0.5 * (1 - vaseK);
        this.vaseMats.forEach((m) => {
            if (m.transparent) (m as THREE.MeshPhysicalMaterial).opacity = Math.min(1, vaseK * 1.4) * 0.42;
        });

        this.stems.forEach((s) => {
            const k = easeInOut((t - s.delay) / 0.8);
            s.mesh.geometry.setDrawRange(0, Math.floor(s.count * k));
        });

        this.blooms.forEach((b) => {
            b.rings.forEach((r, i) => {
                const k = easeOut((t - b.delay - i * 0.09) / 0.55);
                if (r.mesh.morphTargetInfluences) r.mesh.morphTargetInfluences[0] = 1 - k;
                r.mesh.scale.setScalar(0.62 + 0.38 * k);
            });
        });

        this.leaves.forEach((l) => {
            const k = easeOut((t - l.delay) / 0.6);
            const target = l.obj.userData.isBreath ? 1 : l.obj.userData.target ?? 1;
            l.obj.scale.setScalar(target * k);
        });

        const ribbonStart = 1.15 + Math.max(0, this.blooms.length - 1) * 0.19 + 0.75;
        this.ribbonObjs.forEach((r) => {
            const k = easeOut((t - ribbonStart - r.delay) / 0.45);
            r.obj.scale.setScalar(r.from + (1 - r.from) * k);
        });

        if (!this.cardFired && t > ribbonStart + 0.5) {
            this.cardFired = true;
            this.revealed = true;
            this.events.onCard?.();
        }
        if (t > ribbonStart + 1.6) this.revealing = false;
    }

    // ---------- loop ----------
    private loop = () => {
        if (this.disposed) return;
        this.raf = requestAnimationFrame(this.loop);
        const dt = Math.min(0.05, this.clock.getDelta());
        this.step(dt);
        const time = this.clock.elapsedTime;

        if (!this.pointer?.down) {
            this.dragYaw += this.velYaw;
            this.velYaw *= 0.94;
            this.dragYaw *= 0.995;
        }
        const swayY = this.revealed ? Math.sin(time * 0.28) * 0.09 : 0;
        this.root.rotation.y = this.dragYaw + swayY;
        this.root.rotation.z = this.revealed ? Math.sin(time * 0.52) * 0.013 : 0;
        this.root.rotation.x = this.dragPitch + (this.revealed ? Math.sin(time * 0.41 + 0.8) * 0.009 : 0);
        this.root.position.y = this.revealed ? Math.sin(time * 0.47) * 0.008 : 0;

        this.blooms.forEach((b) => {
            const k = Math.sin(time * 0.9 + b.phase);
            b.group.rotation.z += 0;
            b.group.rotation.z = ((b.group.userData.baseZ as number) ?? 0) + k * 0.02;
        });

        this.renderer.render(this.scene, this.camera);
    };

    // ---------- interaction ----------
    private bindPointer() {
        const el = this.canvas;
        const pos = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 };
        };
        el.addEventListener('pointerdown', (e) => {
            const p = pos(e);
            this.pointer = { x: e.clientX, y: e.clientY, down: true, moved: 0, id: e.pointerId };
            el.setPointerCapture(e.pointerId);
            this.last = p;
        });
        el.addEventListener('pointermove', (e) => {
            if (!this.pointer?.down) return;
            const dx = e.clientX - this.pointer.x;
            const dy = e.clientY - this.pointer.y;
            this.pointer.moved += Math.abs(dx) + Math.abs(dy);
            this.pointer.x = e.clientX;
            this.pointer.y = e.clientY;
            this.dragYaw += dx * 0.008;
            this.dragYaw = Math.max(-1.35, Math.min(1.35, this.dragYaw));
            this.dragPitch = Math.max(-0.16, Math.min(0.2, this.dragPitch + dy * 0.0022));
            this.velYaw = dx * 0.0009;
        });
        const end = (e: PointerEvent) => {
            if (!this.pointer) return;
            const moved = this.pointer.moved;
            this.pointer.down = false;
            if (moved < 7) this.pick(e);
            this.pointer = null;
        };
        el.addEventListener('pointerup', end);
        el.addEventListener('pointercancel', () => {
            if (this.pointer) this.pointer.down = false;
        });
    }
    private last: { x: number; y: number } | null = null;

    private pick(e: PointerEvent) {
        const r = this.canvas.getBoundingClientRect();
        const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        this.raycaster.setFromCamera(ndc, this.camera);
        const hits = this.raycaster.intersectObjects(this.bloomGroup.children, true);
        for (const h of hits) {
            let o: THREE.Object3D | null = h.object;
            while (o && o.userData.bloomIndex === undefined) o = o.parent;
            if (o && typeof o.userData.bloomIndex === 'number') {
                this.events.onPick?.(o.userData.bloomIndex as number);
                return;
            }
        }
        this.events.onPick?.(null);
    }

    resize(width: number, height: number) {
        if (width === 0 || height === 0) return;
        this.width = width;
        this.height = height;
        this.renderer.setSize(width, height, false);
        const aspect = width / height;
        this.camera.aspect = aspect;
        const base = 3.45;
        const fit = aspect < 0.95 ? base * (0.95 / aspect) ** 0.3 : base;
        this.camera.position.set(0, 1.22, fit);
        this.camera.lookAt(0, 1.06, 0);
        this.camera.updateProjectionMatrix();
    }

    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.raf);
        this.clear();
        this.renderer.dispose();
    }
}
