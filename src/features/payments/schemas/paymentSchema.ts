import { z } from 'zod';

export const paymentFormSchema = z.object({
  sourceAccountId: z
    .string()
    .min(5, 'La cuenta de origen debe tener al menos 5 caracteres')
    .max(34, 'Formato de cuenta inválido'),
  targetAccountId: z
    .string()
    .min(5, 'La cuenta de destino debe tener al menos 5 caracteres')
    .max(34, 'Formato de cuenta inválido'),
  amount: z
    .number({ invalid_type_error: 'El monto debe ser un número válido' })
    .positive('El monto debe ser mayor a 0')
    .max(1000000, 'El monto supera el límite diario autorizado ($1.000.000)'),
  currency: z.enum(['USD', 'EUR', 'ARS', 'BRL'], {
    errorMap: () => ({ message: 'Moneda no soportada' }),
  }),
  description: z.string().max(100, 'La descripción no puede superar los 100 caracteres').optional(),
});

export type PaymentFormData = z.infer<typeof paymentFormSchema>;