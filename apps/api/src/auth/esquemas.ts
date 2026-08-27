import { z } from 'zod'

/** Validaciones de autenticación con mensajes en español (sección 52). */

export const esquemaIniciarSesion = z.object({
  correo: z
    .string()
    .trim()
    .toLowerCase()
    .email('Ingresa un correo electrónico válido'),
  contrasena: z.string().min(1, 'La contraseña es obligatoria'),
})

export const esquemaRegistro = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  apellido: z.string().trim().min(1, 'El apellido es obligatorio'),
  correo: z
    .string()
    .trim()
    .toLowerCase()
    .email('Ingresa un correo electrónico válido'),
  contrasena: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  confirmarContrasena: z.string(),
}).refine((d) => d.contrasena === d.confirmarContrasena, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmarContrasena'],
})

export const esquemaRecuperarContrasena = z.object({
  correo: z
    .string()
    .trim()
    .toLowerCase()
    .email('Ingresa un correo electrónico válido'),
})
