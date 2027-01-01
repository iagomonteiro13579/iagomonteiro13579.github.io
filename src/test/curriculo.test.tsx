import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import ContactSection from "@/components/ContactSection";
import BootScreen from "@/components/BootScreen";
import SystemNav from "@/components/SystemNav";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("oferece acesso direto ao currículo na tela inicial após o boot", () => {
  vi.useFakeTimers();
  render(<BootScreen onEnter={() => {}} />);
  act(() => vi.advanceTimersByTime(6 * 380 + 350));
  expect(screen.getByRole("link", { name: "Ver currículo" })).toHaveAttribute("href", "/curriculo/");
});

it("mantém acesso ao currículo no menu após entrar no portfólio", () => {
  render(<SystemNav />);
  expect(screen.getByRole("link", { name: "Currículo" })).toHaveAttribute("href", "/curriculo/");
});

it("oferece canais profissionais sem divulgar telefone ou e-mail direto", () => {
  const { container } = render(<ContactSection />);
  const links = [...container.querySelectorAll("a")].map(link => link.href);
  expect(links.some(url => url.startsWith("https://www.linkedin.com/"))).toBe(true);
  expect(links).toContain("https://github.com/iagomonteiro13579");
  expect(links.some(url => /^(mailto|tel):/.test(url))).toBe(false);
});

it("direciona o currículo para a cópia pública do LastTicket", () => {
  const html = readFileSync("public/curriculo/index.html", "utf8");
  const cv = new DOMParser().parseFromString(html, "text/html");
  const links = [...cv.querySelectorAll("a")].map(link => link.href);
  expect(links.some(url => /^(mailto|tel):/.test(url))).toBe(false);
  expect(links).toContain("https://github.com/iagomonteiro13579/LastTicket");
  expect(links.some(url => url.endsWith("/AI-development"))).toBe(false);
});

it("mantém localização pessoal e contatos diretos fora dos metadados públicos", () => {
  const files = ["index.html", "public/curriculo/index.html", "src/pages/Index.tsx", "src/components/ContactSection.tsx"];
  for (const filename of files) {
    const content = readFileSync(filename, "utf8");
    expect(/mailto:|tel:|PostalAddress|addressLocality|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(content)).toBe(false);
  }
});
