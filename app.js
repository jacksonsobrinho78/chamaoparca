// Chama o Parça — protótipo. Tudo roda no navegador; o que o usuário faz fica salvo no próprio aparelho.

const LS = {
  get(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};

const estado = {
  cidade: LS.get("cp_cidade", "laguna-sc"),
};

const $app = document.getElementById("app");

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function semAcento(s) {
  return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// ---------- dados ----------

function todosProfissionais() {
  const aprovados = LS.get("cp_aprovados", []);
  const extras = LS.get("cp_indicacoes", {});
  return [...PROFISSIONAIS, ...aprovados]
    .filter(p => p.cidade === estado.cidade)
    .map(p => ({ ...p, indicacoes: [...(extras[p.id] || []), ...(p.indicacoes || [])] }));
}

function buscarProf(id) {
  return todosProfissionais().find(p => p.id === id);
}

function categoria(id) {
  return CATEGORIAS.find(c => c.id === id) || { id, nome: id, icone: "🛠️" };
}

function media(p) {
  if (!p.indicacoes.length) return 0;
  return p.indicacoes.reduce((s, i) => s + i.nota, 0) / p.indicacoes.length;
}

function ordenar(lista) {
  return [...lista].sort((a, b) =>
    (b.destaque - a.destaque) ||
    (b.verificado - a.verificado) ||
    (media(b) * Math.log2(2 + b.indicacoes.length)) - (media(a) * Math.log2(2 + a.indicacoes.length))
  );
}

function iniciais(nome) {
  return nome.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

function corAvatar(id) {
  const cores = ["#0f766e", "#b45309", "#7c3aed", "#be123c", "#1d4ed8", "#15803d", "#a16207"];
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return cores[h % cores.length];
}

// ---------- pedaços de tela ----------

function estrelas(n) {
  const cheio = Math.round(n);
  return `<span class="estrelas" aria-label="${n.toFixed(1)} de 5">${"★".repeat(cheio)}<span class="vazia">${"★".repeat(5 - cheio)}</span></span>`;
}

function selos(p) {
  return `${p.destaque ? `<span class="selo destaque">⭐ Destaque</span>` : ""}${p.verificado ? `<span class="selo verificado">✔ Verificado</span>` : ""}`;
}

function cartao(p) {
  const cat = categoria(p.categoria);
  const m = media(p);
  return `
  <a class="cartao ${p.destaque ? "is-destaque" : ""}" href="#/p/${p.id}">
    <div class="avatar" style="background:${corAvatar(p.id)}">${esc(iniciais(p.nome))}</div>
    <div class="cartao-info">
      <div class="cartao-nome">${esc(p.nome)}</div>
      <div class="cartao-cat">${cat.icone} ${esc(cat.nome)}</div>
      <div class="cartao-meta">
        ${p.indicacoes.length ? `${estrelas(m)} <b>${m.toFixed(1)}</b> · ${p.indicacoes.length} indicaç${p.indicacoes.length > 1 ? "ões" : "ão"}` : `<span class="novo">Novo por aqui</span>`}
      </div>
      <div class="cartao-selos">${selos(p)}</div>
    </div>
    <div class="seta">›</div>
  </a>`;
}

function topo(titulo, voltar = true) {
  return `
  <header class="topo">
    ${voltar ? `<button class="voltar" onclick="history.length > 1 ? history.back() : location.hash = '#/'" aria-label="Voltar">‹</button>` : ""}
    <h1>${titulo}</h1>
  </header>`;
}

function nomeCidade() {
  return (CIDADES.find(c => c.id === estado.cidade) || CIDADES[0]).nome;
}

// ---------- telas ----------

function telaInicio() {
  const profs = todosProfissionais();
  const destaques = ordenar(profs.filter(p => p.destaque)).slice(0, 4);
  const maisIndicados = [...profs].sort((a, b) => b.indicacoes.length - a.indicacoes.length || media(b) - media(a)).slice(0, 4);
  const contagem = id => profs.filter(p => p.categoria === id).length;

  return `
  <section class="hero">
    <div class="hero-linha">
      <div class="logo">Chama o <span>Parça</span></div>
      <button class="cidade" onclick="location.hash='#/cidade'">📍 ${esc(nomeCidade())} ▾</button>
    </div>
    <div class="hero-mascote">
      <div class="hero-texto">
        <div class="balao">Precisou?<br/><b>Chama o Parça!</b></div>
        <p class="hero-frase">Gente de confiança que os seus vizinhos indicam, a um toque do WhatsApp.</p>
      </div>
      <img class="mascote" src="parca.svg" alt="Parça, o mascote, fazendo joinha" width="150" height="164" />
    </div>
    <form class="busca" onsubmit="event.preventDefault(); location.hash = '#/busca/' + encodeURIComponent(this.q.value.trim())">
      <input name="q" type="search" placeholder="Do que você precisa? Ex.: encanador" autocomplete="off" />
      <button type="button" class="mic" onclick="buscarPorVoz(this)" aria-label="Buscar falando">🎤</button>
      <button aria-label="Buscar">🔍</button>
    </form>
  </section>

  <main class="conteudo">
    ${grupoCategorias("casa", "🏠 Serviços para sua casa", contagem)}
    ${grupoCategorias("comer", "🍴 Comer e beber", contagem)}

    ${destaques.length ? `<h2>Em destaque</h2><div class="lista">${destaques.map(cartao).join("")}</div>` : ""}
    <h2>Mais indicados pelos vizinhos</h2>
    <div class="lista">${maisIndicados.map(cartao).join("")}</div>

    <button class="nao-achou" onclick="abrirPedido()">
      <img src="parca.svg" alt="" width="54" height="59" />
      <span><b>Não achou o que precisa?</b><br/>Fala pro Parça que a gente procura pra você.</span>
    </button>

    <a class="banner-pro" href="#/cadastro">
      <b>Você é profissional ou tem um comércio?</b>
      <span>Cadastre-se grátis e receba clientes direto no seu WhatsApp. Sem pagar por cliente.</span>
      <span class="banner-btn">Quero me cadastrar ›</span>
    </a>
    <p class="rodape">Protótipo · dados de exemplo</p>
  </main>`;
}

function grupoCategorias(grupo, titulo, contagem) {
  return `
    <h2>${titulo}</h2>
    <div class="grade">
      ${CATEGORIAS.filter(c => c.grupo === grupo).map(c => `
        <a class="cat cat-${grupo}" href="#/c/${c.id}">
          <span class="cat-icone">${c.icone}</span>
          <span class="cat-nome">${esc(c.nome)}</span>
          ${contagem(c.id) ? `<span class="cat-qtd">${contagem(c.id)}</span>` : ""}
        </a>`).join("")}
    </div>`;
}

function filtroBairro(selecionado, base) {
  const bairros = BAIRROS[estado.cidade] || [];
  return `
  <div class="filtro">
    <label>Bairro:
      <select onchange="location.hash='${base}' + (this.value ? '?bairro=' + encodeURIComponent(this.value) : '')">
        <option value="">Todos</option>
        ${bairros.map(b => `<option ${b === selecionado ? "selected" : ""}>${esc(b)}</option>`).join("")}
      </select>
    </label>
  </div>`;
}

function telaCategoria(id, params) {
  const cat = categoria(id);
  const bairro = params.get("bairro") || "";
  let lista = todosProfissionais().filter(p => p.categoria === id);
  if (bairro) lista = lista.filter(p => p.bairros.includes(bairro));
  lista = ordenar(lista);
  return `
  ${topo(`${cat.icone} ${esc(cat.nome)}`)}
  <main class="conteudo">
    ${filtroBairro(bairro, `#/c/${id}`)}
    ${lista.length ? `<div class="lista">${lista.map(cartao).join("")}</div>` : vazio(`Ainda não temos ${cat.nome.toLowerCase()} ${bairro ? "no " + bairro : "por aqui"}.`, cat.nome + (bairro ? " no " + bairro : ""))}
  </main>`;
}

function vazio(msg, oQue = "") {
  return `
  <div class="vazio">
    <img class="vazio-mascote" src="parca.svg" alt="" width="110" height="120" />
    <p><b>${esc(msg)}</b></p>
    <p class="vazio-dica">Deixa com o Parça: conta o que você precisa e a gente procura alguém de confiança pra você.</p>
    <button class="btn principal" onclick="abrirPedido(decodeURIComponent('${encodeURIComponent(oQue).replace(/'/g, "%27")}'))">Pedir pro Parça</button>
    <p class="vazio-dica" style="margin-top:22px">Conhece alguém bom nisso?</p>
    <button class="btn secundario" onclick="compartilharApp()">Convidar para se cadastrar</button>
  </div>`;
}

function telaBusca(q) {
  // Cada palavra digitada precisa aparecer em algum lugar (nome, descrição, categoria, sinônimos ou bairro).
  const palavras = semAcento(q).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 1)
    .map(w => w.length > 4 ? w.slice(0, -1) : w); // "eletrica"/"eletricas", "vazamentos"/"vazamento"
  const textoCat = c => semAcento(`${c.nome} ${c.id} ${c.termos || ""}`);
  const profs = todosProfissionais();
  const textoProf = p => semAcento(`${p.nome} ${p.descricao} ${p.bairros.join(" ")}`) + " " + textoCat(categoria(p.categoria));
  // Primeiro exige todas as palavras; se não achar nada, aceita qualquer uma (bom para frases faladas).
  const buscar = modo => {
    const casa = texto => palavras[modo](w => texto.includes(w));
    return {
      cats: palavras.length ? CATEGORIAS.filter(c => casa(textoCat(c))) : [],
      // quem casa com mais palavras vem primeiro
      lista: ordenar(profs.filter(p => casa(textoProf(p))))
        .map((p, i) => ({ p, i, n: palavras.filter(w => textoProf(p).includes(w)).length }))
        .sort((a, b) => b.n - a.n || a.i - b.i).map(x => x.p),
    };
  };
  let { cats, lista } = buscar("every");
  if (!lista.length && palavras.length > 1) ({ cats, lista } = buscar("some"));
  return `
  ${topo(`Busca: “${esc(q)}”`)}
  <main class="conteudo">
    ${cats.length ? `<div class="chips">${cats.map(c => `<a class="chip" href="#/c/${c.id}">${c.icone} ${esc(c.nome)}</a>`).join("")}</div>` : ""}
    ${lista.length ? `<div class="lista">${lista.map(cartao).join("")}</div>` : (registrarBuscaVazia(q), vazio(`Ainda não achamos “${q}”.`, q))}
  </main>`;
}

function telaPerfil(id) {
  const p = buscarProf(id);
  if (!p) return `${topo("Não encontrado")}<main class="conteudo">${vazio("Esse profissional não está mais aqui.")}</main>`;
  const cat = categoria(p.categoria);
  const m = media(p);
  const anos = p.desde ? new Date().getFullYear() - p.desde : null;
  const comercio = p.tipo === "comercio";
  const mapa = p.endereco ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.endereco.split("(")[0] + ", " + nomeCidade())}` : "";
  return `
  ${topo(esc(cat.nome))}
  <main class="conteudo perfil">
    <div class="perfil-topo">
      <div class="avatar grande" style="background:${corAvatar(p.id)}">${esc(iniciais(p.nome))}</div>
      <h2 class="perfil-nome">${esc(p.nome)}</h2>
      <div class="cartao-cat">${cat.icone} ${esc(cat.nome)}</div>
      <div class="cartao-selos centro">${selos(p)}</div>
      ${p.indicacoes.length ? `<div class="perfil-nota">${estrelas(m)} <b>${m.toFixed(1)}</b> · ${p.indicacoes.length} indicaç${p.indicacoes.length > 1 ? "ões" : "ão"}</div>` : ""}
    </div>

    <button class="btn whatsapp" onclick="chamarWhats('${p.id}')">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.2-.2-.4-.3z"/></svg>
      ${comercio ? "Pedir no WhatsApp" : "Chamar no WhatsApp"}
    </button>
    ${comercio ? `<div class="linha-btns dupla">
      ${p.cardapio ? `<a class="btn secundario" href="${esc(p.cardapio)}" target="_blank" rel="noopener">📋 Ver cardápio</a>` : ""}
      ${mapa ? `<a class="btn secundario" href="${mapa}" target="_blank" rel="noopener">🗺️ Como chegar</a>` : ""}
    </div>` : ""}

    <div class="bloco">
      <p>${esc(p.descricao)}</p>
      <dl class="dados">
        ${comercio && p.endereco ? `<dt>Endereço</dt><dd>${esc(p.endereco)}</dd>` : `<dt>Atende em</dt><dd>${p.bairros.map(esc).join(", ")}</dd>`}
        <dt>Horário</dt><dd>${esc(p.horario)}</dd>
        ${anos === null ? "" : `<dt>Experiência</dt><dd>${anos > 0 ? `${anos} ano${anos > 1 ? "s" : ""} ${comercio ? "na cidade" : "de profissão"}` : "Começando agora"}</dd>`}
      </dl>
    </div>

    <div class="bloco">
      <div class="bloco-titulo">
        <h3>O que os vizinhos dizem</h3>
        <button class="btn pequeno" onclick="abrirIndicacao('${p.id}')">+ Indicar</button>
      </div>
      ${p.indicacoes.length ? p.indicacoes.map(i => `
        <div class="indicacao">
          <div class="indicacao-topo">${estrelas(i.nota)} <span class="autor">${esc(i.autor)}</span></div>
          <p>${esc(i.texto)}</p>
        </div>`).join("") : `<p class="suave">Ninguém indicou ainda. Já contratou? Seja o primeiro.</p>`}
    </div>

    <button class="btn secundario largo" onclick="compartilharProf('${p.id}')">Mandar esse contato para alguém</button>
  </main>`;
}

function telaCidade() {
  return `
  ${topo("Escolha a cidade")}
  <main class="conteudo">
    <div class="lista">
      ${CIDADES.map(c => c.ativa ? `
        <button class="cartao cidade-opcao ${c.id === estado.cidade ? "is-destaque" : ""}" onclick="escolherCidade('${c.id}')">
          <div class="cartao-info"><div class="cartao-nome">📍 ${esc(c.nome)}</div></div>
          <div class="seta">${c.id === estado.cidade ? "✔" : "›"}</div>
        </button>` : `
        <div class="cartao desativado">
          <div class="cartao-info"><div class="cartao-nome">📍 ${esc(c.nome)}</div><div class="cartao-cat">Em breve</div></div>
        </div>`).join("")}
    </div>
    <p class="suave centro">Quer o Chama o Parça na sua cidade? Avise a gente.</p>
  </main>`;
}

function telaCadastro() {
  const bairros = BAIRROS[estado.cidade] || [];
  return `
  ${topo("Cadastre seu serviço")}
  <main class="conteudo">
    <div class="bloco destaque-info">
      <b>Grátis para aparecer.</b> Os clientes chamam você direto no WhatsApp. Você nunca paga por cliente.
      <br/><span class="suave">Quer aparecer no topo? Existe o Destaque por R$ 29,90/mês (os 3 primeiros meses são grátis).</span>
    </div>
    <form class="form" onsubmit="enviarCadastro(event)">
      <label>Seu nome ou nome do negócio<input name="nome" required maxlength="50" placeholder="Ex.: Seu Valdir Encanador" /></label>
      <label>O que você faz
        <select name="categoria" required>
          <option value="">Escolha…</option>
          <optgroup label="Serviços para casa">${CATEGORIAS.filter(c => c.grupo === "casa").map(c => `<option value="${c.id}">${c.icone} ${esc(c.nome)}</option>`).join("")}</optgroup>
          <optgroup label="Comer e beber">${CATEGORIAS.filter(c => c.grupo === "comer").map(c => `<option value="${c.id}">${c.icone} ${esc(c.nome)}</option>`).join("")}</optgroup>
        </select>
      </label>
      <label>WhatsApp<input name="whatsapp" required inputmode="tel" placeholder="(48) 9 0000-0000" /></label>
      <fieldset>
        <legend>Bairros que você atende</legend>
        <div class="checks">
          ${bairros.map(b => `<label class="check"><input type="checkbox" name="bairros" value="${esc(b)}" /> ${esc(b)}</label>`).join("")}
        </div>
      </fieldset>
      <label>Horário<input name="horario" required maxlength="40" placeholder="Ex.: Seg a sáb, 8h às 18h" /></label>
      <label>Desde que ano trabalha nisso?<input name="desde" type="number" min="1960" max="${new Date().getFullYear()}" placeholder="Ex.: 2015" /></label>
      <label>Conte em poucas palavras o que você faz<textarea name="descricao" required maxlength="200" rows="3" placeholder="Ex.: Vazamento, caixa d'água e desentupimento."></textarea></label>
      <button class="btn principal largo">Enviar cadastro</button>
      <p class="suave centro">A gente confere cada cadastro antes de aparecer no app, para evitar golpe.</p>
    </form>
  </main>`;
}

function telaAdmin() {
  const pendentes = LS.get("cp_cadastros", []);
  const cliques = LS.get("cp_cliques", {});
  const pedidos = LS.get("cp_pedidos", []).slice().reverse();
  const profs = todosProfissionais();
  const ranking = profs.map(p => ({ p, n: cliques[p.id] || 0 })).filter(x => x.n).sort((a, b) => b.n - a.n);
  return `
  ${topo("Painel do dono")}
  <main class="conteudo">
    <h2>Cadastros esperando aprovação (${pendentes.length})</h2>
    ${pendentes.length ? pendentes.map((c, i) => `
      <div class="bloco">
        <b>${esc(c.nome)}</b> · ${categoria(c.categoria).icone} ${esc(categoria(c.categoria).nome)}<br/>
        <span class="suave">WhatsApp ${esc(c.whatsappTexto)} · ${esc(c.bairros.join(", ") || "sem bairro")}</span>
        <p>${esc(c.descricao)}</p>
        <div class="linha-btns">
          <button class="btn pequeno" onclick="aprovar(${i}, false)">Aprovar</button>
          <button class="btn pequeno verde" onclick="aprovar(${i}, true)">Aprovar + Verificado</button>
          <button class="btn pequeno perigo" onclick="recusar(${i})">Recusar</button>
        </div>
      </div>`).join("") : `<p class="suave">Nenhum cadastro novo.</p>`}

    <h2>O que o povo pediu e não achou</h2>
    ${pedidos.length ? `<div class="bloco">${pedidos.map(x => `<div class="linha-ranking"><span>${esc(x.oque)}${x.bairro ? ` <span class="suave">(${esc(x.bairro)})</span>` : ""}${x.contato ? ` <span class="suave">· ${esc(x.contato)}</span>` : ""}</span><span class="suave">${esc(x.origem)}</span></div>`).join("")}</div>` : `<p class="suave">Nenhum pedido ainda.</p>`}
    <p class="suave">É a sua lista de quem cadastrar primeiro.</p>

    <h2>Cliques no WhatsApp (neste aparelho)</h2>
    ${ranking.length ? `<div class="bloco">${ranking.map(x => `<div class="linha-ranking"><span>${esc(x.p.nome)}</span><b>${x.n}</b></div>`).join("")}</div>` : `<p class="suave">Ainda sem cliques.</p>`}
    <p class="suave">Na versão de verdade, esse número é o que você mostra ao profissional para vender o Destaque.</p>

    <button class="btn secundario largo" onclick="zerarDados()">Apagar dados de teste deste aparelho</button>
  </main>`;
}

// ---------- ações ----------

function chamarWhats(id) {
  const p = buscarProf(id);
  const cliques = LS.get("cp_cliques", {});
  cliques[id] = (cliques[id] || 0) + 1;
  LS.set("cp_cliques", cliques);
  const msg = p.tipo === "comercio"
    ? `Oi, ${p.nome}! Vi vocês no Chama o Parça e quero fazer um pedido.`
    : `Oi, ${p.nome}! Te achei no Chama o Parça. Preciso de um orçamento de ${categoria(p.categoria).nome.toLowerCase()}.`;
  if (p.whatsapp.startsWith("55489000")) aviso("Protótipo: o número é de exemplo, então a conversa não vai chegar a ninguém.");
  setTimeout(() => window.open(`https://wa.me/${p.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank"), 700);
}

function abrirIndicacao(id) {
  const p = buscarProf(id);
  abrirModal(`
    <h3>Indicar ${esc(p.nome)}</h3>
    <form class="form" onsubmit="salvarIndicacao(event, '${id}')">
      <div class="nota-escolha" role="radiogroup" aria-label="Nota">
        ${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="nota" value="${n}" ${n === 5 ? "checked" : ""} /><span>★</span></label>`).join("")}
      </div>
      <label>Seu nome e bairro<input name="autor" required maxlength="40" placeholder="Ex.: Maria, Centro" /></label>
      <label>Como foi o serviço?<textarea name="texto" required maxlength="160" rows="3" placeholder="Ex.: Chegou no horário e resolveu."></textarea></label>
      <button class="btn principal largo">Publicar indicação</button>
    </form>`);
}

function salvarIndicacao(e, id) {
  e.preventDefault();
  const f = e.target;
  const extras = LS.get("cp_indicacoes", {});
  extras[id] = [{ autor: f.autor.value.trim(), nota: Number(f.nota.value), texto: f.texto.value.trim() }, ...(extras[id] || [])];
  LS.set("cp_indicacoes", extras);
  fecharModal();
  render();
  aviso("Valeu! Sua indicação ajuda os vizinhos.");
}

function enviarCadastro(e) {
  e.preventDefault();
  const f = e.target;
  const digitos = f.whatsapp.value.replace(/\D/g, "");
  if (digitos.length < 10) { aviso("Confira o número do WhatsApp (com DDD)."); return; }
  const bairros = [...f.querySelectorAll("input[name=bairros]:checked")].map(i => i.value);
  if (!bairros.length) { aviso("Marque pelo menos um bairro."); return; }
  const pend = LS.get("cp_cadastros", []);
  pend.push({
    nome: f.nome.value.trim(), categoria: f.categoria.value, cidade: estado.cidade,
    whatsapp: "55" + digitos, whatsappTexto: f.whatsapp.value.trim(), bairros,
    horario: f.horario.value.trim(), desde: Number(f.desde.value) || new Date().getFullYear(),
    descricao: f.descricao.value.trim(),
  });
  LS.set("cp_cadastros", pend);
  $app.innerHTML = `
    ${topo("Cadastro enviado", false)}
    <main class="conteudo">
      <div class="vazio">
        <div class="vazio-icone">🎉</div>
        <p><b>Recebemos seu cadastro!</b></p>
        <p class="suave">Vamos conferir e avisar você pelo WhatsApp quando seu perfil estiver no ar.</p>
        <a class="btn principal" href="#/">Voltar ao início</a>
        <p class="suave" style="margin-top:24px">Protótipo: para aprovar, abra <a href="#/admin">#/admin</a>.</p>
      </div>
    </main>`;
  window.scrollTo(0, 0);
}

function aprovar(i, verificado) {
  const pend = LS.get("cp_cadastros", []);
  const c = pend.splice(i, 1)[0];
  const aprovados = LS.get("cp_aprovados", []);
  aprovados.push({ ...c, id: "n" + Date.now(), verificado, destaque: false, indicacoes: [] });
  LS.set("cp_aprovados", aprovados);
  LS.set("cp_cadastros", pend);
  render();
  aviso(`${c.nome} já aparece no app.`);
}

function recusar(i) {
  const pend = LS.get("cp_cadastros", []);
  pend.splice(i, 1);
  LS.set("cp_cadastros", pend);
  render();
}

function zerarDados() {
  if (!confirm("Apagar indicações, cadastros e cliques de teste deste aparelho?")) return;
  ["cp_indicacoes", "cp_cadastros", "cp_aprovados", "cp_cliques", "cp_pedidos"].forEach(k => localStorage.removeItem(k));
  render();
  aviso("Dados de teste apagados.");
}

function escolherCidade(id) {
  estado.cidade = id;
  LS.set("cp_cidade", id);
  location.hash = "#/";
}

async function compartilhar(texto) {
  if (navigator.share) {
    try { await navigator.share({ title: "Chama o Parça", text: texto, url: location.origin + location.pathname }); } catch {}
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(texto + " " + location.origin + location.pathname)}`, "_blank");
  }
}

function compartilharApp() {
  compartilhar("Cadastre seu serviço grátis no Chama o Parça e receba clientes no WhatsApp:");
}

function compartilharProf(id) {
  const p = buscarProf(id);
  compartilhar(`Olha esse ${categoria(p.categoria).nome.toLowerCase()} que achei no Chama o Parça: ${p.nome}.`);
}

// ---------- pedir pro Parça (quando não tem o serviço) ----------

function abrirPedido(oQue = "") {
  const bairros = BAIRROS[estado.cidade] || [];
  abrirModal(`
    <div class="pedido-topo"><img src="parca.svg" alt="" width="64" height="70" /><h3>Fala pro Parça do que você precisa</h3></div>
    <form class="form" onsubmit="salvarPedido(event)">
      <label>O que você procura?<input name="oque" required maxlength="80" value="${esc(oQue)}" placeholder="Ex.: pizzaria, eletricista, conserto de geladeira" /></label>
      <label>Bairro
        <select name="bairro"><option value="">Tanto faz</option>${bairros.map(b => `<option>${esc(b)}</option>`).join("")}</select>
      </label>
      <label>Seu WhatsApp (opcional, pra gente te avisar)<input name="contato" inputmode="tel" maxlength="20" placeholder="(48) 9 0000-0000" /></label>
      <button class="btn principal largo">Enviar pedido</button>
    </form>`);
}

function salvarPedido(e) {
  e.preventDefault();
  const f = e.target;
  const lista = LS.get("cp_pedidos", []);
  lista.push({ oque: f.oque.value.trim(), bairro: f.bairro.value, contato: f.contato.value.trim(), origem: "pedido" });
  LS.set("cp_pedidos", lista);
  fecharModal();
  aviso("Pedido anotado! Assim que tiver alguém de confiança, a gente te avisa.");
}

function registrarBuscaVazia(q) {
  if (!q.trim()) return;
  const lista = LS.get("cp_pedidos", []);
  const ultimo = lista[lista.length - 1];
  if (ultimo && ultimo.oque === q && ultimo.origem === "busca") return;
  lista.push({ oque: q, bairro: "", contato: "", origem: "busca" });
  LS.set("cp_pedidos", lista);
}

// ---------- busca por voz ----------

let reconhecendo = null;
function buscarPorVoz(botao) {
  const Reconhecedor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Reconhecedor || !window.isSecureContext) {
    aviso("Este navegador não liberou o microfone aqui. Toque na caixa de busca e use o 🎤 do teclado do celular.");
    botao.form.q.focus();
    return;
  }
  if (reconhecendo) { reconhecendo.stop(); return; }
  const r = new Reconhecedor();
  r.lang = "pt-BR";
  r.interimResults = true;
  r.maxAlternatives = 1;
  reconhecendo = r;
  botao.classList.add("ouvindo");
  botao.form.q.placeholder = "Pode falar… ex.: “preciso de um encanador”";
  let texto = "";
  r.onresult = e => {
    texto = [...e.results].map(x => x[0].transcript).join(" ");
    botao.form.q.value = texto;
  };
  r.onerror = e => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") aviso("Libere o microfone para buscar falando.");
    else if (e.error === "no-speech") aviso("Não ouvi nada. Tente de novo.");
  };
  r.onend = () => {
    reconhecendo = null;
    botao.classList.remove("ouvindo");
    botao.form.q.placeholder = "Do que você precisa? Ex.: encanador";
    const limpo = limparFala(texto);
    if (limpo) location.hash = "#/busca/" + encodeURIComponent(limpo);
  };
  r.start();
}

// Tira as palavras de "conversa" da frase falada: "preciso de um encanador urgente" -> "encanador"
function limparFala(frase) {
  const ignorar = new Set(semAcento("preciso precisando quero queria procuro procurando estou to tô de um uma uns umas do da dos das o a os as pra para por favor alguem alguém que me ajuda arrumar consertar urgente agora hoje aqui em no na meu minha tem algum alguma bom boa chama chamar parça parca e eu").split(/\s+/));
  const palavras = semAcento(frase).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w && !ignorar.has(w));
  return palavras.length ? palavras.join(" ") : frase.trim();
}

// ---------- modal e aviso ----------

function abrirModal(html) {
  const m = document.getElementById("modal");
  m.querySelector(".modal-corpo").innerHTML = html;
  m.hidden = false;
}

function fecharModal() {
  document.getElementById("modal").hidden = true;
}

let avisoTimer;
function aviso(txt) {
  const a = document.getElementById("aviso");
  a.textContent = txt;
  a.classList.add("on");
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => a.classList.remove("on"), 3200);
}

// ---------- rotas ----------

function render() {
  const [caminho, qs] = (location.hash.slice(1) || "/").split("?");
  const params = new URLSearchParams(qs || "");
  const partes = caminho.split("/").filter(Boolean);
  let html;
  switch (partes[0]) {
    case "c": html = telaCategoria(partes[1], params); break;
    case "p": html = telaPerfil(partes[1]); break;
    case "busca": html = telaBusca(decodeURIComponent(partes.slice(1).join("/") || "")); break;
    case "cidade": html = telaCidade(); break;
    case "cadastro": html = telaCadastro(); break;
    case "admin": html = telaAdmin(); break;
    default: html = telaInicio();
  }
  $app.innerHTML = html;
  document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("ativo", a.dataset.rota === (partes[0] || "inicio")));
}

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
document.getElementById("modal").addEventListener("click", e => { if (e.target.id === "modal" || e.target.classList.contains("fechar")) fecharModal(); });
render();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => r.update()).catch(() => {});
  // Quando chega uma versão nova do app, recarrega a página uma vez sozinho.
  // (na primeira visita não recarrega: só quando já havia uma versão antiga controlando a página)
  let recarregou = !navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (recarregou) return;
    recarregou = true;
    location.reload();
  });
}
