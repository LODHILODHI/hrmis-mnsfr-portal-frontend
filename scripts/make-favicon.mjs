import sharp from "sharp";

async function make(size, out) {
  const radius = size / 2;
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${radius}" cy="${radius}" r="${radius}" fill="white"/></svg>`
  );

  const { data, info } = await sharp("mnfsr-logo.jpg")
    .resize(size, size, { fit: "cover", position: "centre" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Make near-white background transparent
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r > 235 && g > 235 && b > 235) {
      data[i + 3] = 0;
    }
  }

  const cleaned = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  await sharp(cleaned)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toFile(out);

  console.log("wrote", out);
}

const sizes = [16, 32, 48, 64, 180, 192];
for (const s of sizes) {
  await make(s, `public/favicon-${s}.png`);
}
await make(32, "public/favicon.png");
console.log("all done");
