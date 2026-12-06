// Generates public/og.png (1200x630) - the social-share card for aisecurity.zone.
// Run: node scripts/make-og.mjs   (uses sharp, already a dependency)
import sharp from 'sharp';

const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b0c0f"/>
      <stop offset="1" stop-color="#15110a"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="0" y="0" width="1200" height="10" fill="#e4a23f"/>
  <text x="80" y="132" font-family="'Courier New', monospace" font-size="25" letter-spacing="6" fill="#b9781a">OFFENSIVE SECURITY &#183; FOR THE AGENTIC AGE</text>
  <text x="76" y="258" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="106" fill="#f2e6cf">The AI Security</text>
  <text x="76" y="372" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="106" fill="#e4a23f">Playbook</text>
  <text x="80" y="452" font-family="Georgia, serif" font-size="34" fill="#cac4b6">A practitioner&#39;s field manual for securing AI systems.</text>
  <text x="80" y="500" font-family="'Courier New', monospace" font-size="22" letter-spacing="1" fill="#8a8578" xml:space="preserve">I Model   II Context   III Agent loop   IV Protocols</text>
  <text x="80" y="532" font-family="'Courier New', monospace" font-size="22" letter-spacing="1" fill="#8a8578" xml:space="preserve">V Infrastructure   VI Assessment   VII Program   VIII Governance</text>
  <rect x="80" y="556" width="1040" height="1.5" fill="#2c2a25"/>
  <text x="80" y="596" font-family="'Courier New', monospace" font-size="30" fill="#e4a23f">aisecurity.zone</text>
  <text x="1120" y="596" text-anchor="end" font-family="Georgia, serif" font-size="28" fill="#9a9488">Iaroslav Mezin</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og.png');
const meta = await sharp('public/og.png').metadata();
console.log(`wrote public/og.png  ${meta.width}x${meta.height}  ${meta.size ?? '?'} bytes`);
