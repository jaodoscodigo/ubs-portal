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
  if (c !== atual) $("formSoap").reset();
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
