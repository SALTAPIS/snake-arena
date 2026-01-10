import sharp from 'sharp'
import { readFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, '../public')

const sizes = [192, 512]

async function generateIcons() {
  console.log('Generating PNG icons...')

  for (const size of sizes) {
    // Regular icon
    await sharp(join(publicDir, 'icon.svg'))
      .resize(size, size)
      .png()
      .toFile(join(publicDir, `icon-${size}.png`))
    console.log(`✓ icon-${size}.png`)

    // Maskable icon
    await sharp(join(publicDir, 'icon-maskable.svg'))
      .resize(size, size)
      .png()
      .toFile(join(publicDir, `icon-maskable-${size}.png`))
    console.log(`✓ icon-maskable-${size}.png`)
  }

  // Apple touch icon (180x180) - use icon without border radius
  await sharp(join(publicDir, 'icon-apple.svg'))
    .resize(180, 180)
    .png()
    .toFile(join(publicDir, 'apple-touch-icon.png'))
  console.log('✓ apple-touch-icon.png')

  // Favicon 32x32
  await sharp(join(publicDir, 'icon.svg'))
    .resize(32, 32)
    .png()
    .toFile(join(publicDir, 'favicon-32x32.png'))
  console.log('✓ favicon-32x32.png')

  // Favicon 16x16
  await sharp(join(publicDir, 'icon.svg'))
    .resize(16, 16)
    .png()
    .toFile(join(publicDir, 'favicon-16x16.png'))
  console.log('✓ favicon-16x16.png')

  console.log('\nAll icons generated successfully!')
}

generateIcons().catch(console.error)
