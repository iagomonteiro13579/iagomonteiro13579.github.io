import { favorite, packaging, account, cartUI, confirmation } from "./checkout.js";
import { startHome } from "./home.js";
const header = document.querySelector("header"),
  toggle = document.querySelector("#toggle");
let clean,
  last = 0;
function closeMenu() {
  header.classList.remove("open");
  toggle.setAttribute("aria-expanded", false);
}
toggle.onclick = () =>
  toggle.setAttribute("aria-expanded", header.classList.toggle("open"));
header.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && header.classList.contains("open")) {
    closeMenu();
    toggle.focus();
  }
});
addEventListener(
  "scroll",
  () => {
    const y = Math.max(0, scrollY);
    if (y < 72 || Math.abs(y - last) > 10) {
      header.classList.toggle(
        "away",
        y > 85 && y > last && !header.classList.contains("open"),
      );
      last = y;
    }
  },
  { passive: true },
);
import {
  valid,
  items,
  colors,
  materials,
  finishes,
  price,
  total,
} from "./catalog.mjs";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  money = (n) =>
    (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
  bag = [];
let pack = 0;
try {
  const saved = JSON.parse(sessionStorage.getItem("numen-cart"));
  if (
    saved &&
    Array.isArray(saved.lines) &&
    saved.lines.every(valid) &&
    [0, 1].includes(saved.pack)
  ) {
    bag.push(...saved.lines);
    pack = saved.pack;
  }
} catch {}
function saveCart() {
  try { sessionStorage.setItem("numen-cart", JSON.stringify({lines:bag,pack})) } catch {}
}
const photo = (i) =>
    '<img class=photo src="' +
    i +
    '.webp" alt="' +
    items[i][0] +
    " em " +
    colors[i] +
    '">',
  ref = (i) => "<small>Modelo · 0" + (i + 1) + "</small>",
  back = '<a class=back href="#colecao">← Voltar à coleção</a>';

const swatches = ["#ff8272", "#bf9bed", "#823d77", "#ff812e", "#51565f"];

function options(label, name, values, id, selected = 0) {
  const color = name === "color";
  const base = { id, mat: 0, finish: 0 };
  const choices = values
    .map((value, index) => {
      const extra = color ? 0 : price({ ...base, [name]: index }) - price(base);
      return `<label title="${value}">
      <input type="radio" name="${name}" value="${index}" aria-label="${value}" ${index === selected ? "checked" : ""}>
      ${
        color
          ? `<span style="--sample:${swatches[index]}"></span>`
          : `<span>${value}${extra ? `<i>+ ${money(extra)}</i>` : ""}</span>`
      }
    </label>`;
    })
    .join("");
  return `<fieldset><legend>${label}${color ? ' <span id="tone"></span>' : ""}</legend>
    <div class="choices ${color ? "swatches" : ""}">${choices}</div></fieldset>`;
}

function retry(f, done) {
  let n = 0;
  f.onsubmit = (e) => {
    e.preventDefault();
    let b = f.querySelector("button"),
      s = f.querySelector("[role=status]");
    b.disabled = true;
    s.textContent = "Conferindo…";
    setTimeout(() => {
      if (!f.isConnected) return;
      if (n++) done();
      else {
        b.disabled = false;
        b.textContent = "Tentar novamente";
        s.textContent =
          "Falha de conexão simulada. Nada foi enviado. Confira os dados e tente novamente.";
        b.focus();
      }
    }, 450);
  };
}
function render() {
  closeMenu();
  header.classList.remove("away");
  clean?.();
  clean = null;
  let h = location.hash.slice(1),
    i = Number(h.slice(4)),
    file = h === "arquivo";
  $("#count").textContent = bag.reduce((a, b) => a + b.qty, 0);
  if (/^peca[0-3]$/.test(h)) {
    let [name, , size, desc] = items[i];
    main.innerHTML =
      back +
      "<div class=detail><div>" +
      ref(i) +
      "<h1>" +
      name +
      "</h1><p>" +
      desc +
      "</p>Medidas · " +
      size +
      '<div><button type="button" class="favorite" aria-pressed="false">♡ Favoritar</button><small role="status"></small></div></div><figure>' +
      photo(i) +
      "Foto em " +
      colors[i] +
      ". A imagem é fixa.</figure>" +
      `<form class="customize"><small>01 / 03 · Númen 3D</small>
        ${options("Cor", "color", colors, i, i)}
        ${options("Material", "mat", materials, i)}
        ${options("Acabamento", "finish", finishes, i)}
        <div class="quantity">
          <label for="qty">Quantidade</label>
          <div class="stepper">
            <button type="button" data-step="-1" aria-label="Diminuir quantidade">−</button>
            <input id="qty" name="qty" type="number" inputmode="numeric" required min="1" max="20" value="1">
            <button type="button" data-step="1" aria-label="Aumentar quantidade">+</button>
          </div>
        </div>
        <div class="subtotal">Total <output></output></div>
        <button type="submit">Adicionar à sacola <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16l1 14H3zM9 10V5a3 3 0 0 1 6 0v5"/></svg></button>
      </form></div>`;

    favorite($(".favorite"), i);
    let f = $("form"),
      data = () => ({
        id: i,
        ...Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, +v])),
      });
    const qty = f.elements.qty;
    const minus = f.querySelector('[data-step="-1"]');
    const plus = f.querySelector('[data-step="1"]');
    minus.onclick = () => {
      qty.stepDown();
      f.oninput();
    };
    plus.onclick = () => {
      qty.stepUp();
      f.oninput();
    };
    f.oninput = () => {
      $("#tone").textContent = colors[f.elements.color.value];
      minus.disabled = qty.valueAsNumber <= +qty.min;
      plus.disabled = qty.valueAsNumber >= +qty.max;
      let x = data();
      $("output").textContent = f.checkValidity()
        ? money(price(x) * x.qty)
        : "Use 1 a 20 unidades";
    };
    f.oninput();
    f.onsubmit = (e) => {
      e.preventDefault();
      bag.push(data());
      saveCart();
      location.hash = "sacola";
    };
  } else if (h === "conta" || h === "painel") {
    main.innerHTML =
      "<article>" +
      back +
      "<h1>" +
      (h === "conta" ? "Minha conta" : "Painel da loja") +
      '</h1><div class="commerce"></div></article>';
    account(main.querySelector(".commerce"), h === "painel");
  } else if (h === "confirmacao") {
    main.innerHTML =
      '<article class="review"><a class="back" href="#sacola">← Voltar à sacola</a><h1>Confirmar <em>pedido</em></h1><div class="commerce"></div></article>';
    confirmation(main.querySelector(".commerce"), bag, pack, ()=>{
      bag.length=0;pack=0;saveCart();location.replace("#conta")
    });
  } else if (h === "sacola") {
    main.innerHTML =
      "<article>" +
      back +
      "<h1>Sacola</h1><a class=back href=#conta>Minha conta e pedidos →</a>" +
      bag
        .map(
          (x, i) =>
            "<div class=row><div>" +
            x.qty +
            " × " +
            items[x.id][0] +
            " · " +
            money(price(x) * x.qty) +
            "<br>" +
            [colors[x.color], materials[x.mat], finishes[x.finish]].join(
              " · ",
            ) +
            "</div><button data-i=" +
            i +
            ">Retirar</button></div>",
        )
        .join("") +
      (bag.length
        ? "<form>" +
          packaging(pack, true) +
          "Subtotal <output>" +
          money(total(bag, pack)) +
          "</output></form><div class=commerce></div>"
        : "<p>Sua sacola está vazia.</p>") +
      "</article>";
    main.querySelectorAll("[data-i]").forEach(
      (b) =>
        (b.onclick = () => {
          bag.splice(+b.dataset.i, 1);
          saveCart();
          render();
        }),
    );
    if (bag.length) {
      $(".pack-options").onchange = (e) => {
        $("output").textContent = money(total(bag, (pack = +e.target.value)));
        saveCart();
        cartUI(main.querySelector(".commerce"), bag, pack);
      };
      cartUI(main.querySelector(".commerce"), bag, pack);
    }
  } else if (h === "privacidade") {
    main.innerHTML = `<article class="privacy">
      ${back}<h1>Privacidade e dados</h1>
      <p>Esta é uma demonstração. A sacola fica no navegador. Nenhum pedido, dado ou arquivo é enviado para processamento.</p>
    </article>`;
  } else if (["pedido", "arquivo", "ideia"].includes(h)) {
    main.innerHTML =
      "<article>" +
      back +
      '<h1>Peça sob medida</h1><p>Escolha como começar seu orçamento.</p><a class="btn ' +
      (file ? "prime" : "") +
      '" href="#arquivo">Tenho um arquivo</a><a class="btn ' +
      (h === "ideia" ? "prime" : "") +
      '" href="#ideia">Tenho uma ideia</a>' +
      (h === "pedido"
        ? ""
        : "<form><p>Use apenas exemplos fictícios. Tudo fica nesta tela.</p>" +
          (file
            ? '<label>Arquivo STL ou JPG<input required type=file accept=".stl,.jpg,.jpeg"></label>'
            : "") +
          "<label>Descreva o uso e as medidas em centímetros<textarea required minlength=5 maxlength=1500></textarea></label><p role=status>Primeira tentativa com falha simulada.</p><button>Simular orçamento</button></form>") +
      "</article>";
    const description = $("textarea");
    if (description)
      description.oninput = () =>
        description.setCustomValidity(
          description.value.trim().length >= 5 &&
            !/[<>\p{Cf}]/u.test(description.value)
            ? ""
            : "Descreva a peça em texto simples com pelo menos 5 caracteres.",
        );
    if (file)
      $("input").onchange = (e) =>
        e.target.setCustomValidity(
          /\.(stl|jpe?g)$/i.test(e.target.value) &&
            e.target.files[0]?.size > 0 &&
            e.target.files[0].size <= 20 * 1024 * 1024
            ? ""
            : "Escolha um STL ou JPG não vazio de até 20 MB.",
        );
    if ($("form")) retry($("form"), () => (location.hash = "feito"));
  } else if (h === "feito")
    main.innerHTML =
      "<article><h1>Simulação concluída</h1><p>Nenhum dado foi enviado e nenhuma cobrança foi feita.</p>" +
      back +
      "</article>";
  else clean = startHome(main, items, money);
  main.classList.toggle("inner", !clean);
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle("current", a.getAttribute("href") === "#" + h),
    );
  const target =
    clean && ["colecao", "destaques", "oficina"].includes(h)
      ? document.getElementById(h)
      : main;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  scrollTo(0, target === main ? 0 : target.offsetTop);
  last = scrollY;
}
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    render();
  }
});
onhashchange = render;
render();
