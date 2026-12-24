import SectionHeader from "./SectionHeader";
import { ExternalLink, Folder } from "lucide-react";

const formaProjects = [
  ["carros","Vértice Motors","Modelos e ângulos interativos"],
  ["brasa","Brasa","Coleções e favoritos"],
  ["grao","Grão","Cardápio e fidelidade"],
  ["plano","Plano","Visitas virtuais em 360°"],
  ["motos","Apex","Motocicletas com áudio"],
  ["barao","Barão","Agendamento de serviços"],
  ["impressao-3d","Númen 3D","Catálogo e orçamentos"],
];

const projects = [
  {
    id: "01",
    name: "Plataforma de E-commerce Web",
    stack: ["React", "JavaScript", "Firebase", "Express", "Prisma", "Stripe"],
    problem:
      "Desenvolvimento de uma aplicação de e-commerce com navegação dinâmica, organização de produtos, gerenciamento de usuários e integração entre front-end, back-end e serviços externos.",
    highlights: [
      "Arquitetura dividida entre front-end e back-end",
      "Integração com Firebase",
      "Estrutura com serviços e componentes reutilizáveis",
      "Integração com APIs e serviços externos",
      "Configuração de regras e índices do Firestore",
      "29 commits no desenvolvimento do projeto",
    ],
    link: "https://github.com/iagomonteiro13579/project-tabacaria",
    difficulty: "★★★★★",
    category: "Full Stack",
    status: "Projeto em evolução",
  },

  {
    id: "02",
    name: "Celular Periférico",
    stack: ["Go", "Java", "Android", "Windows", "Wi-Fi"],
    problem:
      "O celular vira teclado e touchpad para um PC com Windows. Pelo aplicativo Android ou pelo navegador, é possível digitar, mover o cursor e controlar o zoom pela rede Wi-Fi local.",
    link: "https://github.com/iagomonteiro13579/celular-periferico",
    difficulty: "★★★★★",
  },

  {
    id: "03",
    name: "Museu Histórico de São José",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "MySQL"],
    problem:
      "A demonstração apresenta o museu e uma seleção do acervo. No projeto completo, a equipe usa um painel para cadastrar peças e associar fotos. A API acessa o MySQL por meio do Prisma. Esta prévia funciona sem o servidor.",
    link: "/museu/",
    action: "Visitar o museu",
    repository: "https://github.com/iagomonteiro13579/Museu-S-o-Jose",
    difficulty: "★★★★☆",
  },

  {
    id: "04",
    name: "TEKOHÁ — Produtos Artesanais",
    stack: ["HTML5", "CSS3", "JavaScript", "Docker", "NGINX"],
    problem:
      "Protótipo de loja artesanal com design minimalista e navegação fluida. Catálogo com filtros por aroma, galerias interativas, sacola por unidade ou lote e ambiente Docker com NGINX.",
    highlights: [
      "28 produtos e 84 imagens organizadas em galerias",
      "Mega menu com prévias e filtros combinados",
      "Layout responsivo e navegação por teclado",
      "Sacola de simulação por unidade e lote",
      "Contêiner sem privilégios e políticas HTTP restritivas",
      "Oito testes automatizados das regras do catálogo",
    ],
    link: "https://github.com/iagomonteiro13579/tekoha-loja-de-produtos-artesanais",
    difficulty: "★★★★★",
    category: "Front-end / E-commerce",
    status: "Protótipo navegável em evolução",
  },
];

const ProjectsSection = () => (
  <section
    id="projetos"
    className="py-20 sm:py-28 px-4 bg-gradient-to-b from-transparent via-matrix-dark/20 to-transparent"
  >
    <div className="max-w-6xl mx-auto">
      <SectionHeader
        phase="FASE 04 // SYSTEM_MAP"
        title="PROJETOS.map"
        subtitle="Explore os projetos ao vivo ou consulte os repositórios"
      />

      <article className="hud-panel p-5 sm:p-7 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-5 mb-5">
          <div>
            <h3 className="font-pixel text-matrix-green text-lg">Forma</h3>
            <p className="font-mono-term text-matrix-copy text-xl mt-2">Sete sites demonstrativos em português, inglês e espanhol.</p>
          </div>
          <a className="font-pixel text-xs border border-matrix-green px-4 py-3 text-matrix-green hover:bg-matrix-green hover:text-black transition-colors" href="/f/">Explorar Forma</a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {formaProjects.map(([slug, name, detail]) => (
            <a key={slug} href={`/f/${slug}/`} className="block group border border-matrix/40 hover:border-matrix-green transition-colors overflow-hidden">
              <img alt="" loading="lazy" width="1200" height="630" src={`/f/${slug}/compartilhar.png`} className="w-full h-auto" />
              <div className="p-3 font-mono-term text-lg text-matrix-copy">
                <strong className="block text-matrix-green">{name}</strong>{detail}
              </div>
            </a>
          ))}
        </div>
      </article>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6">
        {projects.map((p) => (
          <article
            key={p.id}
            className="hud-panel flex flex-col p-5 sm:p-6 group hover:border-matrix-green transition-all hover:translate-y-[-3px] hover:[box-shadow:var(--glow-md)]"
          >
            <header className="flex items-start gap-3 mb-4">
              <Folder
                className="w-5 h-5 text-matrix-green shrink-0 mt-1"
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <div className="font-pixel text-[11px] text-matrix-dim">
                    STAGE_{p.id}
                  </div>
                  <span
                    className="font-pixel text-xs text-matrix-green text-glow whitespace-nowrap shrink-0"
                    aria-label={`dificuldade ${p.difficulty}`}
                  >
                    {p.difficulty}
                  </span>
                </div>
                <h3 className="font-pixel text-sm sm:text-base text-matrix-green text-glow leading-snug whitespace-normal break-words">
                  {p.name}
                </h3>
              </div>
            </header>

            <p className="font-mono-term text-matrix-copy text-lg sm:text-xl leading-relaxed mb-4">
              {">"} {p.problem}
            </p>

            <div className="flex flex-wrap gap-2 mb-5">
              {p.stack.map((s) => (
                <span
                  key={s}
                  className="font-pixel text-[10px] sm:text-[11px] px-2 py-1 border border-matrix/50 text-matrix-green bg-matrix-black/60"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href={p.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-pixel text-[11px] sm:text-xs text-matrix-green border-b border-matrix-green/40 hover:border-matrix-green pb-1 glitch-hover"
              >
                {p.action ?? "EXEC ./github"} <ExternalLink className="w-3 h-3" aria-hidden />
              </a>
              {p.repository && (
                <a href={p.repository} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-pixel text-[11px] text-matrix-green underline underline-offset-4">
                  GitHub <ExternalLink className="w-3 h-3" aria-hidden />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default ProjectsSection;
