// Copies brand icons from the "simple-icons" package into public/icons/.
// Run once:   npm install -D simple-icons   then   npm run icons
// Commit public/icons/ afterwards, so the deploy doesn't need to run this.
// Icons that don't exist in the package are skipped; the site shows their label as text instead.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

// file name on your site -> icon name in simple-icons (https://simpleicons.org)
const ICONS = {
  spotify: 'spotify',
  soundcloud: 'soundcloud',
  bandcamp: 'bandcamp',
  youtube: 'youtube',
  newgrounds: 'newgrounds',
  kofi: 'kofi',
  instagram: 'instagram',
  tiktok: 'tiktok',
  github: 'github',
  linkedin: 'linkedin',
};

mkdirSync('public/icons', { recursive: true });
for (const [name, slug] of Object.entries(ICONS)) {
  const src = `node_modules/simple-icons/icons/${slug}.svg`;
  if (!existsSync(src)) {
    console.log(`skipped ${name}: not in simple-icons (the site shows its text label instead; add public/icons/${name}.svg yourself if you want an icon)`);
    continue;
  }
  copyFileSync(src, `public/icons/${name}.svg`);
  console.log(`copied  ${name}`);
}