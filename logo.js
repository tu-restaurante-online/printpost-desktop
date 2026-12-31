'use strict';

// Logo del negocio para la impresora térmica (`logo_url`, RestaurantesWeb ISSUE-225).
// Nunca lanza: si el logo no se puede descargar o leer, el recibo sale sin él.

const { PNG } = require('pngjs');

// En puntos (8 por mm): entra en papel de 58 mm (384 puntos)
const MAX_WIDTH = 300;
const MAX_HEIGHT = 200;
const TIMEOUT_MS = 3000;
const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 2000;
const RETRY_MS = 60 * 1000;
const MAX_CACHED = 20;

// url → { raster, retryAt }. La URL cambia cuando cambia el logo, así que un logo leído no se vuelve a pedir.
const cache = new Map();

async function download(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`respuesta ${response.status}`);
    if (Number(response.headers.get('content-length')) > MAX_BYTES) throw new Error('archivo demasiado grande');
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length > MAX_BYTES) throw new Error('archivo demasiado grande');
    return buffer;
}

function readPng(buffer) {
    if (buffer.length < 24 || buffer.readUInt32BE(0) !== 0x89504e47) throw new Error('no es un PNG');
    // Medidas antes de descomprimir: un archivo chico puede ocupar mucha memoria
    if (buffer.readUInt32BE(16) > MAX_SIDE || buffer.readUInt32BE(20) > MAX_SIDE) throw new Error('imagen demasiado grande');
    return PNG.sync.read(buffer);
}

// Grises (0 negro, 255 blanco) al tamaño de impresión: promedio de cada zona, lo transparente es blanco
function toGray(png) {
    const scale = Math.min(1, MAX_WIDTH / png.width, MAX_HEIGHT / png.height);
    const width = Math.max(1, Math.round(png.width * scale));
    const height = Math.max(1, Math.round(png.height * scale));
    const gray = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
        const y0 = Math.floor((y * png.height) / height);
        const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * png.height) / height));
        for (let x = 0; x < width; x++) {
            const x0 = Math.floor((x * png.width) / width);
            const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * png.width) / width));
            let sum = 0;
            for (let sy = y0; sy < y1; sy++) {
                for (let sx = x0; sx < x1; sx++) {
                    const i = (sy * png.width + sx) * 4;
                    const alpha = png.data[i + 3] / 255;
                    const luminance = 0.299 * png.data[i] + 0.587 * png.data[i + 1] + 0.114 * png.data[i + 2];
                    sum += luminance * alpha + 255 * (1 - alpha);
                }
            }
            gray[y * width + x] = sum / ((y1 - y0) * (x1 - x0));
        }
    }
    return { width, height, gray };
}

// Sin las filas blancas de arriba y abajo: muchos logos son cuadrados con margen y gastan papel
function trimRows({ width, height, gray }) {
    const blank = y => gray.subarray(y * width, (y + 1) * width).every(value => value > 250);
    let top = 0;
    let bottom = height;
    while (top < bottom && blank(top)) top++;
    while (bottom > top && blank(bottom - 1)) bottom--;
    if (top === bottom) throw new Error('imagen en blanco');
    return { width, height: bottom - top, gray: gray.slice(top * width, bottom * width) };
}

// Comando GS v 0. Tramado Floyd–Steinberg: la impresora solo tiene negro o nada
function toRaster({ width, height, gray }) {
    const rowBytes = Math.ceil(width / 8);
    const bits = Buffer.alloc(rowBytes * height);
    const spread = (x, y, amount) => {
        if (x >= 0 && x < width && y < height) gray[y * width + x] += amount;
    };
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const value = gray[y * width + x];
            const black = value < 128;
            if (black) bits[y * rowBytes + (x >> 3)] |= 0x80 >> (x & 7);
            const error = value - (black ? 0 : 255);
            spread(x + 1, y, (error * 7) / 16);
            spread(x - 1, y + 1, (error * 3) / 16);
            spread(x, y + 1, (error * 5) / 16);
            spread(x + 1, y + 1, error / 16);
        }
    }
    const header = Buffer.from([0x1d, 0x76, 0x30, 0, rowBytes & 0xff, rowBytes >> 8, height & 0xff, height >> 8]);
    return Buffer.concat([header, bits]);
}

/** Bytes ESC/POS del logo, o null si no hay logo o no se puede usar. */
async function loadLogo(url) {
    if (!url || !/^https?:\/\//i.test(`${url}`)) return null;
    const cached = cache.get(url);
    if (cached && (cached.raster || Date.now() < cached.retryAt)) return cached.raster;

    let raster = null;
    try {
        raster = toRaster(trimRows(toGray(readPng(await download(url)))));
    } catch (error) {
        console.warn(`Logo no disponible, se imprime sin él: ${error.message}`);
    }
    if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value);
    // Sin logo, no repetir la espera en cada impresión
    cache.set(url, { raster, retryAt: Date.now() + RETRY_MS });
    return raster;
}

module.exports = { loadLogo };
