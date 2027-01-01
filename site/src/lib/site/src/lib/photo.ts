// A photo small enough to travel inside the link.

export async function shrinkPhoto(file: File, max = 460, quality = 0.62): Promise<string> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(bitmap, 0, 0, w, h);
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) return webp;
    return canvas.toDataURL('image/jpeg', quality);
}

export function photoBytes(dataUri: string): number {
    const i = dataUri.indexOf(',');
    return i < 0 ? 0 : Math.round(((dataUri.length - i - 1) * 3) / 4);
}
