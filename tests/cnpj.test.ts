import assert from "node:assert/strict";
import test from "node:test";
import { formatCnpj, isValidCnpj, normalizeCnpj } from "../src/lib/cnpj";

test("aceita CNPJ numérico válido legado", () => {
  assert.equal(isValidCnpj("19.131.243/0001-97"), true);
});

test("aceita CNPJ alfanumérico válido conforme exemplo oficial", () => {
  assert.equal(isValidCnpj("12.ABC.345/01DE-35"), true);
});

test("normaliza CNPJ alfanumérico sem perder letras", () => {
  assert.equal(normalizeCnpj("00.000.000/E08G-12"), "00000000E08G12");
});

test("formata CNPJ alfanumérico", () => {
  assert.equal(formatCnpj("00000000E08G12"), "00.000.000/E08G-12");
});

test("rejeita dígitos verificadores incorretos", () => {
  assert.equal(isValidCnpj("12.ABC.345/01DE-34"), false);
});

test("rejeita CNPJ com letras nos dígitos verificadores", () => {
  assert.equal(isValidCnpj("12.ABC.345/01DE-3A"), false);
});

test("rejeita sequências repetidas", () => {
  assert.equal(isValidCnpj("11.111.111/1111-11"), false);
});
