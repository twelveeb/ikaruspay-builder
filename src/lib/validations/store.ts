import { z } from "zod";

const BUSINESS_TYPES = [
  "moda",
  "alimentacao",
  "eletronica",
  "beleza",
  "casa",
  "outro",
] as const;

const COLOR_PALETTE_KEYS = ["ocean", "sunset", "forest", "mono"] as const;

export const storeStep1Schema = z.object({
  name: z.string().trim().min(2, "Nome da loja demasiado curto").max(60),
  businessType: z.enum(BUSINESS_TYPES),
  logoUrl: z.string().url().nullable().optional(),
});

export const storeStep2Schema = z.object({
  colorPalette: z.enum(COLOR_PALETTE_KEYS),
});

export const storeStep4Schema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^\+?244?\d{9}$/, "Número de telefone angolano inválido"),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\+?244?\d{9}$/)
    .optional()
    .or(z.literal("")),
  address: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(60),
  province: z.string().trim().min(2).max(60),
});

export const subdomainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9](-?[a-z0-9]){2,29}$/,
    "Subdomínio deve ter 3-30 caracteres: letras minúsculas, números e hífens",
  );

export const createStoreSchema = storeStep1Schema
  .merge(storeStep2Schema)
  .merge(storeStep4Schema)
  .extend({
    subdomain: subdomainSchema,
  });

export type CreateStoreInput = z.infer<typeof createStoreSchema>;
