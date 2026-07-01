import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Nome do produto demasiado curto").max(80),
  price: z.coerce.number().positive("Preço deve ser maior que zero"),
  description: z.string().trim().max(280).optional().or(z.literal("")),
  photoUrl: z.string().url().nullable().optional(),
});

export type ProductInput = z.infer<typeof productSchema>;

export const productListSchema = z
  .array(productSchema)
  .min(1, "Adiciona pelo menos um produto");
