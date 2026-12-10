// Regression: skill descriptions keep routing typical user requests to the right skill.
// Deterministic proxy for host routing: score = distinct prompt words found in each
// description's "Use when …" clause. The expected skill must score strictly highest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import yaml from "js-yaml";
import { parseSkill } from "../scripts/lib/lint.mjs";
import { ROOT } from "./helpers.mjs";

const STOP = new Set("que uma para com dos das nos nas meu minha qual quais the and for use when asks user mentions how what why who which uses".split(" "));
const words = (s) => new Set(
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP.has(w)),
);

const names = (await readdir(join(ROOT, "skills"), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);
const triggers = {};
const defaults = {};
for (const n of names) {
  const desc = String(parseSkill(await readFile(join(ROOT, "skills", n, "SKILL.md"), "utf8")).frontmatter.description);
  const m = /Use when([\s\S]*?)Do not use/.exec(desc);
  triggers[n] = words(m ? m[1] : "");
  defaults[n] = yaml.load(await readFile(join(ROOT, "skills", n, "agents/openai.yaml"), "utf8")).interface.default_prompt;
}

function route(prompt) {
  const p = words(prompt);
  return Object.entries(triggers)
    .map(([n, t]) => [n, [...p].filter((w) => t.has(w)).length])
    .sort((a, b) => b[1] - a[1]);
}

const CASES = [
  ["Quais leads precisam de atenção hoje?", "leads"],
  ["Cadastrar lead da Paula, telefone 11 98888-7777", "leads"],
  ["Mova o João para a próxima etapa do funil", "leads"],
  ["Registra o atendimento por WhatsApp com a Marina", "leads"],
  ["Preciso agendar uma visita para amanhã", "visits"],
  ["Remarcar a visita da Ana para sexta", "visits"],
  ["Atualize o preço do imóvel da Rua Harmonia", "properties"],
  ["Quais empreendimentos têm unidades para aluguel?", "properties"],
  ["Quero cadastrar imóvel novo no sistema", "properties"],
  ["Preciso alterar preço da unidade 302", "properties"],
  ["Me passa o link do anúncio da casa", "properties"],
  ["Melhore o SEO do imóvel da Rua Harmonia", "properties"],
  ["Marca a casa da Rua das Flores como vendido", "properties"],
  ["Monta um comparativo dos imóveis 1009, 5201 e 1496", "properties"],
  ["Quero impulsionar o anúncio no Instagram Ads", "meta"],
  ["Cria uma campanha no Facebook Ads", "meta"],
  ["Me mostra o relatório de vendas do mês", "reports"],
  ["Qual a conversão e a origem dos leads?", "reports"],
  ["Mude o texto do site e o SEO da página", "site"],
  ["Qual meu saldo de créditos de IA?", "profile"],
  ["Tenho alguma fatura ou boleto da assinatura em aberto?", "profile"],
  ["Por que minha permissão foi negada? Quais permissões eu tenho?", "profile"],
  ["As tools da Mora MCP sumiram", "mora-core"],
];

for (const [prompt, expected] of CASES) {
  test(`routes "${prompt}" → ${expected}`, () => {
    const [[top, s1], [second, s2]] = route(prompt);
    assert.equal(top, expected, `scores: ${JSON.stringify(route(prompt))}`);
    assert.ok(s1 > s2, `tie between ${top} and ${second}: ${JSON.stringify(route(prompt))}`);
  });
}

for (const n of names) {
  test(`openai.yaml default_prompt of ${n} routes to ${n}`, () => {
    const r = route(defaults[n]);
    assert.equal(r[0][0], n, `"${defaults[n]}" scores: ${JSON.stringify(r)}`);
    assert.ok(r[0][1] > r[1][1], `tie: ${JSON.stringify(r)}`);
  });
}
