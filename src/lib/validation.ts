import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Informe um e-mail válido.")
  .max(254);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha.").max(256),
});

export const requestAccessSchema = z
  .object({
    name: z.string().trim().min(2, "Informe seu nome.").max(120),
    email: emailSchema,
    purpose: z
      .string()
      .trim()
      .min(20, "Descreva a finalidade em pelo menos 20 caracteres.")
      .max(1000),
    password: z
      .string()
      .min(12, "A senha deve ter no mínimo 12 caracteres.")
      .max(128, "A senha deve ter no máximo 128 caracteres."),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem.",
  });

export type FormState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};
