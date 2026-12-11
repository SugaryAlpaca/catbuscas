import assert from "node:assert/strict";
import test from "node:test";
import { emailSchema, loginSchema, requestAccessSchema } from "../src/lib/validation";

test("normaliza e-mail removendo espaços e convertendo para minúsculas", () => {
  assert.equal(emailSchema.parse("  TESTE@EXEMPLO.COM "), "teste@exemplo.com");
});

test("rejeita e-mail malformado", () => {
  assert.equal(emailSchema.safeParse("nao-e-email").success, false);
});

test("login exige uma senha", () => {
  assert.equal(loginSchema.safeParse({ email: "teste@example.com", password: "" }).success, false);
});

test("login aceita credenciais com formato válido", () => {
  assert.equal(loginSchema.safeParse({ email: "teste@example.com", password: "qualquer-senha" }).success, true);
});

test("cadastro rejeita senha menor que 12 caracteres", () => {
  const result = requestAccessSchema.safeParse({
    name: "Pessoa Teste",
    email: "teste@example.com",
    purpose: "Pesquisa autorizada para fins educacionais",
    password: "curta",
    confirmPassword: "curta",
  });
  assert.equal(result.success, false);
});

test("cadastro rejeita confirmação de senha diferente", () => {
  const result = requestAccessSchema.safeParse({
    name: "Pessoa Teste",
    email: "teste@example.com",
    purpose: "Pesquisa autorizada para fins educacionais",
    password: "SenhaSegura123!",
    confirmPassword: "SenhaDiferente123!",
  });
  assert.equal(result.success, false);
});

test("cadastro exige descrição mínima da finalidade", () => {
  const result = requestAccessSchema.safeParse({
    name: "Pessoa Teste",
    email: "teste@example.com",
    purpose: "uso",
    password: "SenhaSegura123!",
    confirmPassword: "SenhaSegura123!",
  });
  assert.equal(result.success, false);
});

test("aceita solicitação válida", () => {
  const result = requestAccessSchema.safeParse({
    name: "Pessoa Teste",
    email: "  TESTE@EXEMPLO.COM ",
    purpose: "Pesquisa autorizada para fins educacionais",
    password: "SenhaSegura123!",
    confirmPassword: "SenhaSegura123!",
  });
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.email, "teste@exemplo.com");
});
