import fieldAsset from '@/assets/bihar_rice_fields.webp.asset.json';
import { IS_GITHUB_PAGES, LOVABLE_ORIGIN } from './pages-config';
// GitHub Pages has no Lovable asset proxy; use the same published image.
export const fieldImageUrl = IS_GITHUB_PAGES ? new URL(fieldAsset.url, LOVABLE_ORIGIN).href : fieldAsset.url;
