/**
 * iOS Splash Screen Generator
 * Generates splash screens for various iOS devices
 * Output: /public/splash/*.webp
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SOURCE_SVG = path.join(__dirname, '../public/heal_logo.svg');
const OUTPUT_DIR = path.join(__dirname, '../public/splash');

// iOS device specifications with common screen sizes
const SPLASH_SCREENS = [
  {
    name: 'iphone-se',
    width: 750,
    height: 1334,
    description: 'iPhone SE, 6, 7, 8'
  },
  {
    name: 'iphone-xr',
    width: 828,
    height: 1792,
    description: 'iPhone XR, 11'
  },
  {
    name: 'iphone-12',
    width: 1170,
    height: 2532,
    description: 'iPhone 12, 13, 14'
  },
  {
    name: 'iphone-12-pro-max',
    width: 1284,
    height: 2778,
    description: 'iPhone 12/13/14 Pro Max'
  },
  {
    name: 'ipad-10.2',
    width: 1620,
    height: 2160,
    description: 'iPad 10.2"'
  },
  {
    name: 'ipad-pro-11',
    width: 1668,
    height: 2388,
    description: 'iPad Pro 11"'
  },
  {
    name: 'ipad-pro-12.9',
    width: 2048,
    height: 2732,
    description: 'iPad Pro 12.9"'
  }
];

// Theme colors from manifest
const GRADIENT_START = '#0d3d2d'; // Dark teal
const GRADIENT_END = '#2dd4a8';   // Light teal

/**
 * Generate a single splash screen with gradient background and centered logo
 */
async function generateSplashScreen(config) {
  const { name, width, height, description } = config;
  const outputPath = path.join(OUTPUT_DIR, `${name}.webp`);

  try {
    console.log(`Generating ${name}.webp (${width}x${height}) - ${description}...`);

    // Calculate logo size (30% of shorter dimension)
    const logoSize = Math.floor(Math.min(width, height) * 0.3);

    // Create SVG with gradient background
    const gradientSvg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:${GRADIENT_START};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${GRADIENT_END};stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#grad)"/>
      </svg>
    `;

    // Create base image with gradient background
    const baseImage = await sharp(Buffer.from(gradientSvg))
      .png()
      .toBuffer();

    // Read and resize the logo
    const logo = await sharp(SOURCE_SVG)
      .resize(logoSize, logoSize, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png()
      .toBuffer();

    // Calculate center position
    const leftPos = Math.floor((width - logoSize) / 2);
    const topPos = Math.floor((height - logoSize) / 2);

    // Composite logo onto gradient background
    const finalImage = await sharp(baseImage)
      .composite([{
        input: logo,
        top: topPos,
        left: leftPos
      }])
      .webp({ quality: 85 }) // WebP for 50% size reduction
      .toFile(outputPath);

    const sizeKB = (finalImage.size / 1024).toFixed(2);
    console.log(`✓ ${name}.webp created successfully (${sizeKB} KB)`);
    return true;
  } catch (error) {
    console.error(`✗ Failed to generate ${name}.webp:`, error.message);
    return false;
  }
}

/**
 * Main execution
 */
async function generateAllSplashScreens() {
  console.log('=== iOS Splash Screen Generator ===\n');
  console.log(`Source: ${SOURCE_SVG}`);
  console.log(`Output: ${OUTPUT_DIR}\n`);

  // Check if source file exists
  if (!fs.existsSync(SOURCE_SVG)) {
    console.error(`✗ Error: Source SVG not found at ${SOURCE_SVG}`);
    process.exit(1);
  }

  // Create output directory if it doesn't exist
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`Created output directory: ${OUTPUT_DIR}\n`);
  }

  // Generate all splash screens
  const results = await Promise.all(
    SPLASH_SCREENS.map(config => generateSplashScreen(config))
  );

  // Summary
  const successCount = results.filter(r => r).length;
  const totalCount = results.length;

  console.log(`\n=== Summary ===`);
  console.log(`Generated ${successCount}/${totalCount} splash screens successfully`);

  // Calculate total size
  if (successCount > 0) {
    const files = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith('.webp'));
    let totalSize = 0;
    files.forEach(file => {
      const stats = fs.statSync(path.join(OUTPUT_DIR, file));
      totalSize += stats.size;
    });
    console.log(`Total size: ${(totalSize / 1024).toFixed(2)} KB`);
  }

  if (successCount === totalCount) {
    console.log('\n✓ All iOS splash screens generated! Ready for deployment.');
    process.exit(0);
  } else {
    console.error('\n✗ Some splash screens failed to generate. Check errors above.');
    process.exit(1);
  }
}

// Run the generator
generateAllSplashScreens().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
