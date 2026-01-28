const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const socialMediaDir = path.join(__dirname, '../social-media');

async function convertSVGtoPNG(inputFile, outputFile, width, height) {
  try {
    const svgContent = fs.readFileSync(inputFile, 'utf8');
    
    await sharp(Buffer.from(svgContent))
      .resize(width, height)
      .png()
      .toFile(outputFile);
    
    console.log(`✅ Created: ${path.basename(outputFile)} (${width}x${height})`);
  } catch (err) {
    console.error(`❌ Error converting ${inputFile}:`, err.message);
  }
}

async function main() {
  console.log('\n🎨 Converting SVG files to PNG...\n');

  // Twitter Banner
  await convertSVGtoPNG(
    path.join(socialMediaDir, 'twitter-banner.svg'),
    path.join(socialMediaDir, 'twitter-banner.png'),
    1500, 500
  );

  // Profile Picture
  await convertSVGtoPNG(
    path.join(socialMediaDir, 'profile-picture.svg'),
    path.join(socialMediaDir, 'profile-picture.png'),
    400, 400
  );

  // Grid Showcase (Instagram)
  await convertSVGtoPNG(
    path.join(socialMediaDir, 'grid-showcase.svg'),
    path.join(socialMediaDir, 'grid-showcase.png'),
    1200, 1200
  );

  // Animated Teaser (static PNG version)
  await convertSVGtoPNG(
    path.join(socialMediaDir, 'animated-teaser.svg'),
    path.join(socialMediaDir, 'teaser-square.png'),
    1080, 1080
  );

  // Story Vertical (Instagram/TikTok Stories)
  await convertSVGtoPNG(
    path.join(socialMediaDir, 'story-vertical.svg'),
    path.join(socialMediaDir, 'story-vertical.png'),
    1080, 1920
  );

  // Promo Square (Instagram Feed)
  await convertSVGtoPNG(
    path.join(socialMediaDir, 'promo-square.svg'),
    path.join(socialMediaDir, 'promo-square.png'),
    1080, 1080
  );

  console.log('\n✨ All conversions complete!\n');
}

main();
