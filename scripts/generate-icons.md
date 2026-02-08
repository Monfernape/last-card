# Generate PWA Icons

The SVG icon is at `/public/icons/icon.svg`. To generate PNG icons:

## Option 1: Online Tool
1. Go to https://realfavicongenerator.net/
2. Upload the SVG icon
3. Download the generated icons
4. Place `icon-192.png` and `icon-512.png` in `/public/icons/`

## Option 2: Using ImageMagick (CLI)
```bash
# Install ImageMagick if not installed
# macOS: brew install imagemagick
# Ubuntu: sudo apt install imagemagick

# Generate PNGs from SVG
convert -background none -resize 192x192 public/icons/icon.svg public/icons/icon-192.png
convert -background none -resize 512x512 public/icons/icon.svg public/icons/icon-512.png
```

## Option 3: Using Sharp (Node.js)
```bash
npm install sharp --save-dev
```

Create `scripts/generate-icons.js`:
```javascript
const sharp = require('sharp');

async function generateIcons() {
  const svgBuffer = await sharp('public/icons/icon.svg')
    .resize(512, 512)
    .png()
    .toFile('public/icons/icon-512.png');

  await sharp('public/icons/icon.svg')
    .resize(192, 192)
    .png()
    .toFile('public/icons/icon-192.png');

  console.log('Icons generated!');
}

generateIcons();
```

Then run: `node scripts/generate-icons.js`

## Required Icons
- `icon-192.png` - 192x192px (Android/Chrome)
- `icon-512.png` - 512x512px (Splash screens)
- `icon.svg` - Vector (modern browsers)
