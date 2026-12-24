// Edite esta lista para publicar ou remover avisos.
const avisos = [
  { titulo: "Campanha de vacinação", data: "[dd/mm/aaaa]", texto: "[Descreva o público-alvo, as vacinas e o horário.]" },
  { titulo: "Grupo de saúde", data: "[dd/mm/aaaa]", texto: "[Ex.: grupo de hipertensos e diabéticos: local e horário.]" },
  { titulo: "Comunicado da unidade", data: "[dd/mm/aaaa]", texto: "[Ex.: mudança de horário ou ponto facultativo.]" }
];

const container = document.getElementById("avisosContainer");

if (avisos.length === 0) {
  container.textContent = "Nenhum aviso no momento.";
} else {
  avisos.forEach(({ titulo, data, texto }) => {
    const card = document.createElement("article");
    card.className = "card";
    for (const [tag, conteudo] of [["h3", titulo], ["time", data], ["p", texto]]) {
      const el = document.createElement(tag);
      el.textContent = conteudo;
      card.appendChild(el);
    }
    container.appendChild(card);
  });
}

// Menu para celular
const botao = document.getElementById("menuToggle");
const menu = document.getElementById("navMenu");

botao.setAttribute("aria-expanded", "false");
botao.addEventListener("click", () => {
  const aberto = menu.classList.toggle("open");
  botao.setAttribute("aria-expanded", String(aberto));
  botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});

menu.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    menu.classList.remove("open");
    botao.setAttribute("aria-expanded", "false");
    botao.setAttribute("aria-label", "Abrir menu");
  }
});
