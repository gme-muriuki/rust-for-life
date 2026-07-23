import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const writingSchema = z
	.object({
		title: z.string().trim().min(1),
		description: z.string().trim().min(1).optional(),
		publishedAt: z.coerce.date().optional(),
		updatedAt: z.coerce.date().optional(),
		status: z.enum(['draft', 'published']),
		kind: z.enum(['field-note', 'project-journal', 'design-essay']),
		topics: z.array(z.string().trim().min(1)),
		series: z.string().trim().min(1).optional(),
		seriesOrder: z.number().int().positive().optional(),
		project: z.string().trim().min(1).optional(),
		canonicalUrl: z.url().optional(),
		featured: z.boolean(),
		socialDescription: z.string().trim().min(1).optional(),
		discussionLinks: z
			.array(
				z.object({
					label: z.string().trim().min(1),
					url: z.url(),
				}),
			)
			.optional(),
		toc: z.boolean().optional(),
		revisionNote: z.string().trim().min(1).optional(),
		heroTreatment: z.enum(['type', 'orbit', 'code']).optional(),
	})
	.superRefine((entry, context) => {
		if (entry.series && entry.seriesOrder === undefined) {
			context.addIssue({
				code: 'custom',
				path: ['seriesOrder'],
				message: 'Writing in a series requires a positive seriesOrder.',
			});
		}

		if (entry.status !== 'published') return;

		if (!entry.description) {
			context.addIssue({
				code: 'custom',
				path: ['description'],
				message: 'Published writing requires a non-empty description.',
			});
		}

		if (!entry.publishedAt) {
			context.addIssue({
				code: 'custom',
				path: ['publishedAt'],
				message: 'Published writing requires a publication date.',
			});
		}
	});

export const projectSchema = z.object({
	id: z.string().trim().min(1),
	name: z.string().trim().min(1),
	slug: z.string().trim().min(1),
	summary: z.string().trim().min(1),
	question: z.string().trim().min(1),
	maturity: z.enum(['exploration', 'complete-study', 'maintained', 'production-ready']),
	status: z.enum(['active', 'paused', 'archived']),
	repository: z.url(),
	topics: z.array(z.string().trim().min(1)),
	featured: z.boolean(),
	built: z.array(z.string().trim().min(1)),
	evidence: z.array(z.string().trim().min(1)),
	openQuestions: z.array(z.string().trim().min(1)),
});

export const contributionRepositorySchema = z
	.object({
		id: z.string().trim().min(1),
		repository: z.string().regex(/^[^/\s]+\/[^/\s]+$/),
		role: z.string().trim().min(1),
		summary: z.string().trim().min(1),
		topics: z.array(z.string().trim().min(1)),
		startedAt: z.coerce.date(),
		endedAt: z.coerce.date().optional(),
		featuredPullRequests: z.array(z.number().int().positive()),
	})
	.strict();

export const pageSchema = z
	.object({
		title: z.string().trim().min(1),
		description: z.string().trim().min(1),
		page: z.enum(['about', 'now']),
		status: z.enum(['draft', 'published']),
		asOf: z.coerce.date().optional(),
	})
	.superRefine((entry, context) => {
		if (entry.page === 'now' && !entry.asOf) {
			context.addIssue({
				code: 'custom',
				path: ['asOf'],
				message: 'The Now page requires an asOf date.',
			});
		}
	});

const writing = defineCollection({
	loader: glob({ base: './src/content/writing', pattern: '**/*.{md,mdx}' }),
	schema: writingSchema,
});

const projects = defineCollection({
	loader: file('./src/content/projects/projects.json'),
	schema: projectSchema,
});

const contributions = defineCollection({
	loader: file('./src/content/contributions/repositories.json'),
	schema: contributionRepositorySchema,
});

const pages = defineCollection({
	loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
	schema: pageSchema,
});

export const collections = { writing, projects, contributions, pages };
