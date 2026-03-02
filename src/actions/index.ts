import { defineAction } from 'astro:actions';
import { z } from 'astro:content';

async function verifyTurnstile(token: string) {
    const secret = import.meta.env.TURNSTILE_SECRET_KEY;

    if (!secret) {
        console.error("[Security] ERROR: TURNSTILE_SECRET_KEY no definida.");
        return { success: false };
    }

    // BYPASS PARA DESARROLLO: Si es la llave de prueba, aceptamos sin preguntar a Cloudflare
    if (secret.startsWith('1x000000')) {
        console.log("[Security] Modo Desarrollo detectado: Bypass de captcha activado.");
        return { success: true };
    }

    try {
        const params = new URLSearchParams();
        params.append('secret', secret.trim());
        params.append('response', token);

        const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            body: params
        });

        const verifyData = await verifyRes.json();
        return { success: !!verifyData.success };
    } catch (e) {
        console.error("[Security] Error de red:", e);
        return { success: false };
    }
}

export const server = {
    // Acción para el CV (Solo verifica captcha)
    verifyCaptcha: defineAction({
        accept: 'form',
        input: z.object({
            'cf-turnstile-response': z.string(),
        }),
        handler: async (input) => {
            return await verifyTurnstile(input['cf-turnstile-response']);
        }
    }),

    // Acción para el Contacto (Verifica y permite el flujo de Netlify)
    sendMessage: defineAction({
        accept: 'form',
        input: z.object({
            name: z.string().min(2),
            email: z.string().email(),
            company: z.string().optional(),
            service: z.string().optional(),
            budget: z.string().optional(),
            message: z.string().min(10),
            'cf-turnstile-response': z.string(),
        }),
        handler: async (input) => {
            const verification = await verifyTurnstile(input['cf-turnstile-response']);
            if (!verification.success) throw new Error('Verificación de seguridad fallida. Inténtalo de nuevo.');

            console.log(`[Contact] Mensaje validado de: ${input.email}`);
            return { success: true, message: '¡Seguridad verificada! Enviando datos...' };
        },
    })
};
