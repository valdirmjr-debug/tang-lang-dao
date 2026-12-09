/**
 * Tang Lang Dao: servidor do Portal do Aluno (Google Apps Script)
 *
 * Fica dentro da planilha "Site Tang Lang Dao - Alunos e Hall da Fama"
 * (Extensões > Apps Script). Publique como "App da Web":
 *   Implantar > Nova implantação > App da Web
 *   Executar como: Eu       Quem pode acessar: Qualquer pessoa
 * e cole o endereço gerado (termina em /exec) em assets/portal.js, na variável APPS_SCRIPT.
 *
 * O que ele faz:
 *  - "dados": entrega as abas Alunos, Resultados e Atletas para a Lista de Alunos e o Hall da Fama,
 *    SEM as colunas Login e Senha. Assim a planilha pode ficar privada.
 *  - "login": confere Login e Senha da aba Alunos e abre uma sessão de 10 minutos.
 *  - "grade": entrega as imagens da grade, só da graduação do aluno e das anteriores.
 *    As imagens ficam na pasta do Drive PASTA_GRADES, com nomes como kf-9-1.png (Kung Fu, 9º grau, página 1)
 *    e tc-10-1.png (Tai Chi, 10º grau, página 1).
 */
var ABA_ALUNOS = "Alunos";
var ABAS_PUBLICAS = ["Alunos", "Resultados", "Atletas"];
var COLUNAS_SECRETAS = ["Login", "Senha"];
var PASTA_GRADES = "Tang Lang Dao - Grades (privado)";
var MINUTOS_SESSAO = 10;
var MAX_TENTATIVAS = 8;

function doGet() {
  return saida({ ok: true, servico: "Tang Lang Dao - Portal do Aluno" });
}

function doPost(e) {
  var p = {};
  try { p = JSON.parse(e.postData.contents); } catch (x) { return saida({ ok: false, erro: "pedido" }); }
  try {
    if (p.acao === "dados") return saida(dados());
    if (p.acao === "login") return saida(entrar(p.login, p.senha));
    if (p.acao === "grade") return saida(grade(p.token, p.m, p.g));
    if (p.acao === "sair") { CacheService.getScriptCache().remove("t:" + p.token); return saida({ ok: true }); }
    return saida({ ok: false, erro: "acao" });
  } catch (x) {
    return saida({ ok: false, erro: "servidor" });
  }
}

function saida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function texto(v) { return String(v == null ? "" : v).trim(); }
function minusculo(v) { return texto(v).toLowerCase(); }

function lerAba(nome) {
  var aba = SpreadsheetApp.getActive().getSheetByName(nome);
  if (!aba) return [];
  var v = aba.getDataRange().getDisplayValues();
  var cab = (v.shift() || []).map(texto);
  return v.filter(function (r) { return r.some(function (x) { return texto(x); }); }).map(function (r) {
    var o = {}; cab.forEach(function (h, i) { if (h) o[h] = texto(r[i]); }); return o;
  });
}

function dados() {
  var abas = {};
  ABAS_PUBLICAS.forEach(function (nome) {
    abas[nome] = lerAba(nome).map(function (o) {
      COLUNAS_SECRETAS.forEach(function (c) { delete o[c]; });
      return o;
    });
  });
  return { ok: true, abas: abas };
}

function entrar(login, senha) {
  var cache = CacheService.getScriptCache();
  var chave = "f:" + minusculo(login);
  var falhas = Number(cache.get(chave) || 0);
  if (falhas >= MAX_TENTATIVAS) return { ok: false, erro: "bloqueado" };
  var aluno = lerAba(ABA_ALUNOS).filter(function (a) { return minusculo(a["Login"]) && minusculo(a["Login"]) === minusculo(login); })[0];
  if (!aluno) { Utilities.sleep(500); return { ok: false, erro: "login" }; }
  /* senha vazia na planilha nunca abre o acesso */
  if (!texto(aluno["Senha"]) || texto(aluno["Senha"]) !== texto(senha)) {
    cache.put(chave, String(falhas + 1), 15 * 60);
    Utilities.sleep(500);
    return { ok: false, erro: "senha" };
  }
  if (/^inativ/i.test(aluno["Situação"] || "")) return { ok: false, erro: "inativo" };
  cache.remove(chave);
  var u = { nome: aluno["Nome"], kf: parseInt(aluno["Grau Kung Fu"], 10) || null, tc: parseInt(aluno["Grau Tai Chi"], 10) || null };
  var token = Utilities.getUuid();
  cache.put("t:" + token, JSON.stringify(u), MINUTOS_SESSAO * 60);
  return { ok: true, token: token, nome: u.nome, kf: u.kf, tc: u.tc };
}

function grade(token, m, g) {
  var cache = CacheService.getScriptCache();
  var j = cache.get("t:" + token);
  if (!j) return { ok: false, erro: "sessao" };
  cache.put("t:" + token, j, MINUTOS_SESSAO * 60);
  var u = JSON.parse(j);
  g = parseInt(g, 10);
  if ((m !== "kf" && m !== "tc") || !u[m]) return { ok: false, erro: "modalidade" };
  var topo = m === "kf" ? 9 : 10;
  /* o aluno vê a sua graduação e as anteriores (números maiores) */
  if (!(g <= topo && g >= u[m])) return { ok: false, erro: "bloqueado" };
  var pastas = DriveApp.getFoldersByName(PASTA_GRADES);
  if (!pastas.hasNext()) return { ok: false, erro: "pasta" };
  var pasta = pastas.next(), imagens = [];
  for (var n = 1; n <= 6; n++) {
    var it = pasta.getFilesByName(m + "-" + g + "-" + n + ".png");
    if (!it.hasNext()) break;
    imagens.push(Utilities.base64Encode(it.next().getBlob().getBytes()));
  }
  return { ok: true, imagens: imagens };
}
