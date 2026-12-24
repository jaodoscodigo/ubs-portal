// Protótipo: dados ficam apenas no localStorage deste navegador, sem criptografia.
const CHAVE = "pec-demo";
const exemplo = () => [
  { id: "1", nome: "Maria Exemplo", nascimento: "1968-03-12", cns: "000000000000001", alergias: "Dipirona", condicoes: "Hipertensão", atendimentos: [] },
  { id: "2", nome: "José Fictício", nascimento: "2019-08-30", cns: "000000000000002", alergias: "", condicoes: "", atendimentos: [] }
];

let cidadaos, atual = null;
try { cidadaos = JSON.parse(localStorage.getItem(CHAVE)) || exemplo(); }
catch { cidadaos = exemplo(); }

const $ = (id) => document.getElementById(id);

function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(cidadaos)); }
  catch { alert("Não foi possível salvar neste navegador."); }
}

function criar(tag, texto) {
  const el = document.createElement(tag);
  el.textContent = texto;
  return el;
}

function idade(iso) {
  const n = new Date(iso + "T00:00"), h = new Date();
  let anos = h.getFullYear() - n.getFullYear();
  if (h < new Date(h.getFullYear(), n.getMonth(), n.getDate())) anos--;
  return anos;
}

function listar() {
  const termo = $("busca").value.trim().toLowerCase();
  const achados = cidadaos.filter((c) => c.nome.toLowerCase().includes(termo) || c.cns.includes(termo));
  $("lista").replaceChildren(...achados.map((c) => {
    const li = document.createElement("li");
    const b = criar("button", c.nome);
    b.type = "button";
    b.setAttribute("aria-current", c === atual);
    b.onclick = () => abrir(c);
    li.append(b);
    return li;
  }));
  if (!achados.length) $("lista").append(criar("li", "Nenhum cidadão encontrado."));
}

function abrir(c) {
  if (c !== atual) { document.querySelectorAll("#prontuario form").forEach((f) => f.reset()); rascunho = []; }
  atual = c;
  $("vazio").hidden = !!c;
  $("prontuario").hidden = !c;
  listar();
  if (!c) return;
  $("nome").textContent = c.nome;
  $("dados").textContent = `${idade(c.nascimento)} anos · CNS ${c.cns}`;
  $("alergias").textContent = "Alergias: " + (c.alergias || "não informadas");
  $("condicoes").textContent = "Condições ativas: " + (c.condicoes || "não informadas");
  historico();
  registros();
}

function historico() {
  const itens = [...atual.atendimentos].reverse().map((r) => {
    const sinais = [r.pa && `PA ${r.pa}`, r.temp && `T ${r.temp} °C`, r.peso && `Peso ${r.peso} kg`, r.glicemia && `Glicemia ${r.glicemia} mg/dL`].filter(Boolean).join(", ");
    return criar("article", `${r.data} — ${r.profissional}\nS: ${r.s}\nO: ${[sinais, r.o].filter(Boolean).join(". ")}\nA: ${r.a}\nP: ${r.p}`);
  });
  $("historico").replaceChildren(...(itens.length ? itens : [criar("p", "Nenhum atendimento registrado.")]));
}

$("busca").oninput = listar;

$("formCidadao").onsubmit = (e) => {
  e.preventDefault();
  const novo = { ...Object.fromEntries(new FormData(e.target)), id: String(Date.now()), atendimentos: [] };
  if (cidadaos.some((c) => c.cns === novo.cns)) return alert("Já existe cadastro com este CNS.");
  cidadaos.push(novo);
  salvar();
  e.target.reset();
  abrir(novo);
};

$("formSoap").onsubmit = (e) => {
  e.preventDefault();
  atual.atendimentos.push({ ...Object.fromEntries(new FormData(e.target)), data: new Date().toLocaleString("pt-BR") });
  salvar();
  e.target.reset();
  historico();
};

$("limpar").onclick = () => {
  if (!confirm("Apagar os registros deste navegador e voltar aos exemplos?")) return;
  cidadaos = exemplo();
  salvar();
  abrir(null);
};

listar();

let rascunho = [];

function linha(texto, rotulo, acao) {
  const li = criar("li", "");
  const b = criar("button", rotulo);
  b.type = "button";
  b.onclick = acao;
  li.append(criar("span", texto), b);
  return li;
}

function preencher(id, itens, vazio) {
  $(id).replaceChildren(...(itens.length ? itens : [criar("li", vazio)]));
}

function remover(lista, i) {
  if (!confirm("Remover este registro?")) return;
  lista.splice(i, 1);
  salvar();
  registros();
}

function registros() {
  atual.cids ||= []; atual.exames ||= []; atual.receitas ||= [];
  preencher("listaCid", atual.cids.map((x, i) => linha(x, "Remover", () => remover(atual.cids, i))), "Nenhum CID registrado.");
  preencher("listaExames", atual.exames.map((x, i) => linha(
    `${x.nome} (${x.data.split("-").reverse().join("/")})\n${x.justificativa}\nResultado: ${x.resultado || "pendente"}`,
    "Remover", () => remover(atual.exames, i))), "Nenhum exame registrado.");
  preencher("rascunho", rascunho.map((m, i) => linha(`${m.med} — ${m.qtd}\n${m.posologia}`, "Tirar", () => { rascunho.splice(i, 1); registros(); })), "Nenhum medicamento incluído.");
  preencher("listaReceitas", atual.receitas.map((r) => linha(`${r.data} — ${r.meds.map((m) => m.med).join(", ")}`, "Imprimir", () => imprimir(r))), "Nenhuma receita salva.");
}

function imprimir(r) {
  $("impressao").replaceChildren(
    criar("h2", "Receituário — DEMONSTRAÇÃO, SEM VALIDADE"),
    criar("p", `Paciente: ${atual.nome} · Nascimento: ${atual.nascimento.split("-").reverse().join("/")}`),
    criar("p", "Alergias: " + (atual.alergias || "não informadas")),
    ...r.meds.map((m, i) => criar("p", `${i + 1}. ${m.med} — ${m.qtd}\n${m.posologia}`)),
    criar("p", `Data: ${r.data}\n\n______________________________\n${r.prescritor} — ${r.registro}`)
  );
  window.print();
}

function enviar(id, acao) {
  $(id).onsubmit = (e) => {
    e.preventDefault();
    if (acao(Object.fromEntries(new FormData(e.target))) === false) return;
    e.target.reset();
    registros();
  };
}

enviar("formCid", ({ cid }) => { atual.cids.push(cid); salvar(); });
enviar("formExame", (x) => { atual.exames.push(x); salvar(); });
enviar("formMed", (m) => { rascunho.push(m); });
enviar("formReceita", (x) => {
  if (!rascunho.length) { alert("Inclua ao menos um medicamento."); return false; }
  const r = { ...x, meds: rascunho, data: new Date().toLocaleDateString("pt-BR") };
  atual.receitas.push(r);
  rascunho = [];
  salvar();
  imprimir(r);
});

document.querySelectorAll("[data-aba]").forEach((b) => {
  b.onclick = () => document.querySelectorAll("[data-aba]").forEach((o) => {
    o.setAttribute("aria-pressed", o === b);
    $("aba-" + o.dataset.aba).hidden = o !== b;
  });
});
