import { z } from "zod";

export const createOrderSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive().default(1),
  customerName: z.string().trim().min(2, "Nome demasiado curto").max(80),
  customerPhone: z
    .string()
    .trim()
    .regex(/^\+?244?\d{9}$/, "Número de telefone angolano inválido"),
  deliveryAddress: z.string().trim().min(5, "Morada demasiado curta").max(200),
  notes: z.string().trim().max(280).optional().or(z.literal("")),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
