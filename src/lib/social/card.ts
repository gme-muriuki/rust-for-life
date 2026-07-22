import sharp from 'sharp';
import { SITE } from '../site.ts';

export const SOCIAL_CARD_WIDTH = 1200;
export const SOCIAL_CARD_HEIGHT = 630;
const DEFAULT_CANONICAL_URL = 'https://portfolio.local/';

interface SocialCardMetadata {
	title: string;
	description: string;
	canonicalUrl: string;
}

export function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

export function getSocialCardMetadata(
	metadata: Partial<SocialCardMetadata> = {},
): SocialCardMetadata {
	return {
		title: metadata.title?.trim() || SITE.title,
		description: metadata.description?.trim() || SITE.description,
		canonicalUrl: metadata.canonicalUrl?.trim() || DEFAULT_CANONICAL_URL,
	};
}

export function socialCardPath(pathname: string): string {
	const cleanPath = pathname.split(/[?#]/, 1)[0];
	const normalized = cleanPath.replace(/^\/+|\/+$/g, '');
	if (normalized.split('/').at(-1)?.includes('.')) return '/social/default.png';
	return `/og/${normalized || 'home'}.png`;
}

export function wrapSocialTitle(title: string, maxCharacters = 28, maxLines = 3): string[] {
	const words = title.trim().split(/\s+/).filter(Boolean);
	const lines: string[] = [];

	for (const word of words) {
		const current = lines.at(-1);
		if (!current) {
			lines.push(word);
			continue;
		}

		const candidate = `${current} ${word}`;
		if (candidate.length <= maxCharacters || lines.length === maxLines) {
			lines[lines.length - 1] = candidate;
		} else if (lines.length < maxLines) {
			lines.push(word);
		}
	}

	return lines.slice(0, maxLines);
}

function wrapDescription(description: string, maxCharacters = 62): string[] {
	const words = description.trim().split(/\s+/).filter(Boolean);
	const lines: string[] = [];
	for (const word of words) {
		const current = lines.at(-1);
		const candidate = current ? `${current} ${word}` : word;
		if (!current) lines.push(word);
		else if (candidate.length <= maxCharacters) lines[lines.length - 1] = candidate;
		else if (lines.length < 2) lines.push(word);
		else break;
	}
	return lines.slice(0, 2);
}

export function createSocialCardSvg(input: Partial<SocialCardMetadata>): string {
	const metadata = getSocialCardMetadata(input);
	const titleLines = wrapSocialTitle(metadata.title);
	const descriptionLines = wrapDescription(metadata.description);
	const titleStart = 235 - (titleLines.length - 1) * 37;
	const host = (() => {
		try {
			return new URL(metadata.canonicalUrl).host;
		} catch {
			return 'portfolio.local';
		}
	})();

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${SOCIAL_CARD_WIDTH}" height="${SOCIAL_CARD_HEIGHT}" viewBox="0 0 ${SOCIAL_CARD_WIDTH} ${SOCIAL_CARD_HEIGHT}">
  <rect width="1200" height="630" fill="#f4eee1"/>
  <path d="M0 36H1200M0 72H1200M0 108H1200M0 144H1200M0 180H1200M0 216H1200M0 252H1200M0 288H1200M0 324H1200M0 360H1200M0 396H1200M0 432H1200M0 468H1200M0 504H1200M0 540H1200M0 576H1200M0 612H1200" stroke="#292521" stroke-opacity="0.035"/>
  <circle cx="1046" cy="108" r="238" fill="none" stroke="#315f9b" stroke-opacity="0.18" stroke-width="2"/>
  <circle cx="1046" cy="108" r="166" fill="none" stroke="#a64b2a" stroke-opacity="0.28" stroke-width="2"/>
  <g transform="translate(78 66) scale(1.45)" fill="none" stroke="#292521" stroke-linecap="round" stroke-linejoin="round">
    <path d="M37.8 35.4A18 18 0 1 1 39 13.9" stroke-width="2.25" stroke-dasharray="96 16"/>
    <path d="M20 14.5v20M20 21h7.2a6.5 6.5 0 0 1 0 13H20" stroke-width="2.6"/>
    <circle cx="39" cy="13.9" r="3.2" fill="#a64b2a" stroke="none"/>
  </g>
  <text x="168" y="104" fill="#74321e" font-family="monospace" font-size="18" font-weight="700" letter-spacing="2.2">JAMES MURIUKI / RUST SYSTEMS</text>
  <text x="78" fill="#292521" font-family="Arial, sans-serif" font-size="66" font-weight="700" letter-spacing="-2.5">
    ${titleLines.map((line, index) => `<tspan x="78" y="${titleStart + index * 76}">${escapeXml(line)}</tspan>`).join('\n    ')}
  </text>
  <text x="82" fill="#46403a" font-family="Arial, sans-serif" font-size="25">
    ${descriptionLines.map((line, index) => `<tspan x="82" y="${455 + index * 35}">${escapeXml(line)}</tspan>`).join('\n    ')}
  </text>
  <line x1="78" y1="552" x2="1122" y2="552" stroke="#292521" stroke-opacity="0.25"/>
  <text x="82" y="594" fill="#292521" font-family="monospace" font-size="18" font-weight="700" letter-spacing="1.4">${escapeXml(host)}</text>
  <circle cx="1098" cy="588" r="7" fill="#35604a"/>
</svg>`;
}

export async function renderSocialCardPng(
	metadata: Partial<SocialCardMetadata>,
): Promise<Buffer> {
	return sharp(Buffer.from(createSocialCardSvg(metadata)))
		.png({ compressionLevel: 9, adaptiveFiltering: false })
		.toBuffer();
}
