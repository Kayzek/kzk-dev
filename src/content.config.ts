import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
    // Buscamos proyectos en cualquier carpeta de idioma
    loader: glob({ pattern: '**/projects/*.{md,mdoc}', base: "./src/content" }),
    schema: z.object({
        title: z.string(),
        description: z.string(),
        image: z.string().optional(),
        links: z.object({
            demo: z.string().url().optional(),
            repo: z.string().url().optional(),
        }).optional(),
        tags: z.array(z.string()).optional(),
    }),
});

const experience = defineCollection({
    // Buscamos experiencia en cualquier carpeta de idioma
    loader: glob({ pattern: '**/experience/*.{md,mdoc}', base: "./src/content" }),
    schema: z.object({
        role: z.string(),
        company: z.string(),
        period: z.string(),
        order: z.number().default(0),
    }),
});

export const collections = { projects, experience };
