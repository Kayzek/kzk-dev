import { defineAction } from 'astro:actions';
import { z } from 'astro:content';

export const server = {
    sendCV: defineAction({
        accept: 'form',
        input: z.object({
            email: z.string().email(),
        }),
        handler: async (input) => {
            // Simular lógica de envío (ej: llamar a un servicio de email)
            console.log(`Solicitud de CV recibida para: ${input.email}`);
            return {
                success: true,
                message: '¡CV enviado correctamente a tu correo!'
            };
        },
    }),
};
