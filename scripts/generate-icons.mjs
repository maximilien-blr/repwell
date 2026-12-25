import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public", { recursive: true });
const svg = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#387cff"/><stop offset="1" stop-color="#113ac8"/></linearGradient></defs><rect width="512" height="512" fill="url(#a)"/><path d="M96 191l67 152 93-178 86 178 74-152" stroke="white" fill="none" stroke-width="49" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="331" r="29" fill="#74ffcb"/></svg>',
);
for (const n of [180, 192, 512])
  await sharp(svg)
    .resize(n)
    .png()
    .toFile(
      "public/" + (n === 180 ? "apple-touch-icon" : "icon-" + n) + ".png",
    );
