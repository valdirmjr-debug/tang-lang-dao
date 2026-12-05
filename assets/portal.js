/* Portal do Aluno: lista de alunos, hall da fama e o acesso às aulas */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FAIXAS = {
    10: ["Pré-Faixa", "Sem faixa", ""], 9: ["Faixa Branca", "第九级 - 白丝带"], 8: ["Faixa Amarela", "第八级 - 黄丝带"], 7: ["Faixa Laranja", "第七级 - 橙丝带"],
    6: ["Faixa Verde", "第六级 - 绿丝带"], 5: ["Faixa Azul", "第五级 - 蓝丝带"], 4: ["Faixa Roxa", "第四级 - 紫丝带"], 3: ["Faixa Marrom", "第三级 - 棕丝带"],
    2: ["Faixa Vermelha", "第二级 - 红丝带"], 1: ["Faixa Preta", "第一级 - 黑丝带"]
  };
  function nomeGrau(g) { return g + (g === 10 ? "ª" : "º") + " grau, " + FAIXAS[g][0]; }

  /* ---------------- De onde vêm os dados ----------------
     1. O "app da web" do Google Apps Script ligado à planilha (endereço abaixo). Ele entrega a lista
        de alunos e o hall da fama SEM as colunas Login e Senha, confere o login e entrega as grades.
     2. Se o endereço estiver vazio ou não responder: a leitura pública da planilha (só funciona
        enquanto a planilha estiver compartilhada como leitura).
     3. Por último, os dados salvos em dados-alunos.js e dados-hall.js.
     Veja PORTAL.md e apps-script/Codigo.gs. */
  var APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbwAZ4pGHsNXSWuatGSq-nLPx0B6Xo8SBMNXQR3bsTOrfaUEa3LLDEckoPk_yih-0vUlwA/exec";
  var PLANILHA = "13XxGbYrXXgeMCqHQd-lh7T8QWEN1amcudW_s0VZ86bw";

  function comPrazo(ms) { var ctl = window.AbortController ? new AbortController() : null; return { sinal: ctl ? ctl.signal : undefined, t: ctl && setTimeout(function () { ctl.abort(); }, ms) }; }
  /* POST com corpo text/plain: o navegador não faz a consulta prévia (CORS) que o Apps Script não aceita */
  function servidor(dados, ms) {
    if (!APPS_SCRIPT) return Promise.reject(new Error("sem-servidor"));
    var p = comPrazo(ms || 15000);
    return fetch(APPS_SCRIPT, { method: "POST", body: JSON.stringify(dados), headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: p.sinal, cache: "no-store" })
      .then(function (r) { if (p.t) clearTimeout(p.t); if (!r.ok) throw new Error("http"); return r.json(); });
  }
  function csv(txt) {
    var linhas = [], l = [], c = "", q = false;
    for (var i = 0; i < txt.length; i++) {
      var ch = txt[i];
      if (q) { if (ch === '"') { if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === ",") { l.push(c); c = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && txt[i + 1] === "\n") i++; l.push(c); linhas.push(l); l = []; c = ""; }
      else c += ch;
    }
    if (c || l.length) { l.push(c); linhas.push(l); }
    var cab = (linhas.shift() || []).map(function (h) { return h.trim(); });
    return linhas.filter(function (r) { return r.some(function (v) { return v.trim(); }); }).map(function (r) { var o = {}; cab.forEach(function (h, k) { o[h] = (r[k] || "").trim(); }); return o; });
  }
  function abaPublica(nome) {
    var p = comPrazo(5000);
    return fetch("https://docs.google.com/spreadsheets/d/" + PLANILHA + "/gviz/tq?tqx=out:csv&headers=1&sheet=" + encodeURIComponent(nome), { cache: "no-store", signal: p.sinal })
      .then(function (r) { if (p.t) clearTimeout(p.t); if (!r.ok) throw 0; return r.text(); })
      .then(function (txt) { if (/^\s*</.test(txt)) throw 0; return csv(txt); });
  }
  /* devolve { Alunos: [...], Resultados: [...], Atletas: [...] } com as abas pedidas */
  function planilha(abas) {
    return servidor({ acao: "dados" }, 8000).then(function (d) { if (!d || !d.ok) throw 0; return d.abas; })
      .catch(function () { return Promise.all(abas.map(abaPublica)).then(function (r) { var o = {}; abas.forEach(function (a, i) { o[a] = r[i]; }); return o; }); });
  }
  function num(v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }

  /* ---------------- Lista de alunos ---------------- */
  var lista = $("#lista-alunos");
  if (lista && window.TLD_ALUNOS) {
    lista.setAttribute("aria-busy", "true");
    planilha(["Alunos"]).then(function (d) {
      var al = (d.Alunos || []).filter(function (r) { return r["Nome"]; }).map(function (r) {
        return { n: r["Nome"], kf: num(r["Grau Kung Fu"]) || null, tc: num(r["Grau Tai Chi"]) || null, a: !/^inativ/i.test(r["Situação"] || ""), d: /^s/i.test(r["Discípulo?"] || "") };
      });
      if (!al.length) throw 0;
      iniciaAlunos({ alunos: al, auto: true });
    }).catch(function () { iniciaAlunos(window.TLD_ALUNOS); });
  }
  function iniciaAlunos(D) {
    lista.removeAttribute("aria-busy");
    var sit = "todos", mod = "todas", busca = "", ordem = "nome";
    var alunos = D.alunos.slice();
    $("#atualizado-alunos").textContent = D.auto ? "Lista atualizada automaticamente." : "Lista atualizada em " + D.atualizado + ".";
    function faixa(g, rot) {
      var s = el("span", "tabuleta__faixa");
      var f = el("span", "faixa faixa--" + g); f.setAttribute("aria-hidden", "true"); s.appendChild(f);
      s.appendChild(el("span", null, rot + ": " + g + (g === 10 ? "ª" : "º") + " grau"));
      return s;
    }
    function semAcento(t) { return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
    /* graduação usada na ordem: a da modalidade filtrada, ou a mais alta das duas (1º grau é a mais alta) */
    function grau(a) {
      if (mod === "kf") return a.kf || 11; if (mod === "tc") return a.tc || 11;
      return Math.min(a.kf || 11, a.tc || 11);
    }
    function ordena() {
      var porNome = function (a, b) { return a.n.localeCompare(b.n, "pt-BR"); };
      alunos.sort(function (a, b) {
        if (ordem === "cresc") return grau(b) - grau(a) || porNome(a, b);
        if (ordem === "decr") return grau(a) - grau(b) || porNome(a, b);
        return porNome(a, b);
      });
    }
    function desenhaLista() {
      ordena();
      lista.textContent = "";
      var q = semAcento(busca.trim()), n = 0, i = 0;
      alunos.forEach(function (a) {
        if (sit === "ativos" && !a.a) return; if (sit === "inativos" && a.a) return;
        if (mod === "kf" && !a.kf) return; if (mod === "tc" && !a.tc) return;
        if (q && semAcento(a.n).indexOf(q) < 0) return;
        var li = el("li", "tabuleta" + (a.a ? "" : " tabuleta--inativo"));
        li.style.setProperty("--i", i++);
        var nome = el("span", "tabuleta__nome", a.n);
        if (a.d) { var st = el("span", "estrela tabuleta__estrela", "★"); st.title = "Discípulo oficial do Shifu Caio Petrelis"; st.setAttribute("role", "img"); st.setAttribute("aria-label", "Discípulo oficial do Shifu Caio Petrelis"); nome.appendChild(st); }
        li.appendChild(nome);
        var g = el("span", "tabuleta__graus");
        if (a.kf) g.appendChild(faixa(a.kf, "Kung Fu"));
        if (a.tc) g.appendChild(faixa(a.tc, "Tai Chi"));
        li.appendChild(g);
        li.appendChild(el("span", "tabuleta__sit", a.a ? "Ativo" : "Inativo"));
        lista.appendChild(li); n++;
      });
      var ativos = alunos.filter(function (a) { return a.a; }).length;
      $("#contagem-alunos").textContent = n === alunos.length ? alunos.length + " alunos, " + ativos + " ativos" : n + (n === 1 ? " aluno encontrado" : " alunos encontrados");
      if (!n) lista.appendChild(el("li", "tabuletas__vazio", "Nenhum nome encontrado."));
    }
    function grupo(attr, fn) { $$("[" + attr + "]").forEach(function (b, _, t) { b.addEventListener("click", function () { t.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); fn(b.getAttribute(attr)); desenhaLista(); }); }); }
    grupo("data-sit", function (v) { sit = v; });
    grupo("data-mod", function (v) { mod = v; });
    grupo("data-ordem", function (v) { ordem = v; });
    $("#busca-aluno").addEventListener("input", function (e) { busca = e.target.value; desenhaLista(); });
    desenhaLista();
  }

  /* ---------------- Hall da fama ---------------- */
  var LIGAS = ["CBAMC", "CBKW", "CIKOBAM", "FPKF", "LBKF", "LNKF"];
  var lAtletas = $("#atletas");
  if (lAtletas && window.TLD_HALL) {
    planilha(["Resultados", "Atletas"]).then(function (d) {
      var ev = (d.Resultados || []).filter(function (e) { return e["Atleta"] && e["Evento"]; }).map(function (e) { return { e: e["Evento"], l: e["Liga"], n: e["Atleta"], c: e["Categoria"], p: e["Posição"] }; });
      if (!ev.length) throw 0;
      var at = {};
      (d.Atletas || []).forEach(function (a) { if (a["Atleta"]) at[a["Atleta"]] = { n: a["Atleta"], mu: num(a["Municipal"]), es: num(a["Estadual"]), na: num(a["Nacional"]), in: num(a["Internacional"]), ou: 0, pr: 0, br: 0 }; });
      ev.forEach(function (e) {
        var a = at[e.n] || (at[e.n] = { n: e.n, mu: 0, es: 0, na: 0, in: 0, ou: 0, pr: 0, br: 0 });
        var p = (e.p || "").toLowerCase(); if (p === "ouro") a.ou++; else if (p === "prata") a.pr++; else if (p === "bronze") a.br++;
      });
      iniciaHall({ atletas: Object.keys(at).map(function (k) { return at[k]; }), eventos: ev });
    }).catch(function () { iniciaHall(window.TLD_HALL); });
  }
  function iniciaHall(HF) {
    var atl = HF.atletas.slice().sort(function (a, b) { return b.ou - a.ou || b.pr - a.pr || b.br - a.br || (b.mu + b.es + b.na + b.in) - (a.mu + a.es + a.na + a.in); });
    var tot = { ou: 0, pr: 0, br: 0 }; atl.forEach(function (a) { tot.ou += a.ou; tot.pr += a.pr; tot.br += a.br; });
    var placar = $("#placar");
    [["ou", "Ouro"], ["pr", "Prata"], ["br", "Bronze"]].forEach(function (m) {
      var li = el("li", "placar__item placar__item--" + m[0]); li.appendChild(el("b", null, tot[m[0]])); li.appendChild(el("span", null, m[1])); placar.appendChild(li);
    });
    /* varal de medalhas: uma para cada medalha conquistada */
    var NS = "http://www.w3.org/2000/svg", varal = $("#varal"), meds = [];
    atl.forEach(function (a) { for (var i = 0; i < a.ou; i++) meds.push("ou"); for (i = 0; i < a.pr; i++) meds.push("pr"); for (i = 0; i < a.br; i++) meds.push("br"); });
    meds.sort(function (a, b) { return "oupbr".indexOf(a) - "oupbr".indexOf(b); });
    var corda = document.createElementNS(NS, "path"); corda.setAttribute("d", "M0 20Q600 92 1200 20"); corda.setAttribute("class", "varal__corda"); varal.appendChild(corda);
    var nM = meds.length;
    meds.forEach(function (m, i) {
      var x = 60 + (1080 * i) / Math.max(1, nM - 1), t = x / 1200, y = (1 - t) * (1 - t) * 20 + 2 * (1 - t) * t * 92 + t * t * 20;
      var g = document.createElementNS(NS, "g"); g.setAttribute("class", "medalha medalha--" + m); g.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
      g.style.setProperty("--d", (i * .13).toFixed(2) + "s");
      var fita = document.createElementNS(NS, "path"); fita.setAttribute("d", "M-7 0L-4 46H4L7 0Z"); fita.setAttribute("class", "medalha__fita");
      var disco = document.createElementNS(NS, "circle"); disco.setAttribute("cy", "60"); disco.setAttribute("r", "16"); disco.setAttribute("class", "medalha__disco");
      var aro = document.createElementNS(NS, "circle"); aro.setAttribute("cy", "60"); aro.setAttribute("r", "10"); aro.setAttribute("class", "medalha__aro");
      var bal = document.createElementNS(NS, "g"); bal.setAttribute("class", "medalha__balanca");
      bal.appendChild(fita); bal.appendChild(disco); bal.appendChild(aro); g.appendChild(bal); varal.appendChild(g);
    });
    /* atletas no tablado */
    atl.forEach(function (a, i) {
      var li = el("li", "atleta" + (i < 3 ? " atleta--podio" : ""));
      li.appendChild(el("span", "atleta__pos", i + 1 + "º"));
      li.appendChild(el("h3", "atleta__nome", a.n));
      var md = el("p", "atleta__medalhas");
      [["ou", "ouro"], ["pr", "prata"], ["br", "bronze"]].forEach(function (m) {
        if (!a[m[0]]) return; var s = el("span", "chip chip--" + m[0], a[m[0]] + " " + m[1] + (a[m[0]] > 1 ? "s" : "")); md.appendChild(s);
      });
      if (!md.childNodes.length) md.appendChild(el("span", "chip", "Participação"));
      li.appendChild(md);
      var comp = el("dl", "atleta__comp");
      [["mu", "Municipal"], ["es", "Estadual"], ["na", "Nacional"], ["in", "Internacional"]].forEach(function (c) { var d = el("div"); d.appendChild(el("dt", null, c[1])); d.appendChild(el("dd", null, a[c[0]])); comp.appendChild(d); });
      li.appendChild(el("p", "atleta__rot", "Competições*¹"));
      li.appendChild(comp);
      lAtletas.appendChild(li);
    });
    /* tabela de resultados */
    var fA = $("#f-atleta"), fL = $("#f-liga"), fM = $("#f-medalha"), corpo = $("#tabela-resultados");
    var nomes = []; HF.eventos.forEach(function (e) { if (nomes.indexOf(e.n) < 0) nomes.push(e.n); });
    nomes.sort(function (a, b) { return a.localeCompare(b, "pt-BR"); }).forEach(function (n) { var o = el("option", null, n); o.value = n; fA.appendChild(o); });
    var ligas = LIGAS.slice(); HF.eventos.forEach(function (e) { if (e.l && ligas.indexOf(e.l) < 0) ligas.push(e.l); });
    ligas.sort().forEach(function (n) { var o = el("option", null, n); o.value = n; fL.appendChild(o); });
    function medalha(p) { return p === "Ouro" || p === "Prata" || p === "Bronze" ? p : "demais"; }
    function tabela() {
      corpo.textContent = ""; var n = 0;
      HF.eventos.forEach(function (e) {
        if (fA.value && e.n !== fA.value) return; if (fL.value && e.l !== fL.value) return; if (fM && fM.value && medalha(e.p) !== fM.value) return;
        var tr = el("tr");
        [e.e, e.l, e.n, e.c].forEach(function (v) { tr.appendChild(el("td", null, v)); });
        var tdp = el("td"), cls = e.p === "Ouro" ? "ou" : e.p === "Prata" ? "pr" : e.p === "Bronze" ? "br" : "";
        tdp.appendChild(el("span", "chip" + (cls ? " chip--" + cls : ""), e.p)); tr.appendChild(tdp);
        corpo.appendChild(tr); n++;
      });
      if (!n) { var tr = el("tr"), td = el("td", null, "Nenhum resultado com esses filtros."); td.colSpan = 5; tr.appendChild(td); corpo.appendChild(tr); }
    }
    [fA, fL, fM].forEach(function (s) { if (s) s.addEventListener("change", tabela); }); tabela();
    if (calmo) document.documentElement.classList.add("calmo");
  }

  /* ---------------- Acesso às aulas ---------------- */
  var AREA = document.body.dataset.area;
  if (!AREA) return;
  var SESSAO = "tld-sessao", INATIVO_MS = 10 * 60 * 1000;
  function sessao() { try { var s = JSON.parse(sessionStorage.getItem(SESSAO)); if (s && s.token && Date.now() - s.ult < INATIVO_MS) return s; sessionStorage.removeItem(SESSAO); } catch (e) {} return null; }
  function salvaSessao(s) { try { sessionStorage.setItem(SESSAO, JSON.stringify(s)); } catch (e) {} }
  function sair(motivo) {
    var s = null; try { s = JSON.parse(sessionStorage.getItem(SESSAO)); sessionStorage.removeItem(SESSAO); } catch (e) {}
    if (s && s.token) servidor({ acao: "sair", token: s.token }, 3000).catch(function () {});
    location.href = "aulas.html" + (motivo ? "?saiu=" + motivo : "");
  }
  /* 10 minutos sem atividade: desconecta */
  function vigia() {
    var s = sessao(); if (!s) { sair("expirou"); return null; }
    function mexeu() { var x = sessao(); if (!x) return sair("expirou"); x.ult = Date.now(); salvaSessao(x); }
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach(function (ev) { addEventListener(ev, mexeu, { passive: true }); });
    setInterval(function () { if (!sessao()) sair("expirou"); }, 15000);
    var bS = $("#sair"); if (bS) bS.addEventListener("click", function () { sair(""); });
    return s;
  }

  if (AREA === "login") {
    var aviso = $("#aviso-login"), q = new URLSearchParams(location.search), bE = $("#entrar");
    if (q.get("saiu") === "expirou") aviso.textContent = "Sua sessão foi encerrada após 10 minutos sem atividade. Entre de novo.";
    if (sessao()) { location.href = "aulas-modalidade.html"; return; }
    if (!APPS_SCRIPT) aviso.textContent = "O acesso às aulas ainda está sendo configurado. Em breve você poderá entrar por aqui.";
    $("#form-login").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!APPS_SCRIPT) return;
      var login = $("#login").value.trim(), senha = $("#senha").value;
      aviso.textContent = "Conferindo…"; bE.disabled = true;
      servidor({ acao: "login", login: login, senha: senha }).then(function (r) {
        bE.disabled = false;
        if (r && r.ok) {
          salvaSessao({ token: r.token, nome: r.nome, kf: r.kf || null, tc: r.tc || null, ult: Date.now() });
          location.href = "aulas-modalidade.html"; return;
        }
        var erro = r && r.erro;
        if (erro === "login") { aviso.textContent = "O nome de usuário está errado. Tente novamente ou solicite ajuda ao professor."; $("#login").select(); }
        else if (erro === "senha") { aviso.textContent = "A senha está errada. Tente novamente ou solicite ajuda ao professor."; $("#senha").select(); }
        else if (erro === "inativo") aviso.textContent = "Seu cadastro está inativo. Fale com o professor para reativar o acesso.";
        else if (erro === "bloqueado") aviso.textContent = "Muitas tentativas com senha errada. Aguarde 15 minutos ou solicite ajuda ao professor.";
        else aviso.textContent = "Não foi possível entrar agora. Tente de novo em instantes.";
      }).catch(function () { bE.disabled = false; aviso.textContent = "Não foi possível falar com o servidor. Verifique sua internet e tente de novo."; });
    });
    return;
  }

  var S = vigia(); if (!S) return;
  $$("[data-nome-aluno]").forEach(function (e) { e.textContent = S.nome; });

  if (AREA === "modalidade") {
    [["kf", "Kung Fu"], ["tc", "Tai Chi"]].forEach(function (m) {
      var b = $("#mod-" + m[0]), g = S[m[0]];
      if (g) { b.href = "aulas-grade.html?m=" + m[0]; $(".mod__grau", b).textContent = "Sua graduação: " + nomeGrau(g); }
      else { b.removeAttribute("href"); b.setAttribute("aria-disabled", "true"); b.classList.add("mod--off"); $(".mod__grau", b).textContent = "Você não está matriculado nesta modalidade."; }
    });
  }

  if (AREA === "grade") {
    var m = new URLSearchParams(location.search).get("m");
    if (m !== "kf" && m !== "tc") m = S.kf ? "kf" : "tc";
    if (!S[m]) { location.href = "aulas-modalidade.html"; return; }
    /* Kung Fu começa na Faixa Branca (9º grau); Tai Chi na Pré-Faixa (10º grau). O aluno vê a sua graduação e as anteriores. */
    var meu = S[m], topo = m === "kf" ? 9 : 10, cacheImg = {};
    $("#t-modalidade").textContent = m === "kf" ? "Kung Fu" : "Tai Chi";
    var cascata = $("#cascata"), atual = null;
    for (var g = topo; g >= 1; g--) {
      (function (g) {
        var li = el("li", "grau"), pode = g >= meu, b = el("button", "grau__btn");
        b.type = "button";
        var f = el("span", "faixa faixa--" + g); f.setAttribute("aria-hidden", "true"); b.appendChild(f);
        b.appendChild(el("span", "grau__nome", nomeGrau(g)));
        if (FAIXAS[g][1] && g !== 10) { var z = el("span", "zh grau__zh", FAIXAS[g][1]); z.lang = "zh"; b.appendChild(z); }
        if (!pode) { b.disabled = true; b.appendChild(el("span", "grau__tranca", "Bloqueado")); }
        else b.addEventListener("click", function () { abre(g, true); });
        li.appendChild(b); cascata.appendChild(li);
      })(g);
    }
    var telas = $("#grade-telas"), vazio = $("#grade-vazia"), carregando = $("#grade-carregando"), titulo = $("#grade-titulo"), ant = $("#grade-ant"), prox = $("#grade-prox"), folha = $("#folha");
    function abre(g, rola) {
      atual = g;
      $$(".grau__btn", cascata).forEach(function (b, i) { b.setAttribute("aria-current", topo - i === g ? "true" : "false"); });
      titulo.textContent = nomeGrau(g) + (FAIXAS[g][1] && g !== 10 ? " (" + FAIXAS[g][1] + ")" : "");
      ant.hidden = g === topo;
      prox.hidden = !(g - 1 >= 1 && g - 1 >= meu);
      folha.hidden = false;
      if (!calmo) { folha.classList.remove("vira"); void folha.offsetWidth; folha.classList.add("vira"); }
      telas.textContent = ""; vazio.hidden = true; carregando.hidden = false; $("#grade-info").textContent = "";
      carrega(g).then(function (imgs) { if (atual !== g) return; carregando.hidden = true; desenhaGrade(imgs); })
        .catch(function (erro) { if (atual !== g) return; carregando.hidden = true; if (erro && erro.message === "sessao") return sair("expirou"); vazio.hidden = false; });
      if (rola) folha.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "start" });
    }
    function carrega(g) {
      if (cacheImg[g]) return Promise.resolve(cacheImg[g]);
      var s = sessao(); if (!s) return Promise.reject(new Error("sessao"));
      return servidor({ acao: "grade", token: s.token, m: m, g: g }, 30000).then(function (r) {
        if (!r || !r.ok) throw new Error(r && r.erro === "sessao" ? "sessao" : "falhou");
        return Promise.all(r.imagens.map(function (b64) { return new Promise(function (ok, falha) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = falha; im.src = "data:image/png;base64," + b64; }); }));
      }).then(function (imgs) { if (!imgs.length) throw new Error("vazia"); cacheImg[g] = imgs; return imgs; });
    }
    ant.addEventListener("click", function () { if (atual < topo) abre(atual + 1, true); });
    prox.addEventListener("click", function () { if (atual - 1 >= meu) abre(atual - 1, true); });
    /* cada página da grade vira um canvas com marca d'água: não dá para selecionar, arrastar ou salvar como imagem pelo menu */
    function desenhaGrade(imgs) {
      telas.textContent = "";
      var W = Math.min(telas.clientWidth || telas.parentElement.clientWidth, 1100), Dp = Math.min(devicePixelRatio || 1, 2);
      imgs.forEach(function (im, i) {
        var H = Math.round(W * im.naturalHeight / im.naturalWidth), cv = el("canvas", "grade-pagina"), c = cv.getContext("2d");
        cv.width = Math.round(W * Dp); cv.height = Math.round(H * Dp); cv.style.width = W + "px"; cv.style.height = H + "px";
        cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Grade de " + nomeGrau(atual) + ", página " + (i + 1) + " de " + imgs.length + ".");
        c.setTransform(Dp, 0, 0, Dp, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(im, 0, 0, W, H);
        c.save(); c.globalAlpha = .08; c.fillStyle = "#2A332E"; c.font = "700 " + (W < 560 ? 16 : 22) + "px 'Albert Sans', sans-serif"; c.translate(W / 2, H / 2); c.rotate(-.5);
        for (var yy = -H; yy < H; yy += 110) for (var xx = -W; xx < W; xx += 400) c.fillText(S.nome + " · Tang Lang Dao", xx, yy);
        c.restore();
        telas.appendChild(cv);
      });
      $("#grade-info").textContent = imgs.length > 1 ? imgs.length + " páginas." : "";
    }
    addEventListener("resize", function () { if (atual && cacheImg[atual]) desenhaGrade(cacheImg[atual]); });
    /* bloqueios contra cópia (não impedem foto da tela) */
    var area = $(".aula");
    ["copy", "cut", "contextmenu", "dragstart", "selectstart"].forEach(function (ev) { area.addEventListener(ev, function (e) { e.preventDefault(); }); });
    addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && /^[cpsua]$/i.test(e.key)) e.preventDefault(); });
    abre(meu, false);
  }
})();
