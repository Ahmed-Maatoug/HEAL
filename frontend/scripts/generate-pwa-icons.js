/**
 * PWA Icon Generator
 * Generates required PWA icons from the HEAL logo SVG
 * Output: icon-192.png, icon-512.png, apple-touch-icon.png
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SOURCE_SVG = path.join(__dirname, '../public/heal_logo.svg');
const OUTPUT_DIR = path.join(__dirname, '../public');

// Icon specifications based on PWA requirements
const ICONS = [
  {
    name: 'icon-192.png',
    size: 192,
    padding: 40, // Safe area for maskable icons
    background: '#0d3d2d', // Dark teal background from manifest
    description: 'PWA manifest icon - maskable'
  },
  {
    name: 'icon-512.png',
    size: 512,
    padding: 100, // Safe area for maskable icons
    background: '#0d3d2d',
    description: 'PWA manifest icon - maskable'
  },
  {
    name: 'apple-touch-icon.png',
    size: 180,
    padding: 20,
    background: '#0d3d2d',
    removeAlpha: true, // Apple requires no transparency
    description: 'iOS home screen icon'
  }
];

/**
 * Generate a single icon with specified parameters
 */
async function generateIcon(config) {
  const { name, size, padding, background, removeAlpha, description } = config;
  const outputPath = path.join(OUTPUT_DIR, name);

  try {
    console.log(`Generating ${name} (${size}x${size}) - ${description}...`);

    // Calculate the logo size after padding
    const logoSize = size - (padding * 2);

    // Create base image with background color
    const baseImage = await sharp({
      create: {
        width: size,
        height: size,
        channels: removeAlpha ? 3 : 4,
        background: background
      }
    }).png();

    // Read and resize the SVG logo
    const logo = await sharp(SOURCE_SVG)
      .resize(logoSize, logoSize, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png()
      .toBuffer();

    // Composite the logo onto the background
    let image = await baseImage
      .composite([{
        input: logo,
        top: padding,
        left: padding
      }])
      .png();

    // Remove alpha channel for Apple touch icon
    if (removeAlpha) {
      image = image.flatten({ background: background });
    }

    // Save the icon
    await image.toFile(outputPath);

    // Get file stats
    const stats = fs.statSync(outputPath);
    const sizeKB = (stats.size / 1024).toFixed(2);

    console.log(`✓ ${name} created successfully (${sizeKB} KB)`);
    return true;
  } catch (error) {
    console.error(`✗ Failed to generate ${name}:`, error.message);
    return false;
  }
}

/**
 * Main execution
 */
async function generateAllIcons() {
  console.log('=== PWA Icon Generator ===\n');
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
  }

  // Generate all icons
  const results = await Promise.all(
    ICONS.map(config => generateIcon(config))
  );

  // Summary
  const successCount = results.filter(r => r).length;
  const totalCount = results.length;

  console.log(`\n=== Summary ===`);
  console.log(`Generated ${successCount}/${totalCount} icons successfully`);

  if (successCount === totalCount) {
    console.log('\n✓ All PWA icons generated! Ready for installation.');
    process.exit(0);
  } else {
    console.error('\n✗ Some icons failed to generate. Check errors above.');
    process.exit(1);
  }
}

// Run the generator
generateAllIcons().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
