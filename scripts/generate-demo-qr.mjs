// Generates the demo QR codes for the presentation: docs/qr/*.png and docs/qr/Origen360_QR_Demostracion.pdf.
// Uses the site's own encoder (public/assets/scripts/qr.js) and writes PNG/PDF by hand: no dependencies.
// Each QR encodes exactly the batch identifier, which is what the scanner accepts. Run: node scripts/generate-demo-qr.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
export const DEMO_QR = [
    { code: 'O360-DEMO-001', title: 'Palta Hass', appName: 'Palta Hass', file: 'QR-Palta-Hass.png' },
    { code: 'O360-DEMO-002', title: 'Café arábica', appName: 'Café en grano', file: 'QR-Cafe-Arabica.png' }
];

export function qrMatrix(text) {
    const window = {};
    const document = { getElementById: () => null, querySelector: () => null };
    vm.runInNewContext(readFileSync(new URL('public/assets/scripts/qr.js', root), 'utf8'), { window, document });
    const matrix = window.Origen360QR.matriz(text);
    if (!matrix) throw new Error('No se pudo codificar ' + text);
    return matrix;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xFFFFFFFF; for (const b of buf) c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function chunk(type, data) {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, 'ascii');
    data.copy(out, 8);
    out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
}

// 8-bit grayscale PNG, filter 0 on every row. scale = pixels per module, quiet zone of 4 modules.
export function qrPng(matrix, scale = 20, margin = 4) {
    const n = matrix.length, size = (n + margin * 2) * scale;
    const raw = Buffer.alloc((size + 1) * size, 255);
    for (let y = 0; y < size; y++) {
        raw[y * (size + 1)] = 0;
        const my = Math.floor(y / scale) - margin;
        for (let x = 0; x < size; x++) {
            const mx = Math.floor(x / scale) - margin;
            if (my >= 0 && my < n && mx >= 0 && mx < n && matrix[my][mx]) raw[y * (size + 1) + 1 + x] = 0;
        }
    }
    const header = Buffer.alloc(13);
    header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4);
    header[8] = 8; header[9] = 0; header[10] = 0; header[11] = 0; header[12] = 0;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// A4 printable sheet: both codes drawn as vector squares, with product name and batch code (Helvetica, WinAnsi).
export function qrPdf(items) {
    const latin1 = s => Buffer.from(s.replace(/[()\\]/g, m => '\\' + m), 'latin1').toString('latin1');
    const text = (x, y, size, font, s) => `BT /${font} ${size} Tf ${x} ${y} Td (${latin1(s)}) Tj ET\n`;
    let content = '0.08 0.13 0.10 rg\n';
    content += text(56, 790, 20, 'F2', 'Origen360 Perú · Códigos QR de demostración');
    content += text(56, 770, 10, 'F1', 'Cada código contiene solo el identificador del lote. Datos ficticios, sin verificación oficial.');
    items.forEach((item, i) => {
        const matrix = qrMatrix(item.code), n = matrix.length, side = 230, cell = side / n;
        const top = 720 - i * 340, x0 = 56, y0 = top - side;
        content += `1 1 1 rg ${x0 - 4 * cell} ${y0 - 4 * cell} ${side + 8 * cell} ${side + 8 * cell} re f\n0.08 0.13 0.10 rg\n`;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (matrix[y][x]) content += `${(x0 + x * cell).toFixed(3)} ${(y0 + (n - 1 - y) * cell).toFixed(3)} ${cell.toFixed(3)} ${cell.toFixed(3)} re f\n`;
        }
        const tx = x0 + side + 40;
        content += text(tx, top - 40, 22, 'F2', item.title);
        content += text(tx, top - 70, 16, 'F1', 'Lote: ' + item.code);
        content += text(tx, top - 100, 10, 'F1', 'Contenido codificado: ' + item.code);
        content += text(tx, top - 116, 10, 'F1', 'Producto en la demostración: ' + item.appName);
        content += text(tx, top - 146, 10, 'F1', 'Escanéalo con «Escanear QR» en la landing page.');
    });
    content += text(56, 48, 9, 'F1', 'Origen360 Perú · UPC · Demostración académica. Generado con scripts/generate-demo-qr.mjs.');
    const body = Buffer.from(content, 'latin1');
    const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        null
    ];
    const parts = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')];
    const offsets = [];
    let length = parts[0].length;
    objects.forEach((obj, i) => {
        const chunkBuf = obj === null
            ? Buffer.concat([Buffer.from(`${i + 1} 0 obj\n<< /Length ${body.length} >>\nstream\n`, 'latin1'), body, Buffer.from('endstream\nendobj\n', 'latin1')])
            : Buffer.from(`${i + 1} 0 obj\n${obj}\nendobj\n`, 'latin1');
        offsets.push(length);
        parts.push(chunkBuf);
        length += chunkBuf.length;
    });
    const xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') +
        `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`;
    parts.push(Buffer.from(xref, 'latin1'));
    return Buffer.concat(parts);
}

if (import.meta.url === new URL(process.argv[1], 'file://').href || process.argv[1]?.endsWith('generate-demo-qr.mjs')) {
    const out = new URL('docs/qr/', root);
    mkdirSync(out, { recursive: true });
    for (const item of DEMO_QR) writeFileSync(new URL(item.file, out), qrPng(qrMatrix(item.code)));
    writeFileSync(new URL('Origen360_QR_Demostracion.pdf', out), qrPdf(DEMO_QR));
    console.log('QR generados en docs/qr/: ' + DEMO_QR.map(i => i.file).join(', ') + ', Origen360_QR_Demostracion.pdf');
}
