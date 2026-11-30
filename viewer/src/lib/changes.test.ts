import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { describe, expect, test } from "vitest";
import { nodeHeight } from "./layout";
import { buildModel, changeCounts, childChanges } from "./model";
import type { ArchDoc, ArchElement } from "./types";

const doc = load(readFileSync(new URL("../../../skills/blueroll/examples/2fa.arch.yaml", import.meta.url), "utf8")) as ArchDoc;
const m = buildModel(doc);
const el = (id: string) => m.index.get(id)!;

describe("resumo de mudanças do card fechado", () => {
  test("só um nível abaixo, com o change de cada filho", () => {
    const lines = childChanges(el("auth-api"));
    expect(lines.map((l) => l.el.id)).toEqual(["login", "two-factor"]);
    expect(lines[0]).toMatchObject({ tone: "changed", text: "Responder com um desafio, sem sessão, quando o usuário tem 2FA" });
    expect(lines[1]).toMatchObject({ tone: "new", text: "Confere o código do segundo fator e ativa o 2FA" });
    expect(lines[1].counts?.new).toBeGreaterThan(0);
  });

  test("filho que não muda, mas tem neto que muda, entra com a cor do que muda dentro", () => {
    const c: ArchElement = {
      id: "a", type: "container", name: "A",
      children: [{ id: "b", type: "component", name: "B", children: [{ id: "c", type: "code", name: "C", status: "removed" }] }],
    };
    expect(childChanges(c)).toEqual([{ el: c.children![0], tone: "removed", text: null, counts: { removed: 1 } }]);
    expect(changeCounts(c)).toEqual({ removed: 1 });
  });

  test("card sem nada mudando dentro não cresce", () => {
    const base: ArchElement = { id: "x", type: "container", name: "X", children: [{ id: "y", type: "component", name: "Y" }] };
    const changed: ArchElement = { ...base, children: [{ id: "y", type: "component", name: "Y", status: "changed" }] };
    expect(childChanges(base)).toEqual([]);
    expect(nodeHeight(changed)).toBeGreaterThan(nodeHeight(base));
  });
});
