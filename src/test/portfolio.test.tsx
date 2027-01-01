import { readFileSync } from "node:fs";
import { render, screen, act, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import BootScreen from "@/components/BootScreen";

const read = (path: string) => readFileSync(path, "utf8");

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("apresenta a atuação profissional na abertura, nos metadados e no currículo", () => {
  vi.useFakeTimers();
  render(<BootScreen onEnter={() => {}} />);
  act(() => vi.advanceTimersByTime(6 * 380 + 350));
  const header = screen.getByRole("heading", { level: 1 }).parentElement!;
  for (const content of [header.textContent, read("index.html"), read("public/curriculo/index.html")]) {
    for (const field of ["Full Stack", "Engenheiro de Software e Dados", "Back-end", "Sistemas Distribuídos", "Automação", "Inteligência Artificial"]) {
      expect(content?.includes(field)).toBe(true);
    }
  }
});

it("identifica o catálogo da Apex como uma simulação em todos os idiomas", () => {
  const shop = read("public/f/motos/shop.js");
  const page = read("public/f/motos/index.html");
  const translations = read("public/f/traducoes.js");
  expect(page.includes("Loja fictícia")).toBe(true);
  expect(shop.includes("Preços e quilometragens fictícios")).toBe(true);
  expect(shop.includes("Apex · Vila Horizonte")).toBe(true);
  for (const term of ["Fictional store", "Tienda ficticia", "Simulated prices and mileage", "Precios y kilometrajes ficticios"]) {
    expect(translations.includes(term)).toBe(true);
  }
  expect(/mailto:|tel:|wa\.me\//i.test(shop + page)).toBe(false);
});

it("credita a equipe do Museu na visita e no currículo", () => {
  expect(read("public/museu/index.html").includes("Projeto em equipe")).toBe(true);
  expect(read("public/curriculo/index.html").includes('href="/museu/"')).toBe(true);
  expect(read("public/curriculo/index.html").includes("Participei da equipe")).toBe(true);
});

it("apresenta o acesso à conta da Apex como uma simulação", () => {
  expect(read("public/f/motos/shop.js").includes("Simular entrada com Google")).toBe(true);
});
