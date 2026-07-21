export const SITE = {
	name: 'James Muriuki',
	title: 'James Muriuki | Rust systems and design reasoning',
	description:
		'A portfolio for Rust systems, developer tooling, open-source contributions, and the reasoning behind the work.',
	githubUrl: 'https://github.com/gme-muriuki',
} as const;

export const PRIMARY_NAVIGATION = [
	{ label: 'Writing', href: '/writing/' },
	{ label: 'Projects', href: '/projects/' },
	{ label: 'Now', href: '/now/' },
	{ label: 'About', href: '/about/' },
] as const;
