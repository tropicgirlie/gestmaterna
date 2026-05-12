#!/usr/bin/env node
// Simple icon generation script using sharp (if available) or canvas fallback.
// Run: node scripts/generate-icons.js
// Requires: npm install -D sharp

const fs = require("fs");
const path = require("path");

const iconsDir = path.join(__dirname, "..", "public", "icons");

// Generate a simple PNG from the SVG using sharp if available
async function generateIcons() {
  try {
    const sharp = require("sharp");
    const svgPath = path.join(iconsDir, "icon.svg");
    const svgBuffer = fs.readFileSync(svgPath);

    const sizes = [
      { name: "icon-192.png", size: 192 },
      { name: "icon-512.png", size: 512 },
      { name: "icon-maskable-512.png", size: 512 },
      { name: "apple-touch-icon.png", size: 180 },
    ];

    for (const { name, size } of sizes) {
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(path.join(iconsDir, name));
      console.log(`✓ Generated ${name}`);
    }

    console.log("\nAll icons generated. Copy public/icons/icon-192.png to public/favicon.ico for the favicon.");
  } catch (err) {
    if (err.code === "MODULE_NOT_FOUND") {
      console.error("sharp not installed. Run: npm install -D sharp");
      console.error("Alternatively, use a tool like Inkscape, Figma, or https://realfavicongenerator.net");
      console.error("with public/icons/icon.svg as the source.");
    } else {
      throw err;
    }
  }
}

generateIcons();
