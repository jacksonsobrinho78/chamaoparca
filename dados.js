// Camada de dados do Chama o Parça.
// Dois modos:
//  - "nuvem": tudo fica no Supabase (o app de verdade).
//  - "demo":  dados de exemplo (data.js) e o que a pessoa faz fica só no aparelho.
// Para ver a demonstração mesmo com o banco ligado, abra o site com ?demo no endereço.

const LS = {
  get(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const CFG = window.CONFIG || {};
const MODO = CFG.supabaseUrl && CFG.supabaseKey && !new URLSearchParams(location.search).has("demo")
  ? "nuvem" : "demo";
// Se a biblioteca do banco não carregou (sem internet), sb fica vazio e o app usa a última lista guardada.
const sb = MODO === "nuvem" && window.supabase
  ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, detectSessionInUrl: true, flowType: "pkce" } })
  : null;

const CAMPOS = "id,tipo,nome,categoria,cidade,bairros,whatsapp,horario,desde,descricao,endereco,cardapio,verificado,destaque";

const Dados = {
  modo: MODO,
  cache: [],

  // ---------- leitura pública ----------

  async carregar(cidade) {
    if (MODO === "demo") {
      const aprovados = LS.get("cp_aprovados", []);
      const extras = LS.get("cp_indicacoes", {});
      this.cache = [...PROFISSIONAIS, ...aprovados]
        .filter(p => p.cidade === cidade)
        .map(p => ({ ...p, indicacoes: [...(extras[p.id] || []), ...(p.indicacoes || [])] }));
      return;
    }
    // Mostra na hora a última lista guardada, e atualiza em seguida.
    const chave = "cp_cache_" + cidade;
    if (!this.cache.length) this.cache = LS.get(chave, []);
    if (!sb) throw new Error("Sem conexão com o banco");
    const { data: profs, error } = await sb.from("profissionais").select(CAMPOS)
      .eq("cidade", cidade).eq("status", "aprovado");
    if (error) throw error;
    const ids = profs.map(p => p.id);
    let inds = [];
    if (ids.length) {
      const r = await sb.from("indicacoes").select("profissional_id,autor,nota,texto,criado_em")
        .in("profissional_id", ids).order("criado_em", { ascending: false });
      if (r.error) throw r.error;
      inds = r.data;
    }
    this.cache = profs.map(p => ({ ...p, bairros: p.bairros || [], indicacoes: inds.filter(i => i.profissional_id === p.id) }));
    LS.set(chave, this.cache);
  },

  lista() { return this.cache; },

  // ---------- ações públicas ----------

  async indicar(id, ind) {
    if (MODO === "demo") {
      const extras = LS.get("cp_indicacoes", {});
      extras[id] = [ind, ...(extras[id] || [])];
      LS.set("cp_indicacoes", extras);
    } else {
      const { error } = await sb.from("indicacoes").insert({ profissional_id: id, ...ind });
      if (error) throw error;
    }
    const p = this.cache.find(x => x.id === id);
    if (p) p.indicacoes = [ind, ...p.indicacoes];
  },

  async cadastrar(c) {
    if (MODO === "demo") {
      const pend = LS.get("cp_cadastros", []);
      pend.push({ ...c, id: "n" + Date.now() });
      LS.set("cp_cadastros", pend);
      return;
    }
    const { error } = await sb.from("profissionais").insert({ ...c, status: "pendente" });
    if (error) throw error;
  },

  async pedir(p) {
    if (MODO === "demo") {
      const lista = LS.get("cp_pedidos", []);
      lista.push({ ...p, criado_em: new Date().toISOString() });
      LS.set("cp_pedidos", lista);
      return;
    }
    const { error } = await sb.from("pedidos").insert(p);
    if (error) throw error;
  },

  clicar(id) {
    if (MODO === "demo") {
      const c = LS.get("cp_cliques", {});
      c[id] = (c[id] || 0) + 1;
      LS.set("cp_cliques", c);
      return;
    }
    if (sb) sb.from("cliques").insert({ profissional_id: id }).then(() => {}, () => {});
  },

  // ---------- painel do dono ----------

  async sessao() {
    if (MODO === "demo") return { logado: true, admin: true, email: "demonstração" };
    if (!sb) throw new Error("Sem conexão com o banco");
    const { data } = await sb.auth.getSession();
    const s = data.session;
    if (!s) return { logado: false };
    const { data: admin } = await sb.rpc("e_admin");
    return { logado: true, admin: !!admin, email: s.user.email };
  },

  // Login sem senha: manda um link para o e-mail. O link volta para o site com ?admin=1 e abre o painel.
  async entrar(email) {
    if (!sb) throw new Error("Sem conexão com o banco");
    const { error } = await sb.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: location.origin + location.pathname + "?admin=1", shouldCreateUser: true },
    });
    if (error) throw error;
  },

  async sair() { if (sb) await sb.auth.signOut(); },

  async painel(cidade) {
    if (MODO === "demo") {
      const cl = LS.get("cp_cliques", {});
      return {
        pendentes: LS.get("cp_cadastros", []),
        noAr: LS.get("cp_aprovados", []),
        pedidos: LS.get("cp_pedidos", []).slice().reverse(),
        cliques: cl,
      };
    }
    const [pend, noAr, ped, cli] = await Promise.all([
      sb.from("profissionais").select(CAMPOS + ",criado_em").eq("status", "pendente").order("criado_em"),
      sb.from("profissionais").select(CAMPOS).eq("status", "aprovado").eq("cidade", cidade).order("nome"),
      sb.from("pedidos").select("*").eq("cidade", cidade).order("criado_em", { ascending: false }).limit(200),
      sb.from("cliques").select("profissional_id").limit(10000),
    ]);
    for (const r of [pend, noAr, ped, cli]) if (r.error) throw r.error;
    const cliques = {};
    cli.data.forEach(c => { cliques[c.profissional_id] = (cliques[c.profissional_id] || 0) + 1; });
    return { pendentes: pend.data, noAr: noAr.data, pedidos: ped.data, cliques };
  },

  async aprovar(id, verificado) {
    if (MODO === "demo") {
      const pend = LS.get("cp_cadastros", []);
      const i = pend.findIndex(c => c.id === id);
      const [c] = pend.splice(i, 1);
      const aprovados = LS.get("cp_aprovados", []);
      aprovados.push({ ...c, verificado, destaque: false, indicacoes: [] });
      LS.set("cp_aprovados", aprovados);
      LS.set("cp_cadastros", pend);
      return;
    }
    const { error } = await sb.from("profissionais").update({ status: "aprovado", verificado }).eq("id", id);
    if (error) throw error;
  },

  async recusar(id) {
    if (MODO === "demo") {
      LS.set("cp_cadastros", LS.get("cp_cadastros", []).filter(c => c.id !== id));
      LS.set("cp_aprovados", LS.get("cp_aprovados", []).filter(c => c.id !== id));
      return;
    }
    const { error } = await sb.from("profissionais").update({ status: "recusado" }).eq("id", id);
    if (error) throw error;
  },

  async alternar(id, campo, valor) {
    if (MODO === "demo") {
      LS.set("cp_aprovados", LS.get("cp_aprovados", []).map(c => c.id === id ? { ...c, [campo]: valor } : c));
      return;
    }
    const { error } = await sb.from("profissionais").update({ [campo]: valor }).eq("id", id);
    if (error) throw error;
  },

  zerarDemo() {
    ["cp_indicacoes", "cp_cadastros", "cp_aprovados", "cp_cliques", "cp_pedidos"].forEach(k => localStorage.removeItem(k));
  },
};
