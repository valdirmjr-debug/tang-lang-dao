/* Tang Lang Dao: o louva-a-deus, os 12 Principios e a arvore */
(function () {
  document.documentElement.classList.add("js");
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function trava(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ---------- Menu e barra ---------- */
  var nav = $(".nav"), menu = $(".nav__menu"), heroi = $(".heroi"), zap = $(".zap");
  if (menu) menu.addEventListener("click", function () {
    var a = nav.classList.toggle("aberto");
    menu.setAttribute("aria-expanded", a);
    menu.textContent = a ? "Fechar" : "Menu";
  });
  /* submenus: abrem ao passar o mouse (CSS) ou ao clicar na seta */
  function fechaSubs(exceto) { $$(".nav__grupo.aberto").forEach(function (g) { if (g !== exceto) { g.classList.remove("aberto"); $(".nav__abre", g).setAttribute("aria-expanded", "false"); } }); }
  $$(".nav__abre").forEach(function (b) {
    b.addEventListener("click", function () { var g = b.parentElement, a = !g.classList.contains("aberto"); fechaSubs(g); g.classList.toggle("aberto", a); b.setAttribute("aria-expanded", a); });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nav__grupo")) fechaSubs(null); });
  addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var g = $(".nav__grupo.aberto"); if (g) { fechaSubs(null); $(".nav__abre", g).focus(); return; }
    if (nav.classList.contains("aberto")) { menu.click(); menu.focus(); }
  });
  function rolou() {
    var lim = 40;
    nav.classList.toggle("solido", scrollY > lim);
    zap.classList.toggle("visivel", scrollY > (heroi ? heroi.offsetHeight * .7 : 120));
  }
  addEventListener("scroll", rolou, { passive: true }); addEventListener("resize", rolou); rolou();

  /* ---------- Aberto ou fechado, no horario de Sao Paulo ---------- */
  var T = [1020, 1260], M = [480, 720];
  var HOR = { 1: [T], 2: [M, T], 3: [M, T], 4: [M, T], 5: [T], 6: [M] };
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function hora(m) { var h = Math.floor(m / 60), r = m % 60; return h + "h" + (r ? (r < 10 ? "0" : "") + r : ""); }
  function agora() {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), m: +p.hour * 60 + +p.minute };
  }
  function status() {
    var a = agora(), hoje = HOR[a.d] || [], txt = null, ab = false, i;
    for (i = 0; i < hoje.length; i++) if (a.m >= hoje[i][0] && a.m < hoje[i][1]) { txt = "Aberto agora, até as " + hora(hoje[i][1]); ab = true; }
    if (!txt) for (i = 0; i < hoje.length; i++) if (a.m < hoje[i][0]) { txt = "Abre hoje às " + hora(hoje[i][0]); break; }
    if (!txt) { var d = (a.d + 1) % 7; while (!HOR[d]) d = (d + 1) % 7; txt = "Abre " + (d === (a.d + 1) % 7 ? "amanhã" : DIAS[d]) + " às " + hora(HOR[d][0][0]); }
    $$("[data-status]").forEach(function (e) { e.textContent = txt; e.classList.toggle("aberto", ab); });
    $$(".grade tr").forEach(function (t) { Array.prototype.forEach.call(t.cells, function (cel, i) { cel.classList.toggle("hoje", i > 0 && i === a.d); }); });
  }
  status(); setInterval(status, 60000);

  /* ---------- Trajetoria: leva o foco para a mensagem ---------- */
  $$(".trajetoria[data-modalidade]").forEach(function (sec) {
    var cta = $(".cta-caminho", sec), mod = sec.dataset.modalidade;
    if (cta) $$(".caminho", sec).forEach(function (b, _, todos) {
      b.addEventListener("click", function () {
        todos.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        var f = b.dataset.foco;
        cta.href = "https://wa.me/5511951577456?text=" + encodeURIComponent("Olá! Vi o site do Instituto Tang Lang Dao e tenho interesse em treinar " + mod + " com foco em " + f + ".");
        cta.querySelector("span").textContent = "Conversar sobre " + f;
      });
    });
  });

  /* ---------- O louva-a-deus ---------- */
  function ik(a, L1, L2, alvo, lado) {
    var dx = alvo.x - a.x, dy = alvo.y - a.y, d = Math.hypot(dx, dy) || 1, dc = trava(d, Math.abs(L1 - L2) + 2, L1 + L2 - 2);
    var base = Math.atan2(dy, dx), cosA = (L1 * L1 + dc * dc - L2 * L2) / (2 * L1 * dc), al = Math.acos(trava(cosA, -1, 1));
    var j = { x: a.x + Math.cos(base + lado * al) * L1, y: a.y + Math.sin(base + lado * al) * L1 };
    return { j: j, p: { x: a.x + dx / d * dc, y: a.y + dy / d * dc } };
  }
  /* As patas só abrem de -120° a +120°, medidos a partir da horizontal à esquerda (a frente do louva-deus).
     Fora desse leque a garra virava do avesso; o alvo é trazido para a borda do leque. */
  var ABERTURA = 120 * Math.PI / 180;
  function anguloFrente(s, p) { var a = Math.atan2(p.y - s.y, p.x - s.x) - Math.PI; return Math.atan2(Math.sin(a), Math.cos(a)); }
  function naAbertura(s, p) {
    var a = anguloFrente(s, p);
    if (Math.abs(a) <= ABERTURA) return { x: p.x, y: p.y };
    var r = Math.hypot(p.x - s.x, p.y - s.y), b = Math.PI + (a > 0 ? ABERTURA : -ABERTURA);
    return { x: s.x + Math.cos(b) * r, y: s.y + Math.sin(b) * r };
  }
  function Mantis(cv, op) {
    var c = cv.getContext("2d"), W = 0, H = 0, D = 1, an = { x: 0, y: 0, s: 1 };
    var t = 0, hip = 0, hipV = 0, inc = 0, cab = -2.4, olho = { x: -260, y: -330 };
    var quad = {};
    var mao = { x: -148, y: -247, vx: 0, vy: 0 }, mao2 = { x: -138, y: -237, vx: 0, vy: 0 };
    var fila = [], passo = null, rastro = [], traco = [], cor = op.cor, parado = false;
    var HIPY = -150, N_L = 178, FEM = 122, TIB = 86, COX = 66;
    function tam() {
      D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D); an = op.ancora(W, H);
      if (parado) desenha();
    }
    new ResizeObserver(tam).observe(cv); tam();
    function ombro(hx, ang) {
      var bx = hx, by = HIPY, nx = bx + Math.cos(ang) * N_L, ny = by + Math.sin(ang) * N_L;
      return { b: { x: bx, y: by }, n: { x: nx, y: ny }, s: { x: mix(bx, nx, .76), y: mix(by, ny, .76) } };
    }
    function membro(a, b, w1, w2, cor2) {
      var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      c.fillStyle = cor2; c.beginPath();
      c.moveTo(a.x + nx * w1, a.y + ny * w1);
      c.quadraticCurveTo((a.x + b.x) / 2 + nx * (w1 + w2) * .62, (a.y + b.y) / 2 + ny * (w1 + w2) * .62, b.x + nx * w2, b.y + ny * w2);
      c.lineTo(b.x - nx * w2, b.y - ny * w2);
      c.quadraticCurveTo((a.x + b.x) / 2 - nx * (w1 + w2) * .62, (a.y + b.y) / 2 - ny * (w1 + w2) * .62, a.x - nx * w1, a.y - ny * w1);
      c.closePath(); c.fill();
      c.beginPath(); c.arc(a.x, a.y, w1, 0, 7); c.fill();
      c.beginPath(); c.arc(b.x, b.y, w2, 0, 7); c.fill();
    }
    function espinhos(a, b, n, h, lado, cor2) {
      var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy * lado, ny = ux * lado, i;
      c.fillStyle = cor2;
      for (i = 0; i < n; i++) {
        var f = (i + 1) / (n + 1), px = a.x + dx * f, py = a.y + dy * f, g = 7 - i * .4, alt = h * (i % 2 ? .62 : 1);
        c.beginPath(); c.moveTo(px - ux * 4 + nx * g * .4, py - uy * 4 + ny * g * .4); c.lineTo(px + ux * 4 + nx * g * .4, py + uy * 4 + ny * g * .4); c.lineTo(px + ux * 5 + nx * (g + alt), py + uy * 5 + ny * (g + alt)); c.closePath(); c.fill();
      }
    }
    function perna(a, pe, L1, L2, lado, w, cor2) {
      var k = ik(a, L1, L2, pe, lado);
      membro(a, k.j, w, w * .55, cor2); membro(k.j, k.p, w * .55, w * .34, cor2); membro(k.p, { x: k.p.x + (pe.x < a.x ? -15 : 15), y: k.p.y + 1 }, w * .34, w * .2, cor2);
    }
    function pata(s, tgt, cor2, corE, lado) {
      var alvo = naAbertura(s, tgt), dir = Math.atan2(alvo.y - s.y, alvo.x - s.x);
      var ext = trava(Math.hypot(alvo.x - s.x, alvo.y - s.y) / 200, 0, 1);
      var repouso = 2.05, ang = mix(repouso, dir < 0 ? dir + Math.PI * 2 : dir, ext * ext * .75);
      var co = { x: s.x + Math.cos(ang) * COX, y: s.y + Math.sin(ang) * COX };
      var k = ik(co, FEM, TIB, alvo, lado);
      membro(s, co, 15, 10, cor2);
      espinhos(co, k.j, 6, 15, -lado, corE);
      membro(co, k.j, 10, 13, cor2);
      espinhos(k.j, k.p, 5, 10, -lado, corE);
      membro(k.j, k.p, 9, 3, cor2);
      var ux = k.p.x - k.j.x, uy = k.p.y - k.j.y, d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
      c.strokeStyle = corE; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(k.p.x, k.p.y); c.quadraticCurveTo(k.p.x + ux * 14, k.p.y + uy * 14, k.p.x + ux * 12 - uy * lado * 12, k.p.y + uy * 12 + ux * lado * 12); c.stroke();
      return { co: co, j: k.j, p: k.p };
    }
    function desenha() {
      an = op.ancora(W, H); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      var s = an.s;
      if (op.galho !== false) {
        var gy = an.y + 2 * s, grad = c.createLinearGradient(0, gy, 0, gy + 14 * s);
        grad.addColorStop(0, cor.galho ? cor.galho[0] : "#2B2B2B"); grad.addColorStop(1, cor.galho ? cor.galho[1] : "#0E0E0E");
        c.fillStyle = grad; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.lineTo(W, gy + 9 * s); c.bezierCurveTo(W * .7, gy + 16 * s, W * .3, gy + 6 * s, 0, gy + 13 * s); c.closePath(); c.fill();
      }
      c.translate(an.x, an.y); c.scale(s, s);
      if (op.planta) op.planta(c, t);
      var res = Math.sin(t * 1.5), hx = hip;
      var ang = -2.0 + inc + res * .012, o = ombro(hx, ang);
      var B = { x: hx, y: HIPY + res * 1.2 };
      var escuro = cor.esc, base = cor.base, clara = cor.luz;

      /* pernas do lado de la */
      perna({ x: hx - 22, y: HIPY + 6 }, { x: -92, y: 4 }, 92, 104, 1, 5, escuro);
      perna({ x: hx + 26, y: HIPY + 10 }, { x: 150, y: 4 }, 130, 142, -1, 6, escuro);
      pata(o.s, { x: mao2.x, y: mao2.y }, escuro, cor.maisEsc, 1);

      /* rastro */
      rastro.forEach(function (r) {
        var a = trava(1 - r.i / r.v, 0, 1);
        c.globalAlpha = a * .3; c.strokeStyle = cor.rastro; c.lineCap = "round";
        c.lineWidth = 11; c.beginPath(); c.moveTo(r.co.x, r.co.y); c.lineTo(r.j.x, r.j.y); c.stroke();
        c.lineWidth = 8; c.beginPath(); c.moveTo(r.j.x, r.j.y); c.lineTo(r.p.x, r.p.y); c.stroke();
      });
      c.globalAlpha = 1;
      /* abdomen e asas */
      var cauda = { x: B.x + 262, y: B.y + 58 + res * 2 };
      var gb = c.createLinearGradient(B.x, B.y - 40, B.x, B.y + 70);
      gb.addColorStop(0, clara); gb.addColorStop(.55, base); gb.addColorStop(1, escuro);
      c.fillStyle = gb; c.beginPath(); c.moveTo(B.x - 8, B.y - 6);
      c.bezierCurveTo(B.x + 70, B.y - 44, B.x + 200, B.y - 26, cauda.x, cauda.y);
      c.bezierCurveTo(B.x + 214, B.y + 70, B.x + 86, B.y + 62, B.x - 8, B.y + 16); c.closePath(); c.fill();
      c.fillStyle = cor.asa; c.beginPath(); c.moveTo(B.x + 4, B.y - 14);
      c.bezierCurveTo(B.x + 86, B.y - 44, B.x + 214, B.y - 22, cauda.x + 26, cauda.y + 2);
      c.bezierCurveTo(B.x + 206, B.y + 28, B.x + 92, B.y + 16, B.x + 4, B.y - 14); c.closePath(); c.fill();
      c.strokeStyle = cor.veia; c.lineWidth = 1.6; c.lineCap = "round";
      [[.18, -6], [.34, -11], [.5, -9], [.66, -4], [.8, 3]].forEach(function (v) {
        var vx = B.x + 8 + v[0] * 250; c.beginPath(); c.moveTo(B.x + 10, B.y - 11); c.quadraticCurveTo(vx - 40, B.y - 24 + v[1], vx + 24, B.y + 6 + v[0] * 44); c.stroke();
      });

      /* pernas de ca */
      perna({ x: hx - 16, y: HIPY + 12 }, { x: -44, y: 4 }, 86, 104, 1, 6.5, clara);
      perna({ x: hx + 30, y: HIPY + 26 }, { x: 196, y: 4 }, 118, 138, -1, 6, base);

      /* pescoco */
      var gn = c.createLinearGradient(o.b.x - 20, o.b.y, o.n.x + 20, o.n.y);
      gn.addColorStop(0, base); gn.addColorStop(1, clara);
      membro(o.b, o.n, 24, 12, gn);
      var dn = { x: (o.b.x + o.n.x) / 2 + 9, y: (o.b.y + o.n.y) / 2 + 3 };
      c.strokeStyle = cor.brilho; c.lineWidth = 3.4; c.beginPath(); c.moveTo(o.b.x + 18, o.b.y - 8); c.quadraticCurveTo(dn.x + 10, dn.y, o.n.x + 10, o.n.y + 4); c.stroke();

      /* cabeca */
      c.save(); c.translate(o.n.x, o.n.y - 6); c.rotate(cab - Math.PI);
      var sw = Math.sin(t * 2.3) * 6, sw2 = Math.sin(t * 1.9 + 1) * 7;
      c.strokeStyle = cor.esc; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-8, -12); c.bezierCurveTo(-48, -62, -70, -92 + sw, -128, -96 + sw); c.stroke();
      c.beginPath(); c.moveTo(-2, -16); c.bezierCurveTo(-30, -72, -46, -110 + sw2, -92, -128 + sw2); c.stroke();
      var gc = c.createLinearGradient(0, -28, 0, 28); gc.addColorStop(0, clara); gc.addColorStop(1, base);
      c.fillStyle = gc; c.beginPath(); c.moveTo(-38, 8); c.quadraticCurveTo(-14, -12, 8, -30); c.quadraticCurveTo(24, -20, 18, 2); c.quadraticCurveTo(22, 24, 6, 30); c.quadraticCurveTo(-14, 22, -38, 8); c.closePath(); c.fill();
      c.fillStyle = cor.maisEsc; c.beginPath(); c.moveTo(-38, 8); c.lineTo(-48, 15); c.lineTo(-30, 16); c.closePath(); c.fill();
      c.fillStyle = cor.olho; c.beginPath(); c.ellipse(6, -15, 11, 10, -.5, 0, 7); c.fill();
      c.fillStyle = cor.pupila; c.beginPath(); c.arc(3, -15, 3.6, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(5, -18, 1.8, 0, 7); c.fill();
      c.restore();

      /* presa */
      if (op.presa && op.presa.viva) cigarra(c, op.presa, t);

      if (traco.length > 1) {
        c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = cor.traco || cor.rastro;
        for (var ti = 1; ti < traco.length; ti++) {
          var q = traco[ti], pq = traco[ti - 1];
          c.globalAlpha = trava(4 - q.i, 0, 1); c.lineWidth = 7 + 15 * (ti / traco.length);
          c.beginPath(); c.moveTo(pq.x, pq.y); c.lineTo(q.x, q.y); c.stroke();
        }
        c.globalAlpha = 1;
      }
      /* pata de ca */
      var gp = c.createLinearGradient(o.s.x - 120, o.s.y - 100, o.s.x + 40, o.s.y + 80);
      gp.addColorStop(0, clara); gp.addColorStop(1, base);
      var P = pata(o.s, { x: mao.x, y: mao.y }, gp, cor.maisEsc, 1);
      quad.Q = P; quad.s = o.s; quad.n = o.n;
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function passoMola(m, alvo, k, dt) {
      var am = 2 * Math.sqrt(k);
      m.vx += (k * (alvo.x - m.x) - am * m.vx) * dt; m.vy += (k * (alvo.y - m.y) - am * m.vy) * dt;
      m.x += m.vx * dt; m.y += m.vy * dt;
    }
    var api = {
      local: function (px, py) { return { x: (px - an.x) / an.s, y: (py - an.y) / an.s }; },
      get ombro() { return quad.s || { x: -80, y: -280 }; },
      get mao() { return mao; },
      get ocupado() { return !!passo || fila.length > 0; },
      olhar: function (p) { olho = p; },
      golpe: function (pts, op2) { fila = pts.slice(); passo = null; traco = (op2 && op2.manter) ? traco : []; },
      apagar: function () { traco = []; rastro = []; },
      passo: function (dt) {
        t += dt;
        var s = quad.s || { x: -80, y: -280 }, alvo, k = 40, alvoHip = 0, n = quad.n || { x: -80, y: -320 };
        if (!passo && fila.length) { passo = fila.shift(); passo.r = passo.d; }
        if (passo) {
          passo.r -= dt;
          alvo = { x: s.x + passo.x, y: s.y + passo.y }; k = passo.k || 900; alvoHip = passo.h || 0;
          if (passo.r <= 0) { if (passo.fim) passo.fim(); passo = null; }
        } else alvo = { x: s.x - 112, y: s.y + 50 + Math.sin(t * 1.5) * 2 };
        var v0 = Math.hypot(mao.vx, mao.vy);
        passoMola(mao, alvo, k, dt);
        var a2 = passo ? { x: alvo.x + 26, y: alvo.y + 22 } : { x: s.x - 100, y: s.y + 60 };
        passoMola(mao2, a2, passo ? k * .55 : 34, dt);
        hipV += (120 * (alvoHip - hip) - 22 * hipV) * dt; hip += hipV * dt;
        var alvoAng = trava((olho.x - n.x) / 900, -.28, .28) + (passo ? -.04 : 0) + (passo && passo.i ? passo.i : 0);
        inc += (alvoAng * .6 - inc) * Math.min(1, dt * 5);
        var ac = Math.atan2(olho.y - n.y, olho.x - n.x); if (ac > 0) ac -= Math.PI * 2;
        ac = trava(ac, -Math.PI - .95, -Math.PI + .75); cab += (ac - cab) * Math.min(1, dt * 7);
        if (passo && passo.r2 && quad.Q) rastro.push({ co: { x: quad.Q.co.x, y: quad.Q.co.y }, j: { x: quad.Q.j.x, y: quad.Q.j.y }, p: { x: quad.Q.p.x, y: quad.Q.p.y }, i: 0, v: .5 });
        rastro.forEach(function (r) { r.i += dt; }); rastro = rastro.filter(function (r) { return r.i < r.v; });
        if (op.traco && passo && quad.Q) traco.push({ x: quad.Q.p.x, y: quad.Q.p.y, i: 0 });
        traco.forEach(function (q) { q.i += dt; }); traco = traco.filter(function (q) { return q.i < 4; });
        if (traco.length > 240) traco.shift();
      },
      desenha: desenha,
      imediato: function () { parado = true; for (var i = 0; i < 90; i++) api.passo(1 / 60); desenha(); }
    };
    return api;
  }

  /* A cigarra: corpo largo, olho saltado e asas longas e transparentes, vista de lado */
  function cigarra(c, pr, t) {
    var bate = Math.sin(t * 62) * .32;
    c.save(); c.translate(pr.x, pr.y); c.rotate(pr.a || 0); c.scale((pr.lado || 1) * 1.55, 1.55);
    function asa(ang, L, larg, cor2) {
      c.save(); c.translate(-2, -6); c.rotate(ang);
      c.fillStyle = cor2; c.strokeStyle = "#4B5A4C"; c.lineWidth = .9;
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * .3, -larg, L * .8, -larg * 1.05, L, -larg * .1); c.bezierCurveTo(L * .86, larg * .5, L * .3, larg * .5, 0, 0); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = .6; c.beginPath();
      [.42, .62, .82].forEach(function (f) { c.moveTo(0, 0); c.quadraticCurveTo(L * f * .6, -larg * .72, L * f, -larg * (.75 - f * .5)); });
      c.moveTo(L * .34, -larg * .5); c.lineTo(L * .4, larg * .22); c.moveTo(L * .62, -larg * .62); c.lineTo(L * .66, larg * .2);
      c.stroke(); c.restore();
    }
    asa(-.5 - bate * .8, 44, 12, "rgba(226,238,226,.5)");
    c.fillStyle = "#2E3A2C"; c.beginPath(); c.moveTo(-8, -8); c.bezierCurveTo(12, -11, 28, -6, 36, 3); c.bezierCurveTo(26, 9, 8, 10, -8, 7); c.closePath(); c.fill();
    c.strokeStyle = "#7E8D5F"; c.lineWidth = 1; c.beginPath();
    [6, 13, 20, 27].forEach(function (x) { c.moveTo(x, -8 + x * .17); c.quadraticCurveTo(x + 2, 0, x, 8 - x * .1); });
    c.stroke();
    c.fillStyle = "#4C6340"; c.beginPath(); c.ellipse(-5, -1, 10, 9, 0, 0, 7); c.fill();
    c.fillStyle = "#3A4A34"; c.beginPath(); c.ellipse(-15, 0, 6.5, 7.5, 0, 0, 7); c.fill();
    c.fillStyle = "#C45A2A"; c.beginPath(); c.arc(-18, -5, 3.3, 0, 7); c.fill();
    c.fillStyle = "#F7EFD9"; c.beginPath(); c.arc(-19, -6, 1, 0, 7); c.fill();
    c.strokeStyle = "#2E3A2C"; c.lineWidth = 1.3; c.lineCap = "round"; c.beginPath(); c.moveTo(-10, 6); c.lineTo(-14, 12); c.moveTo(-4, 7); c.lineTo(-6, 13); c.moveTo(3, 7); c.lineTo(5, 13); c.stroke();
    asa(-.12 + bate, 54, 13, "rgba(236,244,234,.62)");
    c.restore();
  }

  /* A planta em que o louva-a-deus se apoia: desenhada nas medidas dele */
  var FOLHAS = [
    [-286, -30, 96, -2.75, 15, "#5F9A5C"], [-250, -18, 104, 2.92, 16, "#4B8650"], [-196, 8, 66, 2.6, 12, "#6FA66A"],
    [-128, 16, 46, 2.3, 9, "#4B8650"], [-30, 18, 42, 2.0, 8, "#5F9A5C"], [76, 18, 42, 1.2, 8, "#4B8650"],
    [182, 18, 58, .7, 10, "#6FA66A"], [262, 16, 128, -.5, 20, "#5F9A5C"], [318, 60, 138, .3, 21, "#4B8650"],
    [344, 112, 150, -.32, 22, "#6FA66A"], [384, 210, 150, .55, 22, "#5F9A5C"], [392, 170, 142, 2.95, 20, "#4B8650"]
  ];
  function bez(a, b, e, f, u) { var m = 1 - u; return m * m * m * a + 3 * m * m * u * b + 3 * m * u * u * e + u * u * u * f; }
  var CAULE = (function () {
    var p = [], u;
    for (u = 0; u <= 1; u += .05) p.push([bez(470, 438, 410, 250, u), bez(620, 280, 22, 13, u), lerpW(21, 15, u)]);
    p.push([-110, 13, 11]);
    for (u = .1; u <= 1; u += .1) p.push([bez(-110, -180, -240, -300, u), bez(13, 12, -6, -34, u), lerpW(11, 3, u)]);
    function lerpW(a, b, q) { return a + (b - a) * q; }
    return p;
  })();
  function planta(c, t) {
    c.lineCap = "round";
    FOLHAS.forEach(function (f, i) {
      var a = f[3] + Math.sin(t * .9 + i * 1.7) * .035, ex = f[0] + Math.cos(a) * f[2], ey = f[1] + Math.sin(a) * f[2], mx = (f[0] + ex) / 2, my = (f[1] + ey) / 2, nx = -Math.sin(a) * f[4], ny = Math.cos(a) * f[4];
      c.fillStyle = f[5]; c.beginPath(); c.moveTo(f[0], f[1]); c.quadraticCurveTo(mx + nx, my + ny, ex, ey); c.quadraticCurveTo(mx - nx, my - ny, f[0], f[1]); c.fill();
      c.strokeStyle = "rgba(226,240,204,.55)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(f[0], f[1]); c.lineTo(ex, ey); c.stroke();
    });
    for (var i = 1; i < CAULE.length; i++) { var a = CAULE[i - 1], b = CAULE[i]; c.strokeStyle = "#4F7A45"; c.lineWidth = (a[2] + b[2]) / 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    for (i = 1; i < CAULE.length; i++) { a = CAULE[i - 1]; b = CAULE[i]; c.strokeStyle = "#8DB277"; c.lineWidth = Math.max(1, a[2] * .2); c.beginPath(); c.moveTo(a[0], a[1] - a[2] * .22); c.lineTo(b[0], b[1] - b[2] * .22); c.stroke(); }
    c.fillStyle = "#3D6337"; [[230, 13], [70, 13], [-70, 13]].forEach(function (n) { c.fillRect(n[0] - 2, n[1] - 8, 4, 16); });
  }

  /* O templo chinês ao fundo: o pagode é o mesmo traço do logo do instituto */
  var PAGODE = "M281 25L281 24.5L282.1 26L282.5 34L283.5 38L291 47.8L303 59.4L310 63.5L315 65.3L320 66.5L325 66.9L333 66.5L333.8 67L332.4 71L328.3 77L325 80.2L320 83.5L316.1 88L316 104L318 105.3L326 107.5L330 107.9L342 107.5L342.5 108L340.4 113L336 119.5L331 124.4L326 127.6L321.7 132L321.6 149L322 149.4L327 150L339 153.4L343 153.7L345 154.3L356 154.4L361 153.4L361.6 154L358.3 162L353.5 169L346 176.3L340.3 180L334.5 186L333.8 187L333.9 194L333.4 196L332 197.2L329.8 198L329.8 221L330.5 222L333 222.1L333.9 223L334 226.3L335 227.1L336 227L337.1 228L337.2 232L340.3 233L340 240.8L339 241.3L307 241.3L223 241.3L222.5 240L222.5 233L223 232.4L225 232.5L225.8 232L225.7 228L227 227L228.1 227L228.7 226L229 222.4L232 222.2L232.7 221L232.7 198L230 196.5L228.7 194L228.5 186L222 179.5L217 176.4L214.2 174L208.6 168L204.6 162L201.2 154L202 153.5L207 154.4L218 154.3L220 153.7L224 153.4L236 149.9L240 149.5L241 149L240.8 132L237 127.6L232 124.5L226.5 119L222.5 113L220.5 108L221 107.5L233 107.9L237 107.5L246 104.7L246.8 104L246.8 88L243 83.6L238 80.4L234.6 77L231.7 73L228.8 67L230 66.5L238 66.9L243 66.5L248 65.2L255 62.4L261 58.5L270 49.9L274.3 45L279.3 38L280.1 36ZM253 89.8L252 90L251.6 91L251.6 102L252 102.8L261 103.1L262.2 102L262 90.6L261 89.8ZM269 89.8L268 91L268 102L268.8 103L278 103.2L278.5 102L278.3 90ZM285 89.8L284.5 91L284.8 103L294 103.2L294.6 102L294.3 90ZM301 89.8L300.5 91L300.5 102L300.9 103L310 103.1L311 102.9L311.4 102L311.4 91L311 90ZM247 134.6L246.6 135L246.7 147L247 148L248 148.3L258.6 148L259.1 147L259.1 135L258 134.4ZM266 134.8L265.8 147L266.3 148L267 148.3L277.8 148L278.2 147L278.2 135L277 134.4L267 134.4ZM285 134.8L284.9 147L286 148.3L296 148.3L297 147.9L297.3 135L296 134.4L286 134.4ZM304 134.9L304 147L305 148.3L316 148L316.3 135L315 134.4L305 134.4ZM243 197.4L242.4 198L242.4 221L242.7 222L258 222.2L259.1 221L259 198L258 197.4ZM269 197.4L268.4 198L268.4 221L268.8 222L294 222.2L294.6 221L294.6 198L294 197.4ZM304 198L304 221L304.6 222L320 222.2L320.5 221L320.5 198L320 197.4L305 197.4Z";
  function FundoHeroi(cv) {
    var c = cv.getContext("2d"), W = 0, H = 0, D = 1, tela = document.createElement("canvas"), g = {};
    function crista(k, base, amp, sem, cor) {
      k.fillStyle = cor; k.beginPath(); k.moveTo(0, H);
      for (var x = 0; x <= W + 8; x += 8) k.lineTo(x, base + (Math.sin(x * .0052 + sem) * .55 + Math.sin(x * .013 + sem * 2.3) * .3 + Math.sin(x * .031 + sem * 4.1) * .15) * amp);
      k.lineTo(W, H); k.closePath(); k.fill();
    }
    function salao(k, x, y, l, a) {
      k.fillStyle = "#C2876B"; k.fillRect(x - l / 2, y - a, l, a);
      k.fillStyle = "#94624F"; for (var i = 1; i < 5; i++) k.fillRect(x - l / 2 + l * i / 5 - a * .03, y - a, a * .06, a);
      k.fillStyle = "#EFD9A8"; k.fillRect(x - l * .08, y - a * .68, l * .16, a * .68);
      var b = l * .62, tp = y - a - a * .72;
      k.fillStyle = "#68766F"; k.beginPath(); k.moveTo(x - b - l * .06, y - a * 1.1); k.quadraticCurveTo(x - b * .78, y - a * .92, x - b * .55, tp + a * .3); k.lineTo(x + b * .55, tp + a * .3); k.quadraticCurveTo(x + b * .78, y - a * .92, x + b + l * .06, y - a * 1.1); k.lineTo(x + b * .92, y - a * .86); k.lineTo(x - b * .92, y - a * .86); k.closePath(); k.fill();
      k.fillRect(x - b * .58, tp + a * .22, b * 1.16, a * .1);
    }
    function monta() {
      D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = tela.width = Math.round(W * D); cv.height = tela.height = Math.round(H * D);
      var k = tela.getContext("2d"), estreito = W < 700; k.setTransform(D, 0, 0, D, 0, 0);
      var ceu = k.createLinearGradient(0, 0, 0, H); ceu.addColorStop(0, "#F8F1E3"); ceu.addColorStop(.55, "#F6E7D2"); ceu.addColorStop(1, "#EFE3CF");
      k.fillStyle = ceu; k.fillRect(0, 0, W, H);
      var px = W * (estreito ? .76 : .78), py = H * (estreito ? .58 : .69), e = H * (estreito ? .29 : .56) / 217;
      g = { px: px, py: py, e: e };
      k.fillStyle = "rgba(233,160,106,.5)"; k.beginPath(); k.arc(px, py - 118 * e, 92 * e, 0, 7); k.fill();
      crista(k, H * .5, H * .1, 1.3, "#DDDFD0");
      crista(k, H * .6, H * .07, 4.1, "#CDD6C4");
      /* colina do templo */
      k.fillStyle = "#BFCDB2"; k.beginPath(); k.moveTo(0, H);
      for (var x = 0; x <= W + 8; x += 8) { var d = (x - px) / (W * .3); k.lineTo(x, py + 4 + H * .1 * (1 - Math.exp(-d * d)) ); }
      k.lineTo(W, H); k.closePath(); k.fill();
      /* salões laterais */
      salao(k, px - 88 * e, py + 2, 74 * e, 19 * e); salao(k, px + 88 * e, py + 2, 74 * e, 19 * e);
      /* pagode */
      k.save(); k.translate(px - 281 * e, py - 241 * e); k.scale(e, e);
      k.fillStyle = "#F4DCA4"; k.fillRect(250, 88, 62, 16); k.fillRect(245, 133, 72, 16); k.fillRect(241, 196, 80, 27);
      var P = new Path2D(PAGODE); k.fillStyle = "#68766F"; k.fill(P, "evenodd");
      k.save(); k.clip(P, "evenodd");
      k.fillStyle = "#C2876B"; k.fillRect(190, 86, 180, 22); k.fillRect(190, 131, 180, 21); k.fillRect(190, 194, 180, 30);
      k.fillStyle = "#7F8D85"; k.fillRect(190, 30, 90, 46); k.fillRect(190, 108, 90, 20); k.fillRect(190, 152, 90, 34);
      k.strokeStyle = "rgba(50,62,58,.32)"; k.lineWidth = .6;
      for (var i = 0; i < 26; i++) { var q = 204 + i * 6; k.beginPath(); k.moveTo(281, 44); k.quadraticCurveTo(q, 60, q, 78); k.moveTo(281, 108); k.quadraticCurveTo(q, 112, q, 126); k.moveTo(281, 152); k.quadraticCurveTo(q, 164, q, 186); k.stroke(); }
      k.fillStyle = "#59645E"; k.fillRect(190, 226, 180, 18);
      k.restore(); k.restore();
      /* primeiro plano, onde fica o texto */
      crista(k, H * .84, H * .025, 7.7, "#DCE3CE");
    }
    function desenha(t) {
      c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(tela, 0, 0, W, H);
      var e = g.e, bal = Math.sin(t * 1.3) * 1.3;
      c.save(); c.translate(g.px - 281 * e, g.py - 241 * e); c.scale(e, e);
      [[229, 81], [334, 81], [221, 128], [342, 128], [204, 182], [361, 182]].forEach(function (l) {
        c.strokeStyle = "#59645E"; c.lineWidth = .7; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[0] + bal, l[1] + 7); c.stroke();
        c.fillStyle = "#D2744B"; c.beginPath(); c.ellipse(l[0] + bal, l[1] + 10, 2.8, 3.6, 0, 0, 7); c.fill();
      });
      c.restore();
      /* névoa passando diante do templo */
      [[.1, .64, .34, .05, 9], [.55, .57, .3, .035, -7], [.86, .72, .36, .05, 6]].forEach(function (n) {
        var nx = ((n[0] * W + t * n[4]) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * .15, rx = n[2] * W, ry = n[3] * H;
        c.save(); c.translate(nx, n[1] * H); c.scale(rx, ry);
        var gr = c.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, "rgba(251,247,238,.8)"); gr.addColorStop(1, "rgba(251,247,238,0)");
        c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
      });
    }
    var atual = 0;
    monta();
    new ResizeObserver(function () { if (cv.clientWidth !== W || cv.clientHeight !== H) { monta(); desenha(atual); } }).observe(cv);
    return { desenha: function (t) { atual = t; desenha(t); } };
  }

  var COR = { base: "#13632B", esc: "#0C4520", maisEsc: "#072E15", luz: "#1F8A40", asa: "#0F5525", veia: "rgba(160,220,160,.35)", brilho: "rgba(190,240,170,.55)", olho: "#C9E265", pupila: "#121212", rastro: "#C95F00", traco: "#D2752F", galho: ["#8A7A5C", "#6A5C43"] };
  var visivel = new Map(), io = new IntersectionObserver(function (es) { es.forEach(function (e) { visivel.set(e.target, e.isIntersecting); }); }, { rootMargin: "60px" });

  /* Heroi: a cigarra */
  var cvH = $("#tela-heroi"), mH = null, presa = { x: -320, y: -300, vx: 0, vy: 0, viva: true, volta: 0, a: 0, lado: 1 }, espera = 2, ponteiro = null, ultimo = 0, fundoH = null;
  if (cvH) {
    fundoH = FundoHeroi($("#fundo-heroi"));
    mH = Mantis(cvH, {
      cor: COR, presa: presa, galho: false, planta: planta,
      ancora: function (w, h) {
        var base = $(".heroi__base"), topo = base ? base.offsetTop : h * .85;
        if (w < 700) return { x: w * .6, y: topo - 46, s: Math.min(w / 1250, h / 2000) };
        return { x: w * .6, y: topo - 64, s: Math.min(h / 880, w / 1250) };
      }
    });
    io.observe(cvH); visivel.set(cvH, true);
    function bote(alvo, pegou) {
      var s = mH.ombro; alvo = naAbertura(s, alvo);
      var dx = alvo.x - s.x, dy = alvo.y - s.y, d = Math.hypot(dx, dy) || 1, al = Math.min(d, 250);
      var x = dx / d * al, y = dy / d * al;
      mH.golpe([
        { x: -58, y: -4, d: .13, k: 260, h: 14 },
        { x: x, y: y, d: .15, k: 3600, h: -34, i: -.12, r2: true, fim: pegou },
        { x: x * .96, y: y * .96, d: .32, k: 900, h: -30 },
        { x: -112, y: 50, d: .4, k: 90, h: 0 }
      ]);
    }
    heroi.addEventListener("pointermove", function (e) { var r = cvH.getBoundingClientRect(); ponteiro = mH.local(e.clientX - r.left, e.clientY - r.top); ultimo = 3; });
    heroi.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a,button")) return;
      heroi.classList.add("tocado");
      var r = cvH.getBoundingClientRect(), p = mH.local(e.clientX - r.left, e.clientY - r.top);
      ponteiro = p; ultimo = 3; mH.olhar(p); bote(p);
    });
    if (calmo) { mH.olhar({ x: -300, y: -320 }); mH.imediato(); fundoH.desenha(0); }
  }

  /* Os 12 Principios */
  var GOLPES = [
    [[-195, -24, .22], [-112, 42, .2], [-58, 12, .24]],
    [[-180, 42, .22], [-92, 96, .28]],
    [[-190, -44, .22], [-62, 116, .3]],
    [[-152, 74, .22], [-118, -126, .3]],
    [[-205, 2, .24], [-186, 14, .1], [-205, 2, .12], [-186, 14, .1]],
    [[-235, -10, .34, -48]],
    [[-118, -132, .24], [-176, 66, .16]],
    [[-245, -30, .16, -30], [-245, -30, .22, -30]],
    [[-176, -22, .24], [-146, 14, .24], [-176, -22, .22]],
    [[-174, 12, .2], [-140, -24, .2], [-116, 12, .2], [-150, 44, .2]],
    [[-96, 22, .3, -60]],
    [[-70, 40, .34, -68, -.2]]
  ];
  var cvG = $("#tela-golpes"), mG = null, autoG = 0, gAtual = -1, tocouG = false;
  function faz(i) {
    if (!mG) return;
    var seq = GOLPES[i].map(function (p) { return { x: p[0], y: p[1], d: p[2], k: 1500, h: p[3] || 0, i: p[4] || 0 }; });
    seq.push({ x: seq[seq.length - 1].x, y: seq[seq.length - 1].y, d: .35, k: 800, h: seq[seq.length - 1].h });
    seq.push({ x: -112, y: 50, d: .5, k: 60, h: 0 });
    mG.golpe(seq);
  }
  function seleciona(i, doUsuario) {
    gAtual = i;
    $$(".golpe").forEach(function (b) {
      var sim = +b.dataset.g === i; b.setAttribute("aria-pressed", sim);
      if (sim) $("#golpe-info").innerHTML = "<b>" + b.dataset.p + "</b> " + b.dataset.t + " <span>" + b.dataset.b + "</span>";
    });
    if (doUsuario) tocouG = true;
    faz(i); autoG = 3.4;
  }
  if (cvG) {
    mG = Mantis(cvG, {
      cor: COR,
      traco: true, ancora: function (w, h) { return { x: w * .6, y: h * .93, s: Math.min(w / 730, h / 500) }; }
    });
    mG.olhar({ x: -400, y: -300 });
    io.observe(cvG); visivel.set(cvG, false);
    $$(".golpe").forEach(function (b) { b.addEventListener("click", function () { seleciona(+b.dataset.g, true); if (calmo) { mG.imediato(); } }); });
    if (calmo) mG.imediato();
  }

  /* Tai Chi: uma forma lenta em quatro movimentos, feita por chaves e cinemática inversa */
  var FORMA = [
    /* t, quadril x, y, mão A x, y, mão B x, y, pé A x, altura A, pé B x, descida extra do quadril, altura B.
       Lado A fica à esquerda de quem olha (lado direito da figura); lado B é o lado esquerdo da figura. */
    /* 起势 início */
    [0, 0, -172, -44, -118, 44, -118, -20, 0, 20], [2, 0, -172, -44, -118, 44, -118, -20, 0, 20],
    [3.4, 14, -170, -44, -122, 44, -122, -40, 15, 20], [4.6, 0, -165, -44, -122, 44, -122, -62, 0, 20],
    [7, 0, -167, -42, -262, 42, -262, -62, 0, 20], [9.5, 0, -148, -46, -178, 46, -178, -62, 0, 20],
    /* 站桩 postura universal: joelhos levemente dobrados, mãos na altura do peito, cotovelos levemente dobrados */
    [11, 0, -150, -38, -212, 38, -212, -62, 0, 20], [13.5, 0, -150, -38, -215, 38, -215, -62, 0, 20],
    /* 攬雀尾: perna esquerda à frente com o joelho a 90°, perna direita esticada (postura do arqueiro) */
    [14.8, -16, -152, -40, -206, 40, -206, -62, 0, 40, 0, 16],
    [16.4, 11, -172, -45, -112, 135, -200, -149, 0, 110, 77, 0], [17.6, 11, -172, -45, -114, 135, -202, -149, 0, 110, 77, 0],
    /* braço esquerdo vem ao peito, o direito sobe para trás até o ombro */
    [19, 11, -172, -150, -205, 40, -172, -149, 0, 110, 77, 0], [20, 11, -172, -150, -207, 40, -174, -149, 0, 110, 77, 0],
    /* junta os braços à frente */
    [21.4, 11, -172, 0, -182, 22, -176, -149, 0, 110, 77, 0], [22.2, 11, -172, 2, -182, 22, -178, -149, 0, 110, 77, 0],
    /* volta parado, com braços e pernas afastados */
    [23.8, 0, -160, -70, -150, 70, -150, -62, 0, 62], [25, 0, -148, -46, -178, 46, -178, -62, 0, 20],
    /* 云手 mãos de nuvem */
    [27, -26, -150, -78, -274, -8, -168, -62, 0, 20], [29.5, 0, -148, -8, -176, 6, -268, -62, 0, 20],
    [32, 26, -150, 8, -168, 78, -274, -62, 0, 20], [34.5, 0, -148, 6, -268, -6, -176, -62, 0, 20],
    [37, -26, -150, -78, -274, -8, -168, -62, 0, 20],
    /* 单鞭 chicote simples */
    [39, 18, -152, 30, -212, 72, -250, -62, 0, 20],
    [40.4, 30, -150, 22, -226, 90, -256, -86, 16, 20], [41.7, 10, -146, -40, -236, 112, -258, -108, 0, 20],
    [43.3, -32, -140, -130, -254, 122, -258, -108, 0, 20], [46.5, -32, -140, -130, -254, 122, -258, -108, 0, 20],
    /* 收势 fechamento */
    [48.5, 0, -150, -60, -262, 60, -262, -62, 0, 20], [50.5, 0, -165, -44, -150, 44, -150, -62, 0, 20],
    [51.7, 12, -168, -44, -124, 44, -124, -40, 13, 20], [53.5, 0, -172, -44, -118, 44, -118, -20, 0, 20]
  ];
  FORMA.forEach(function (k) { while (k.length < 12) k.push(0); });
  var FORMA_DUR = 53.5;
  var FORMA_NOMES = [
    [0, "起势", "Qǐ shì, início"], [9.5, "站桩", "Zhàn zhuāng, postura universal"], [13.8, "攬雀尾", "Lǎn què wěi, pegar o pardal pela cauda"],
    [25, "云手", "Yún shǒu, mãos de nuvem"], [38.5, "单鞭", "Dān biān, chicote simples"], [47, "收势", "Shōu shì, fechamento"]
  ];
  function TaiChi(cv, legenda, escala) {
    escala = escala || 1;
    var c = cv.getContext("2d"), W = 0, H = 0, D = 1, rastroA = [], rastroB = [], nomeAtual = -1;
    function pose(t) {
      var i = 0; while (i + 2 < FORMA.length && FORMA[i + 1][0] <= t) i++;
      var a = FORMA[Math.max(0, i - 1)], b = FORMA[i], e = FORMA[i + 1], f = FORMA[Math.min(FORMA.length - 1, i + 2)], u = trava((t - b[0]) / (e[0] - b[0]), 0, 1), o = [];
      u = u * u * (3 - 2 * u);
      for (var k = 1; k < b.length; k++) { var m1 = (e[k] - a[k]) * .25, m2 = (f[k] - b[k]) * .25, u2 = u * u, u3 = u2 * u; o[k] = (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * e[k] + (u3 - u2) * m2; }
      /* joelhos apenas levemente flexionados, como no Tai Chi */
      return { px: o[1], py: -172 + (o[2] + 172) * .45 + o[10], a: { x: o[3], y: o[4] }, b: { x: o[5], y: o[6] }, fa: o[7], la: Math.max(0, o[8]), fb: o[9], lb: Math.max(0, o[11]) };
    }
    function articula(o, alvo, L1, L2, ladoFora) {
      var u = ik(o, L1, L2, alvo, 1), v = ik(o, L1, L2, alvo, -1);
      return (u.j.x - v.j.x) * ladoFora > 0 ? u : v;
    }
    /* cotovelo sempre para baixo e para fora: os antebraços nunca se cruzam na subida */
    function cotovelo(o, alvo, L1, L2, lado) {
      var u = ik(o, L1, L2, alvo, 1), v = ik(o, L1, L2, alvo, -1);
      return u.j.y + u.j.x * lado * 1.4 > v.j.y + v.j.x * lado * 1.4 ? u : v;
    }
    function traco(a, b, w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    function membro2(o, k, w1, w2, cor, borda) {
      traco(o, k.j, w1 + 3, borda); traco(k.j, k.p, w2 + 3, borda);
      traco(o, k.j, w1, cor); traco(k.j, k.p, w2, cor);
    }
    function desenha(t) {
      c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      var s = Math.min(W / 480 * escala, H / 440, H / 470 * escala), TINTA = "#2F3C35", ROUPA = "#FBF8F1", CALCA = "#46564D", PELE = "#E9C7A4";
      /* lua e taiji ao fundo */
      var cx = W / 2, cy = H * .47, R = Math.min(W, H) * .4;
      c.fillStyle = "#F2EEDF"; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
      c.save(); c.translate(cx, cy); c.rotate(t * .05); c.fillStyle = "#D3DCCB";
      c.beginPath(); c.arc(0, 0, R * .92, -Math.PI / 2, Math.PI / 2); c.arc(0, R * .46, R * .46, Math.PI / 2, -Math.PI / 2, true); c.arc(0, -R * .46, R * .46, Math.PI / 2, -Math.PI / 2); c.closePath(); c.fill();
      c.beginPath(); c.arc(0, -R * .46, R * .12, 0, 7); c.fill();
      c.fillStyle = "#F2EEDF"; c.beginPath(); c.arc(0, R * .46, R * .12, 0, 7); c.fill();
      c.restore();
      c.translate(W / 2, H * .9); c.scale(s, s);
      c.fillStyle = "rgba(47,60,53,.14)"; c.beginPath(); c.ellipse(0, 6, 180, 13, 0, 0, 7); c.fill();
      c.lineCap = "round"; c.lineJoin = "round";
      var p = pose(t), Q = { x: p.px, y: p.py }, tronco = p.px * .86, OE = { x: tronco - 32, y: p.py - 112 }, OD = { x: tronco + 32, y: p.py - 112 };
      /* rastro das mãos */
      [rastroA, rastroB].forEach(function (r) { for (var i = 1; i < r.length; i++) { c.strokeStyle = "rgba(210,117,47," + (i / r.length * .55).toFixed(3) + ")"; c.lineWidth = 1 + i / r.length * 5; c.beginPath(); c.moveTo(r[i - 1].x, r[i - 1].y); c.lineTo(r[i].x, r[i].y); c.stroke(); } });
      /* pernas */
      var PA = { x: p.fa, y: -7 - p.la }, PB = { x: p.fb, y: -7 - p.lb };
      membro2({ x: Q.x - 15, y: Q.y }, articula({ x: Q.x - 15, y: Q.y }, PA, 84, 84, -1), 25, 18, CALCA, TINTA);
      membro2({ x: Q.x + 15, y: Q.y }, articula({ x: Q.x + 15, y: Q.y }, PB, 84, 84, 1), 25, 18, CALCA, TINTA);
      c.fillStyle = TINTA; c.beginPath(); c.ellipse(p.fa - 5, -4 - p.la, 18, 6, 0, 0, 7); c.ellipse(p.fb + 5, -4 - p.lb, 18, 6, 0, 0, 7); c.fill();
      /* casaco */
      c.fillStyle = ROUPA; c.strokeStyle = TINTA; c.lineWidth = 2;
      c.beginPath(); c.moveTo(OE.x - 2, OE.y - 2); c.quadraticCurveTo(tronco, OE.y - 9, OD.x + 2, OD.y - 2);
      c.quadraticCurveTo(Q.x + 34, Q.y - 58, Q.x + 26, Q.y - 14); c.lineTo(Q.x + 37, Q.y + 34); c.lineTo(Q.x - 37, Q.y + 34); c.lineTo(Q.x - 26, Q.y - 14); c.quadraticCurveTo(Q.x - 34, Q.y - 58, OE.x - 2, OE.y - 2); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(tronco - 9, OE.y - 5); c.lineTo(tronco + 4, OE.y + 26); c.lineTo(Q.x, Q.y - 18); c.moveTo(tronco + 9, OE.y - 5); c.lineTo(tronco + 4, OE.y + 26); c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#D2752F"; c.fillRect(Q.x - 27, Q.y - 20, 54, 10);
      c.strokeStyle = "#D2752F"; c.lineWidth = 4; c.beginPath(); c.moveTo(Q.x + 15, Q.y - 12); c.lineTo(Q.x + 22, Q.y + 26); c.stroke();
      /* pescoço e cabeça */
      var cab = { x: tronco, y: OE.y - 33 };
      traco({ x: tronco, y: OE.y - 6 }, { x: cab.x, y: cab.y + 12 }, 13, PELE);
      c.fillStyle = PELE; c.strokeStyle = TINTA; c.lineWidth = 2; c.beginPath(); c.ellipse(cab.x, cab.y, 20, 24, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = TINTA; c.beginPath(); c.arc(cab.x, cab.y - 3, 21, Math.PI * 1.03, Math.PI * 1.97); c.quadraticCurveTo(cab.x, cab.y - 14, cab.x - 21, cab.y - 2); c.fill();
      c.beginPath(); c.arc(cab.x, cab.y - 30, 7.5, 0, 7); c.fill();
      /* braços, com a manga larga */
      var ka = cotovelo(OE, p.a, 62, 60, -1), kb = cotovelo(OD, p.b, 62, 60, 1);
      [[OE, ka], [OD, kb]].forEach(function (b) { membro2(b[0], b[1], 21, 17, ROUPA, TINTA); c.fillStyle = PELE; c.strokeStyle = TINTA; c.lineWidth = 2; c.beginPath(); c.arc(b[1].p.x, b[1].p.y, 7.5, 0, 7); c.fill(); c.stroke(); });
      if (!calmo) { rastroA.push({ x: ka.p.x, y: ka.p.y }); rastroB.push({ x: kb.p.x, y: kb.p.y }); if (rastroA.length > 90) { rastroA.shift(); rastroB.shift(); } }
      var n = 0; while (n + 1 < FORMA_NOMES.length && FORMA_NOMES[n + 1][0] <= t) n++;
      if (legenda && n !== nomeAtual) { nomeAtual = n; if (typeof legenda === "function") legenda(n); else legenda.innerHTML = '<span class="zh" lang="zh">' + FORMA_NOMES[n][1] + "</span> " + FORMA_NOMES[n][2]; }
    }
    var atual = 0;
    function tam() { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); desenha(atual); }
    new ResizeObserver(tam).observe(cv); tam();
    return { desenha: function (t, salto) { if (salto || t < atual) { rastroA = []; rastroB = []; } atual = t; desenha(t); } };
  }
  var cvT = $("#tela-taichi"), mT = null, tT = 0, tocaT = !calmo, movs = $$(".mov");
  function marcaMov(n) { movs.forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.m === n); }); }
  if (cvT) {
    mT = TaiChi(cvT, movs.length ? marcaMov : $("#taichi-legenda"));
    io.observe(cvT); visivel.set(cvT, false);
    /* Fundamentos (início): caixas de movimentos; a sequência segue sozinha e o clique pula para o movimento */
    movs.forEach(function (b) {
      b.addEventListener("click", function () {
        var n = +b.dataset.m, ini = FORMA_NOMES[n][0], fim = n + 1 < FORMA_NOMES.length ? FORMA_NOMES[n + 1][0] : FORMA_DUR;
        tT = calmo ? (ini + fim) / 2 : ini + .01; mT.desenha(tT, true);
      });
    });
    var bT = $("#taichi-pausa");
    if (calmo) { tT = 44; mT.desenha(tT); if (bT) bT.textContent = "Reproduzir"; }
    if (bT) bT.addEventListener("click", function () { tocaT = !tocaT; bT.textContent = tocaT ? "Pausar" : "Reproduzir"; if (tocaT && calmo) requestAnimationFrame(function laco2(ag) { if (!tocaT) return; tT = (tT + 1 / 60) % FORMA_DUR; mT.desenha(tT); requestAnimationFrame(laco2); }); });
  }

  /* Tai Chi nas capas (Sobre Nós, Locais de Treino, Tai Chi): sem legenda e sem pausa */
  var tcCapas = $$(".capa__taichi").map(function (cv, i) {
    var m = TaiChi(cv, null, +(cv.dataset.escala || 1)), k = { cv: cv, m: m, t: calmo ? 16.8 : i * 7 };
    io.observe(cv); visivel.set(cv, true); m.desenha(k.t);
    return k;
  });

  /* Yin e Yang: as duas metades crescem e diminuem uma dentro da outra */
  var cvY = $("#tela-yinyang"), yy = null;
  if (cvY) {
    yy = (function () {
      var c = cvY.getContext("2d"), W = 0, H = 0, D = 1, PARES = [["Escuridão", "Luminosidade"], ["Receptividade", "Atividade"], ["Interioridade", "Exterioridade"], ["Repouso", "Movimento"], ["Frio", "Calor"]], iPar = 0, tPar = 0;
      var eYin = $("[data-yin]"), eYang = $("[data-yang]");
      function tam() { D = Math.min(devicePixelRatio || 1, 2); W = cvY.clientWidth; H = cvY.clientHeight; cvY.width = Math.round(W * D); cvY.height = Math.round(H * D); }
      new ResizeObserver(function () { tam(); desenha(atual); }).observe(cvY); tam();
      var atual = 0;
      function desenha(t) {
        atual = t; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
        var R = Math.min(W, H) * .44, k = .5 + Math.sin(t * .55) * .2, r1 = R * k, r2 = R * (1 - k);
        c.translate(W / 2, H / 2); c.rotate(t * .12);
        c.fillStyle = "#2A332E"; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
        c.fillStyle = "#FBF3E4"; c.beginPath();
        c.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
        c.arc(0, R - r2, r2, Math.PI / 2, Math.PI * 1.5, false);
        c.arc(0, -R + r1, r1, Math.PI / 2, -Math.PI / 2, true);
        c.closePath(); c.fill();
        c.fillStyle = "#FBF3E4"; c.beginPath(); c.arc(0, -R + r1, r1 * .27, 0, 7); c.fill();
        c.fillStyle = "#2A332E"; c.beginPath(); c.arc(0, R - r2, r2 * .27, 0, 7); c.fill();
        c.strokeStyle = "#A5531B"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R + 6, 0, 7); c.stroke();
      }
      return {
        desenha: desenha,
        passo: function (dt, t) {
          desenha(t); tPar += dt;
          if (tPar > 3.2) { tPar = 0; iPar = (iPar + 1) % PARES.length; [eYin, eYang].forEach(function (e, j) { if (!e) return; e.classList.remove("troca"); void e.offsetWidth; e.textContent = PARES[iPar][j]; e.classList.add("troca"); }); }
        }
      };
    })();
    io.observe(cvY); visivel.set(cvY, false); yy.desenha(.9);
  }

  /* Por que esse nome: cada trecho de 螳螂道武术协会 */
  var partes = $$(".nome__parte"), autoNome = 3.5, tocouNome = false;
  function mostraNome(n) {
    partes.forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.n === n); });
    $$(".nome__lista li").forEach(function (li) { li.classList.toggle("ativo", +li.dataset.n === n); });
  }
  partes.forEach(function (b) { b.addEventListener("click", function () { tocouNome = true; mostraNome(+b.dataset.n); }); });
  var palcoNome = $(".nome__palco"); if (palcoNome) { io.observe(palcoNome); visivel.set(palcoNome, false); }

  /* ---------- Dança do Leão: um leão do sul dança ao som do tambor ---------- */
  function LeaoDanca(cv) {
    var c = cv.getContext("2d"), W = 0, H = 0, D = 1, atual = calmo ? 2 : 0;
    var TINTA = "#2A332E", OURO = "#EDB22F", OURO_E = "#C98418", VERM = "#C8322B", VERM_E = "#8E2536", PELO = "#FBF3E4", PELE = "#E9C7A4", MADEIRA = "#7A4A26", ROUPA = "#33403A";
    var BAT = .5, DX = -292;
    function sv(u) { u = trava(u, 0, 1); return u * u * (3 - 2 * u); }
    function janela(t, a, b, f) { return sv((t - a) / f) * (1 - sv((t - b + f) / f)); }
    function el(x, y, rx, ry, cor, borda, lw) { c.beginPath(); c.ellipse(x, y, Math.abs(rx) + .01, Math.abs(ry) + .01, 0, 0, 7); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = lw || 2; c.stroke(); } }
    function seg(a, b, w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    /* ---- o leão: desenhado nas medidas da figura de referência (chão em y = 819) e reduzido pela ESCALA ---- */
    var ESCALA = .4, LX = 95;
    var LV = "#FF402D", LE = "#BC1D15", LS = "#9C1D17", LC = "#D2392A", LM = "#DE1D14", LB = "#A81613", LAM = "#FEDB00", LAE = "#BF9A00", LP = "#1C1C1C", DENTE = "#D4D2CF";
    function curva(p, v, ini) {
      if (ini) p.moveTo(v[0][0], v[0][1]); else p.lineTo(v[0][0], v[0][1]);
      for (var i = 0; i < v.length - 1; i++) { var a = v[i - 1] || v[i], b = v[i], d = v[i + 1], e = v[i + 2] || d; p.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
    }
    function barra(v, t, amp) { return v.map(function (q, i) { return [q[0], q[1] + (i && i < v.length - 1 ? Math.sin(t * 4.2 - q[0] / 55) * amp : 0)]; }); }
    function desce(v, d) { return v.map(function (q) { return [q[0], q[1] + d]; }); }
    function volta(v) { return v.slice().reverse(); }
    function pinta(p, cor) { c.fillStyle = cor; c.fill(p); }
    var BARRA1 = [[437, 541], [453, 531], [475, 544], [503, 552], [527, 545], [547, 526], [570, 520], [600, 526], [630, 546], [660, 552], [690, 544], [715, 525], [742, 520], [770, 526], [800, 542], [836, 552]];
    var BARRA2 = [[400, 682], [440, 678], [470, 677], [520, 662], [565, 656], [612, 661], [660, 676], [740, 688], [800, 682], [862, 659]];
    var GOLA = [
      [[125, 536], [138, 549], [160, 555], [182, 552], [215, 538], [250, 545], [285, 556], [306, 549], [330, 538], [362, 544], [395, 550], [420, 548], [437, 542]],
      [[125, 595], [138, 607], [155, 611], [180, 607], [216, 596], [248, 602], [280, 610], [303, 605], [326, 596], [360, 602], [395, 608], [433, 600]],
      [[127, 667], [140, 680], [160, 686], [184, 682], [215, 669], [250, 677], [283, 684], [306, 679], [329, 669], [362, 677], [395, 682], [430, 676], [459, 660]]
    ];
    var PINTAS = [[508, 497, .1], [587, 484, -.5], [660, 507, 2.5], [718, 481, .1], [788, 498, -.45], [487, 634, .1], [563, 619, -.5], [640, 634, .1], [722, 650, 2.5], [792, 645, 0]];
    var PATAS = [
      { xl: 537, xr: 632, yt: 620, tn: 610, dedo: 580, cal: 687, cy: 783, cor: LE, somb: LS, ys: 712, garras: [606], cg: "#771515", fase: 1 },
      { xl: 198, xr: 292, yt: 620, tn: 236, dedo: 196, cal: 313, cy: 772, cor: LE, somb: LS, ys: 704, garras: [223], cg: "#771515", fase: 0, frente: true },
      { xl: 660, xr: 757, yt: 640, tn: 721, dedo: 670, cal: 791, cy: 798, cor: LV, somb: LC, ys: 725, garras: [696, 730], cg: LB, fase: 0 },
      { xl: 351, xr: 451, yt: 620, tn: 330, dedo: 276, cal: 395, cy: 785, cor: LV, somb: LC, ys: 706, garras: [300, 334], cg: LB, fase: 1, frente: true }
    ];
    function pata(q, T, fx, fy) {
      var a = T(q.xl, q.yt), b = T(q.xr, q.yt), p = new Path2D();
      p.moveTo(a[0], a[1]); p.lineTo(q.tn + fx, 766 + fy);
      p.bezierCurveTo(q.tn - 22 + fx, 767 + fy, q.dedo + 2 + fx, 786 + fy, q.dedo + fx, 819 + fy);
      p.lineTo(q.cal - 14 + fx, 819 + fy); p.quadraticCurveTo(q.cal + fx, 819 + fy, q.cal + fx, 804 + fy); p.lineTo(q.cal + fx, q.cy + fy); p.lineTo(b[0], b[1]); p.closePath();
      pinta(p, q.cor);
      c.save(); c.clip(p);
      var s1 = T(q.xl - 60, q.ys), s2 = T(q.xr + 60, q.ys), s3 = T(q.xr + 60, q.yt - 40), s4 = T(q.xl - 60, q.yt - 40);
      c.fillStyle = q.somb; c.beginPath(); c.moveTo(s1[0], s1[1]); c.lineTo(s2[0], s2[1]); c.lineTo(s3[0], s3[1]); c.lineTo(s4[0], s4[1]); c.fill();
      c.strokeStyle = q.cg; c.lineWidth = 17; c.lineCap = "round";
      q.garras.forEach(function (g) { c.beginPath(); c.moveTo(g - 1 + fx, 830 + fy); c.quadraticCurveTo(g + 2 + fx, 806 + fy, g + 11 + fx, 798 + fy); c.stroke(); });
      c.restore();
    }
    function bocaPath(p, x, y, fundo) { p.moveTo(x, y); p.bezierCurveTo(x + (293 - x) * .25, y + (fundo - y) * .72, x + (293 - x) * .6, fundo, 293, fundo); p.bezierCurveTo(293 + (293 - x) * .4, fundo, 586 - x - (293 - x) * .25, y + (fundo - y) * .72, 586 - x, y); p.closePath(); }
    function cabeca(boca, pisca, orelha, olhoX) {
      var sy = .94 + boca * .34, solta = 87 * (sy - 1), p;
      function espelha(fn) { [-1, 1].forEach(function (l) { c.save(); if (l > 0) { c.translate(586, 0); c.scale(-1, 1); } fn(l); c.restore(); }); }
      /* barbicha */
      c.save(); c.translate(0, solta); c.translate(293, 470); c.rotate(olhoX * .012); c.translate(-293, -470);
      p = new Path2D(); p.moveTo(252, 466); p.bezierCurveTo(240, 482, 238, 500, 245, 517); p.quadraticCurveTo(252, 513, 256, 506); p.bezierCurveTo(254, 536, 272, 566, 313, 565); p.bezierCurveTo(303, 550, 304, 524, 313, 511); p.quadraticCurveTo(317, 522, 326, 527); p.bezierCurveTo(339, 510, 341, 488, 330, 466); p.closePath();
      c.save(); c.translate(15, 13); pinta(p, "rgba(120,20,15,.3)"); c.restore(); pinta(p, "#FFFFFF"); c.restore();
      /* maxilar, dentes e céu da boca */
      c.save(); c.translate(0, 392); c.scale(1, sy); c.translate(0, -392);
      p = new Path2D(); bocaPath(p, 152, 388, 479); pinta(p, LM);
      c.save(); c.clip(p); c.fillStyle = "#B81D16"; c.beginPath(); c.moveTo(140, 380); c.lineTo(446, 380); c.lineTo(446, 416); c.lineTo(390, 411); c.lineTo(196, 411); c.lineTo(140, 424); c.fill(); c.restore();
      p = new Path2D(); bocaPath(p, 184, 384, 452); pinta(p, "#FFFFFF");
      c.save(); c.clip(p); c.strokeStyle = DENTE; c.lineWidth = 14; c.lineCap = "butt";
      [[293, 410, 293, 460], [263, 412, 248, 455], [236, 402, 212, 434], [215, 396, 186, 408], [323, 412, 338, 455], [350, 402, 374, 434], [371, 396, 400, 408]].forEach(function (d) { c.beginPath(); c.moveTo(d[0], d[1]); c.lineTo(d[2], d[3]); c.stroke(); });
      c.restore();
      p = new Path2D(); bocaPath(p, 210, 378, 425); pinta(p, LB);
      c.save(); c.clip(p); c.fillStyle = "#8C1815"; c.beginPath(); c.moveTo(190, 340); c.lineTo(396, 340); c.lineTo(380, 410); c.bezierCurveTo(340, 386, 310, 387, 293, 387); c.bezierCurveTo(276, 387, 246, 386, 206, 410); c.fill(); c.restore();
      c.restore();
      /* cílios e orelhas */
      espelha(function (l) {
        c.strokeStyle = LE; c.lineWidth = 12.6; c.lineCap = "round";
        [[85, 178, 112, 190], [73, 209, 108, 216], [68, 239, 108, 239], [77, 269, 112, 261], [90, 299, 122, 284]].forEach(function (d) { c.beginPath(); c.moveTo(d[0], d[1]); c.lineTo(d[2], d[3]); c.stroke(); });
        c.save(); c.translate(150, 165); c.rotate(orelha); c.translate(-150, -165);
        p = new Path2D(); p.moveTo(206, 160); p.lineTo(194, 148); p.bezierCurveTo(172, 138, 158, 122, 150, 105); p.bezierCurveTo(145, 94, 136, 92, 128, 95); p.bezierCurveTo(106, 102, 96, 118, 97, 137); p.bezierCurveTo(98, 150, 104, 158, 111, 164); p.lineTo(124, 196); p.closePath(); pinta(p, LV); c.restore();
      });
      /* casco da cabeça */
      p = new Path2D(); p.moveTo(194, 148); p.bezierCurveTo(230, 125, 356, 125, 392, 148); p.lineTo(475, 164); p.bezierCurveTo(502, 200, 506, 246, 479, 282); p.lineTo(465, 300); p.lineTo(470, 350); p.lineTo(293, 372); p.lineTo(116, 350); p.lineTo(121, 300); p.lineTo(107, 282); p.bezierCurveTo(80, 246, 84, 200, 111, 164); p.closePath(); pinta(p, LV);
      /* lábio de cima */
      espelha(function () {
        p = new Path2D(); p.moveTo(121, 300); p.bezierCurveTo(100, 324, 91, 344, 91, 362); p.bezierCurveTo(92, 388, 112, 400, 140, 400); p.bezierCurveTo(168, 401, 222, 388, 246, 379); p.bezierCurveTo(264, 372, 276, 364, 294, 364); p.lineTo(294, 306); p.bezierCurveTo(280, 306, 268, 317, 258, 327); p.bezierCurveTo(238, 350, 214, 368, 182, 368); p.bezierCurveTo(140, 366, 117, 342, 119, 310); p.closePath(); pinta(p, LE);
      });
      /* olhos */
      espelha(function (l) {
        p = new Path2D(); p.moveTo(127, 178); p.bezierCurveTo(105, 198, 104, 232, 128, 254); p.bezierCurveTo(116, 262, 110, 271, 107, 282); p.lineTo(122, 300); p.lineTo(160, 256); p.closePath(); pinta(p, LM);
        p = new Path2D(); p.moveTo(148, 252); p.bezierCurveTo(122, 226, 110, 202, 128, 175); p.bezierCurveTo(142, 157, 172, 157, 198, 166); p.bezierCurveTo(230, 180, 254, 206, 258, 234); p.lineTo(204, 257); p.closePath(); pinta(p, "#FFFFFF");
        p = new Path2D(); p.moveTo(148, 258); p.bezierCurveTo(122, 266, 114, 304, 132, 321); p.bezierCurveTo(158, 342, 206, 342, 236, 321); p.bezierCurveTo(246, 313, 253, 304, 256, 292); p.lineTo(204, 257); p.closePath(); pinta(p, "#FFFFFF");
        el(204.5, 257, 58.2, 58.2, LE); el(204, 257, 46, 46, "#FFFFFF"); el(216.5, 256.5, 43.5, 43.5, LE); el(216.5, 256.5, 31.3, 31.3, "#FFFFFF");
        el(226 - l * olhoX, 256, 23.2, 23.2, LP);
        if (pisca > .01) { c.save(); c.beginPath(); c.arc(204.5, 257, 58.4, 0, 7); c.clip(); c.fillStyle = LE; c.fillRect(140, 196, 130, 122 * pisca); c.restore(); }
      });
      /* chifre, espelho da testa e focinho */
      c.save(); p = new Path2D(); p.moveTo(282, 42); p.bezierCurveTo(285, 33, 298, 33, 301, 42); p.lineTo(332, 148); p.bezierCurveTo(312, 160, 272, 160, 251, 148); p.closePath(); pinta(p, LAM); c.clip(p);
      c.strokeStyle = LAE; c.lineWidth = 12; [[84, 5], [117, 6]].forEach(function (f) { c.beginPath(); c.moveTo(240, f[0]); c.quadraticCurveTo(291, f[0] + f[1] * 2, 342, f[0]); c.stroke(); }); c.restore();
      el(293, 185, 33.5, 33.5, "#FFFFFF"); el(293, 185, 24, 24, LV); el(293, 185, 10, 10, "#FFFFFF");
      c.fillStyle = LAM; c.beginPath(); c.arc(293, 263, 21.5, 0, 7); c.fill(); c.beginPath(); c.arc(275.5, 285, 21.5, 0, 7); c.fill(); c.beginPath(); c.arc(310.5, 285, 21.5, 0, 7); c.fill();
      c.beginPath(); c.moveTo(271, 262); c.lineTo(315, 262); c.lineTo(318, 286); c.lineTo(293, 297); c.lineTo(268, 286); c.fill();
      espelha(function () { c.strokeStyle = "#C7A200"; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(268, 284); c.bezierCurveTo(278, 280, 287, 286, 286, 299); c.stroke(); });
    }
    function leao(t, m) {
      var ca = Math.cos(m.ang), sa = Math.sin(m.ang), PX = 660, PY = 620;
      function T(x, y) { var ax = x - PX, ay = y - PY; return [PX + ax * ca - ay * sa + m.x, PY + ax * sa + ay * ca + m.y]; }
      el(470, 826, 400 - m.ergue * 60, 24, "rgba(42,51,46,.16)");
      PATAS.forEach(function (q) {
        var passo = Math.max(0, Math.sin(Math.PI * (t / BAT + q.fase))) * 20 * (q.frente ? 1 - m.ergue : 1 - m.ergue * .8), fy = -passo;
        if (q.frente) fy -= m.ergue * (44 + Math.sin(t * 9 + q.fase * 2.4) * 16);
        pata(q, T, q.frente ? -m.ergue * 14 : 0, fy);
      });
      c.save(); c.translate(PX + m.x, PY + m.y); c.rotate(m.ang); c.translate(-PX, -PY);
      var b1 = barra(BARRA1, t, 5), b2 = barra(BARRA2, t + .4, 5), p, i;
      /* saia de baixo, com a barra branca */
      p = new Path2D(); p.moveTo(420, 600); curva(p, [[428, 694]].concat(desce(b2, 17).slice(2))); p.lineTo(872, 672); p.bezierCurveTo(852, 640, 834, 604, 828, 570); p.closePath(); pinta(p, "#FFFFFF");
      var saia = new Path2D(); saia.moveTo(400, 545); curva(saia, b2); saia.bezierCurveTo(842, 628, 828, 600, 822, 566); saia.lineTo(822, 540); saia.closePath(); pinta(saia, LE);
      c.save(); c.clip(saia); p = new Path2D(); p.moveTo(400, 530); curva(p, desce(b1, 36)); p.lineTo(836, 500); p.closePath(); pinta(p, LS); c.restore();
      /* rabo */
      c.save(); c.translate(770, 430); c.rotate(Math.sin(t * 6) * .13); c.translate(-770, -430);
      p = new Path2D(); p.moveTo(735, 420); p.bezierCurveTo(778, 402, 806, 372, 823, 329); p.bezierCurveTo(856, 350, 868, 384, 866, 410); p.bezierCurveTo(864, 430, 856, 442, 840, 444); p.bezierCurveTo(820, 448, 806, 446, 780, 452); p.closePath(); pinta(p, LV); c.restore();
      /* manto de cima */
      p = new Path2D(); curva(p, b1, true); curva(p, volta(desce(b1, 19))); p.closePath(); pinta(p, "#FFFFFF"); c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(826, 545); c.quadraticCurveTo(850, 552, 846, 566); c.quadraticCurveTo(840, 575, 822, 568); c.fill();
      var manto = new Path2D(); manto.moveTo(300, 420); manto.lineTo(470, 378); manto.bezierCurveTo(508, 398, 530, 406, 562, 405); manto.bezierCurveTo(620, 402, 660, 395, 700, 397); manto.bezierCurveTo(724, 399, 738, 407, 752, 413); manto.lineTo(793, 449); manto.bezierCurveTo(812, 476, 826, 512, 836, 552); curva(manto, volta(b1)); manto.lineTo(330, 540); manto.closePath(); pinta(manto, LV);
      c.fillStyle = LAM; c.strokeStyle = LAM; c.lineWidth = 14; c.lineJoin = "round";
      PINTAS.forEach(function (f, n) { c.save(); c.translate(f[0], f[1] + Math.sin(t * 4.2 - f[0] / 55) * 2.5); c.rotate(f[2]); c.beginPath(); c.moveTo(-9, -8); c.lineTo(9, -6); c.lineTo(-2, 10); c.closePath(); c.fill(); c.stroke(); c.restore(); });
      /* gola em três camadas, da de baixo para a de cima */
      var g = GOLA.map(function (v, n) { return barra(v, t - n * .25, 4); });
      p = new Path2D(); p.moveTo(152, 600); curva(p, g[2]); p.lineTo(433, 598); p.closePath(); pinta(p, LV);
      p = new Path2D(); p.moveTo(146, 538); curva(p, g[1]); p.lineTo(437, 536); p.closePath(); pinta(p, LE);
      var gola = new Path2D(); gola.moveTo(174, 418); curva(gola, g[0]); gola.lineTo(455, 530); gola.lineTo(480, 400); gola.closePath(); pinta(gola, LV);
      /* cabeça, com a sombra que ela faz no manto */
      function poeCabeca() { c.translate(m.hx, m.hy); c.translate(293, 400); c.rotate(m.rot); c.translate(-293, -400); }
      var corte = new Path2D(); corte.addPath(gola); corte.addPath(manto);
      c.save(); c.clip(corte); poeCabeca();
      p = new Path2D(); bocaPath(p, 140, 396, 496 + m.boca * 28); pinta(p, LC); p = new Path2D(); p.moveTo(400, 340); p.lineTo(500, 372); p.lineTo(528, 403); p.quadraticCurveTo(490, 420, 440, 424); p.lineTo(380, 440); p.closePath(); pinta(p, LC); c.restore();
      c.save(); poeCabeca(); cabeca(m.boca, m.pisca, m.orelha, m.olho); c.restore();
      c.restore();
    }
    function desenha(t) {
      c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      var s = Math.min(W / 780, H / 440);
      c.translate(W / 2 + 45 * s, H * .95); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round";
      var tc = t % 16, ph = (t % BAT) / BAT, pulso = Math.exp(-ph * 6);
      var ergue = janela(tc, 4, 7.2, .7), sacode = janela(tc, 7.2, 9.2, .25), abaixa = janela(tc, 10, 13.2, .6);
      var mov = {
        ergue: ergue, x: Math.sin(t * Math.PI / 4) * 26 * (1 - ergue), y: Math.cos(t * Math.PI / (2 * BAT)) * 8 + abaixa * 26, ang: ergue * .17 - abaixa * .06,
        hx: -abaixa * 8, hy: -ergue * 18 + abaixa * 30, rot: Math.sin(t * 1.3) * .07 * (1 - sacode) + Math.sin(t * 28) * .1 * sacode + abaixa * .1 - ergue * .06,
        boca: .1 + pulso * .12 + ergue * .6 + abaixa * (.4 + .4 * Math.sin(t * 9)), orelha: Math.sin(t * 7) * .12, olho: Math.sin(t * .9) * 7, pisca: 0
      };
      var pc = (t + .7) % 3.3; mov.pisca = pc < .18 ? Math.sin(pc / .18 * Math.PI) : 0;
      /* fundo */
      el(80, -230, 230, 230, "rgba(233,160,106,.16)");
      c.fillStyle = "rgba(42,51,46,.14)"; el(DX, 6, 92, 10, "rgba(42,51,46,.14)");
      /* ---- tocador e tambor ---- */
      var ombE = { x: DX - 30, y: -246 }, ombD = { x: DX + 30, y: -246 };
      seg({ x: DX - 16, y: -150 }, { x: DX - 20, y: -4 }, 22, TINTA); seg({ x: DX + 16, y: -150 }, { x: DX + 20, y: -4 }, 22, TINTA);
      el(DX - 24, -4, 16, 7, "#111"); el(DX + 24, -4, 16, 7, "#111");
      c.fillStyle = ROUPA; c.strokeStyle = TINTA; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(DX - 36, -250); c.lineTo(DX + 36, -250); c.lineTo(DX + 30, -140); c.lineTo(DX - 30, -140); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = OURO; c.lineWidth = 2; for (var b = 0; b < 4; b++) { c.beginPath(); c.moveTo(DX - 8, -236 + b * 18); c.lineTo(DX + 8, -236 + b * 18); c.stroke(); }
      var cy = -284 + pulso * 3;
      seg({ x: DX, y: -250 }, { x: DX, y: cy + 16 }, 13, PELE);
      el(DX, cy, 19, 23, PELE, TINTA, 2);
      c.fillStyle = TINTA; c.beginPath(); c.arc(DX, cy - 4, 20, Math.PI * 1.05, Math.PI * 1.95); c.fill();
      c.fillStyle = VERM; c.fillRect(DX - 20, cy - 10, 40, 6);
      [0, 1].forEach(function (lado) {
        var off = lado ? BAT : 0, p = (((t - off) / (2 * BAT)) % 1 + 1) % 1;
        var h = p < .55 ? Math.sin(p / .55 * Math.PI / 2) : 1 - Math.pow((p - .55) / .45, 2);
        /* o cotovelo aponta sempre para fora: desce com a batida e sobe com a baqueta */
        var sg = lado ? -1 : 1, om = lado ? ombE : ombD, a1 = mix(.87, -.2, h), a2 = mix(2.8, 4.25, h);
        var k = { j: { x: om.x + sg * Math.cos(a1) * 46, y: om.y + Math.sin(a1) * 46 } }; k.p = { x: k.j.x + sg * Math.cos(a2) * 44, y: k.j.y + Math.sin(a2) * 44 };
        seg(om, k.j, 17, TINTA); seg(k.j, k.p, 14, TINTA); seg(om, k.j, 13, ROUPA); seg(k.j, k.p, 10, ROUPA);
        var ang = mix(Math.PI * .5 - .1, -Math.PI * .5 + .25, h); if (sg < 0) ang = Math.PI - ang;
        seg(k.p, { x: k.p.x + Math.cos(ang) * 48, y: k.p.y + Math.sin(ang) * 48 }, 5, MADEIRA);
        el(k.p.x, k.p.y, 7, 7, PELE, TINTA, 1.5);
      });
      /* tambor */
      seg({ x: DX - 44, y: -100 }, { x: DX - 64, y: 0 }, 7, MADEIRA); seg({ x: DX + 44, y: -100 }, { x: DX + 64, y: 0 }, 7, MADEIRA); seg({ x: DX - 54, y: -50 }, { x: DX + 54, y: -50 }, 5, MADEIRA);
      c.fillStyle = VERM; c.strokeStyle = TINTA; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(DX - 60, -168); c.bezierCurveTo(DX - 72, -145, DX - 72, -118, DX - 58, -98); c.lineTo(DX + 58, -98); c.bezierCurveTo(DX + 72, -118, DX + 72, -145, DX + 60, -168); c.closePath(); c.fill(); c.stroke();
      el(DX, -98, 58, 12, VERM_E, TINTA, 2.5);
      c.fillStyle = OURO; for (var n = -5; n <= 5; n++) { el(DX + n * 11, -160 + Math.abs(n) * .4, 2.6, 2.6, OURO); el(DX + n * 10.5, -106, 2.6, 2.6, OURO); }
      el(DX, -168, 60, 13, "#F3E3C3", TINTA, 2.5);
      var lb = Math.floor(t / BAT) % 2, tb = t % BAT, alfa = trava(1 - tb / .35, 0, 1);
      if (alfa > 0 && !calmo) {
        var ix = DX + (lb ? -16 : 16);
        c.strokeStyle = "rgba(165,83,27," + (alfa * .8).toFixed(3) + ")"; c.lineWidth = 2;
        c.beginPath(); c.ellipse(ix, -168, 6 + tb * 110, 1.5 + tb * 24, 0, 0, 7); c.stroke();
        c.lineWidth = 3; [-.5, 0, .5].forEach(function (q) { var a2 = -Math.PI / 2 + q, r1 = 24 + tb * 40, r2 = r1 + 14; c.beginPath(); c.moveTo(ix + Math.cos(a2) * r1, -176 + Math.sin(a2) * r1); c.lineTo(ix + Math.cos(a2) * r2, -176 + Math.sin(a2) * r2); c.stroke(); });
      }
      /* ---- o leão ---- */
      c.save(); c.translate(LX, 0); c.scale(ESCALA, ESCALA); c.translate(-470, -819); leao(t, mov); c.restore();
    }
    function tam() { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); desenha(atual); }
    new ResizeObserver(tam).observe(cv); tam();
    return { desenha: function (t) { atual = t; desenha(t); } };
  }

  /* ---------- Ciclos: itens que se revezam sozinhos até o visitante escolher um ---------- */
  var animas = [];
  $$("[data-ciclo]").forEach(function (box) {
    var itens = $$(".ciclo__item", box), paineis = $$(".ciclo__paineis > li", box), marcas = $$(".ciclo__marca", box), seg = +box.dataset.ciclo || 4, resta = seg, tocou = false, atualC = 0;
    function mostra(n) {
      atualC = n;
      itens.forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.n === n); });
      paineis.forEach(function (p) { p.classList.toggle("ativo", +p.dataset.n === n); });
      marcas.forEach(function (p) { p.classList.toggle("ativo", +p.dataset.n === n); });
      box.style.setProperty("--ativo", n);
      if (tocou) box.style.setProperty("--prog", 0);
    }
    itens.forEach(function (b) { b.addEventListener("click", function () { tocou = true; mostra(+b.dataset.n); }); });
    io.observe(box); visivel.set(box, false);
    if (!calmo) animas.push({ el: box, passo: function (dt) { if (tocou) return; resta -= dt; if (resta <= 0) { resta = seg; mostra((atualC + 1) % itens.length); } box.style.setProperty("--prog", (1 - resta / seg).toFixed(3)); } });
  });

  /* ---------- Mapas da China (estilizados) ---------- */
  var CHINA = [[135, 48.4], [133.9, 46.5], [133.1, 45], [131.9, 45.3], [131, 44.9], [131.3, 43.4], [130.6, 42.4], [130, 42.9], [128.9, 42], [128, 41.6], [126.9, 41.8], [125.3, 40.6], [124.3, 39.9], [122.9, 39.6], [121.6, 38.9], [121.3, 38.8], [121.6, 39.5], [122.2, 40.5], [121, 40.8], [120, 40.2], [119.5, 39.8], [118.9, 39.2], [118, 39.1], [117.7, 38.7], [117.8, 38.2], [118.6, 38], [119.2, 37.7], [119, 37.2], [119.6, 37.1], [120.7, 37.8], [121.6, 37.5], [122.6, 37.4], [122.3, 36.9], [120.6, 36.3], [120.1, 35.9], [119.4, 35.1], [119.3, 34.6], [120.2, 34.3], [120.5, 33.6], [120.9, 32.6], [121.5, 32.1], [121.9, 31.7], [121.9, 30.9], [121.3, 30.7], [120.7, 30.3], [121.6, 30], [121.9, 29.6], [121.4, 28.4], [120.8, 27.8], [120.3, 27.1], [119.8, 26.5], [119.6, 25.7], [119, 25.3], [118.6, 24.6], [118, 24.4], [117.4, 23.8], [116.6, 23.2], [115.6, 22.8], [114.9, 22.6], [114.2, 22.3], [113.6, 22.4], [113.1, 22], [112.3, 21.7], [111.5, 21.5], [110.6, 21.2], [110.3, 20.6], [110.2, 20.25], [109.8, 20.5], [109.7, 21.4], [109, 21.6], [108, 21.5], [106.7, 22], [106, 22.9], [105.3, 23.3], [104.4, 22.7], [103.9, 22.5], [102.2, 22.4], [101.6, 21.2], [100.2, 21.5], [99.5, 22.1], [99.3, 22.9], [98.7, 23.9], [97.7, 23.9], [98, 25.3], [98.7, 25.9], [98.7, 27.5], [97.3, 28.2], [96.1, 29], [95.2, 29.1], [94.3, 29.2], [93.4, 28.7], [92.5, 27.9], [91.6, 27.9], [89.6, 28.2], [88.8, 27.4], [88.1, 27.9], [86, 27.9], [85, 28.6], [84.1, 28.6], [83.2, 29.4], [82.1, 30.1], [81.1, 30.2], [80.2, 30.6], [79.2, 31.2], [78.7, 31.9], [78.4, 32.6], [78.7, 33.7], [79, 34.3], [78.2, 35.3], [77.8, 35.5], [76.8, 35.7], [75.9, 36.7], [74.9, 37.2], [74.8, 38.5], [73.8, 38.6], [73.7, 39.4], [74, 40.1], [75.6, 40.6], [76.5, 40.4], [77.6, 41], [78.6, 41.5], [80.2, 42.1], [80.3, 42.9], [80.8, 43.2], [80.4, 44.6], [80.2, 45], [82.5, 45.2], [82.3, 45.6], [83, 47.2], [84.8, 47], [85.6, 47.2], [85.8, 48.4], [86.8, 49.1], [87.8, 49.2], [88.6, 48.5], [89.8, 48], [90.7, 47.6], [91, 46.6], [90.9, 45.3], [93.5, 44.9], [95.4, 44.3], [96.4, 42.7], [97.2, 42.8], [100.8, 42.6], [103.7, 41.9], [105, 41.6], [106.8, 42.3], [109.5, 42.5], [110.4, 42.8], [111.9, 43.7], [111.4, 44.4], [112.6, 44.8], [114.1, 44.9], [115.4, 45.4], [116.6, 46.3], [117.4, 46.6], [118.4, 46.7], [119.7, 46.6], [119.9, 46.9], [118.5, 47.9], [117.4, 47.6], [115.6, 47.9], [116.2, 49.4], [117.4, 49.6], [118, 49.9], [119.2, 50.3], [119.8, 51.3], [120.8, 52.5], [122, 53.3], [123.5, 53.5], [125.5, 53.1], [126.4, 52.2], [127, 51.3], [127.5, 50.2], [128.6, 49.6], [130, 48.9], [130.7, 48.6], [131, 47.7], [132.5, 47.7], [133.5, 48.1], [134.7, 48.3]];
  var HAINAN = [[108.6, 19.2], [109.6, 20.1], [110.7, 20], [111, 19.6], [110.5, 18.6], [109.5, 18.2], [108.7, 18.5]];
  var YANGTZE = [[90.9, 33.4], [93, 33], [95.5, 32.9], [97.4, 32], [98.6, 31], [99.1, 29.3], [99.3, 28], [99.9, 26.9], [100.6, 27.6], [101.5, 26.6], [102.8, 26.3], [103.4, 27.2], [104, 28.2], [104.6, 28.8], [105.4, 28.9], [106.55, 29.56], [107.6, 30], [108.4, 30.8], [109.6, 31], [110.4, 30.9], [111.3, 30.7], [112.2, 30.3], [113.1, 29.4], [114.3, 30.6], [115.4, 29.9], [116, 29.7], [117, 30.5], [118, 31], [118.4, 31.3], [118.8, 32.1], [119.4, 32.2], [120.3, 31.9], [121.1, 31.8], [121.8, 31.4]];
  var AMARELO = [[95.9, 34.9], [97.5, 34.9], [99.2, 34.3], [100.5, 33.7], [101.6, 33.5], [102.3, 34.1], [101.6, 35.2], [100.6, 35.8], [101.7, 36], [102.9, 36.1], [103.8, 36.1], [104.6, 36.9], [105.2, 37.5], [106.3, 38.5], [106.8, 39.4], [106.8, 40.2], [107.4, 40.8], [108.7, 40.9], [110, 40.6], [111.2, 40.3], [111.3, 39.4], [110.9, 38.6], [110.5, 37.4], [110.6, 36.2], [110.4, 35.3], [110.3, 34.6], [111.2, 34.8], [112.4, 34.85], [113.6, 34.95], [114.3, 34.9], [115, 35.3], [115.6, 35.8], [116.3, 36.2], [117, 36.7], [118, 37.3], [118.6, 37.6], [119.2, 37.75]];
  function px(p) { return [((p[0] - 73) * 8.19).toFixed(1), ((54 - p[1]) * 10).toFixed(1)]; }
  function trilha(pts, fecha) { return "M" + pts.map(function (p) { return px(p).join(" "); }).join("L") + (fecha ? "Z" : ""); }
  $$(".mapa-china").forEach(function (fig) {
    var NSm = "http://www.w3.org/2000/svg", tipo = fig.dataset.mapa, divisa = fig.dataset.divisa === "amarelo" ? AMARELO : YANGTZE;
    var svg = document.createElementNS(NSm, "svg"); svg.setAttribute("viewBox", "0 0 510 365"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", fig.dataset.rotulo || "Mapa da China");
    var terra = trilha(CHINA, true) + trilha(HAINAN, true), h = "";
    h += '<defs><clipPath id="clip-' + tipo + '"><path d="' + terra + '"/></clipPath>';
    var ini = divisa[0], fim = divisa[divisa.length - 1];
    h += '<clipPath id="norte-' + tipo + '"><path d="' + trilha([[73, ini[1]]].concat(divisa, [[136, fim[1]], [136, 55], [73, 55]]), true) + '"/></clipPath></defs>';
    h += '<path class="mapa__terra" d="' + terra + '"/>';
    if (tipo === "norte-sul") {
      h += '<g clip-path="url(#clip-' + tipo + ')"><rect class="mapa__sul" x="0" y="0" width="510" height="365"/><rect class="mapa__norte" x="0" y="0" width="510" height="365" clip-path="url(#norte-' + tipo + ')"/></g>';
    }
    h += '<path class="mapa__contorno" pathLength="1" d="' + terra + '"/>';
    var rioF = tipo === "norte-sul" ? divisa : null;
    [[YANGTZE, "Rio Yangtze", "长江"], [AMARELO, "Rio Amarelo", "黄河"]].forEach(function (r) {
      var principal = r[0] === rioF;
      h += '<path class="mapa__rio' + (principal ? " mapa__rio--divisa" : "") + '" pathLength="1" d="' + trilha(r[0]) + '"/>';
      if (principal) h += '<path class="mapa__fluxo" d="' + trilha(r[0]) + '"/>';
    });
    if (tipo === "norte-sul") {
      h += '<g class="mapa__rotulo mapa__rotulo--norte"><text x="330" y="128" class="mapa__zh">北</text><text x="330" y="150">Norte</text></g>';
      h += '<g class="mapa__rotulo mapa__rotulo--sul"><text x="300" y="282" class="mapa__zh">南</text><text x="300" y="304">Sul</text></g>';
      var rl = divisa === YANGTZE ? ["Rio Yangtze 长江", 150, 205] : ["Rio Amarelo 黄河", 150, 170];
      h += '<text class="mapa__rio-nome" x="' + rl[1] + '" y="' + rl[2] + '">' + rl[0] + "</text>";
    } else {
      [[[111, 32.4], "武当山", "Wǔdāng", -1], [[113, 34.9], "陳家溝", "Chén Jiā Gōu", 1]].forEach(function (m, i) {
        var q = px(m[0]), x = +q[0], y = +q[1], lx = m[3] > 0 ? x + 18 : x - 18, ly = m[3] > 0 ? y - 30 : y + 34, an = m[3] > 0 ? "start" : "end";
        h += '<g class="mapa__ponto" style="--i:' + i + '"><circle class="mapa__onda" cx="' + x + '" cy="' + y + '" r="6"/><circle class="mapa__alvo" cx="' + x + '" cy="' + y + '" r="5"/>' +
          '<path class="mapa__linha" d="M' + x + " " + y + "L" + lx + " " + (ly - 6) + '"/>' +
          '<text x="' + lx + '" y="' + (ly - 10) + '" text-anchor="' + an + '" class="mapa__zh">' + m[1] + '</text><text x="' + lx + '" y="' + (ly + 8) + '" text-anchor="' + an + '">' + m[2] + "</text></g>";
      });
    }
    svg.innerHTML = h; fig.insertBefore(svg, fig.firstChild);
    if ("IntersectionObserver" in window && !calmo) { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fig.classList.add("visto"); ob.disconnect(); } }, { threshold: .35 }); ob.observe(fig); }
    else fig.classList.add("visto");
  });

  /* Blocos que entram em cena uma vez, quando aparecem na tela */
  $$("[data-surge]").forEach(function (el) {
    if (calmo || !("IntersectionObserver" in window)) { el.classList.add("visto"); return; }
    var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { el.classList.add("visto"); ob.disconnect(); } }, { threshold: .2 });
    ob.observe(el);
  });

  /* Um louva-a-deus em cada capa */
  function boteEm(m, p) {
    var s = m.ombro; p = naAbertura(s, p);
    var dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy) || 1, al = Math.min(d, 250), x = dx / d * al, y = dy / d * al;
    m.golpe([{ x: -58, y: -4, d: .13, k: 260, h: 14 }, { x: x, y: y, d: .15, k: 3600, h: -34, i: -.12, r2: true }, { x: x * .96, y: y * .96, d: .32, k: 900, h: -30 }, { x: -112, y: 50, d: .4, k: 90, h: 0 }]);
  }
  var capas = $$(".capa__tela").map(function (cv) {
    var capa = cv.parentElement, e = +(cv.dataset.escala || 1), m = Mantis(cv, { cor: COR, ancora: function (w, h) { var s = Math.min(h / 530, w / 820) * e; return { x: w - 300 * s, y: h - 15 * s, s: s }; } });
    io.observe(cv); visivel.set(cv, true);
    capa.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); m.olhar(m.local(e.clientX - r.left, e.clientY - r.top)); });
    capa.addEventListener("pointerdown", function (e) { if (e.target.closest("a,button")) return; var r = cv.getBoundingClientRect(), p = m.local(e.clientX - r.left, e.clientY - r.top); m.olhar(p); boteEm(m, p); });
    m.olhar({ x: -420, y: -300 });
    if (calmo) m.imediato();
    return { cv: cv, m: m, e: 1.5 };
  });

  /* Dança do Leão */
  var leoes = $$(".tela-leao").map(function (cv) { var k = { cv: cv, m: LeaoDanca(cv), t: 0 }; io.observe(cv); visivel.set(cv, false); return k; });

  /* Motor unico */
  if (!calmo && (mH || mG || mT || capas.length || tcCapas.length || yy || partes.length || leoes.length || animas.length)) {
    var ant = performance.now();
    (function laco(ag) {
      var dt = Math.min(.033, (ag - ant) / 1000); ant = ag;
      if (mH && visivel.get(cvH)) {
        ultimo -= dt; espera -= dt;
        var alvoP;
        if (ponteiro && ultimo > 0) alvoP = { x: ponteiro.x + 8, y: ponteiro.y - 6 };
        else alvoP = { x: -300 + Math.sin(ag * .0007) * 150, y: -290 + Math.cos(ag * .0011) * 110 };
        if (presa.viva) {
          presa.vx += ((alvoP.x - presa.x) * 7 - presa.vx * 3.2 + (Math.random() - .5) * 900) * dt;
          presa.vy += ((alvoP.y - presa.y) * 7 - presa.vy * 3.2 + (Math.random() - .5) * 900) * dt;
          presa.x += presa.vx * dt; presa.y += presa.vy * dt; presa.a = trava(presa.vx * .0012, -.3, .3);
          if (presa.vx > 70) presa.lado = -1; else if (presa.vx < -70) presa.lado = 1;
          mH.olhar({ x: presa.x, y: presa.y });
          var s = mH.ombro;
          if (!mH.ocupado && espera <= 0 && Math.hypot(presa.x - s.x, presa.y - s.y) < 235 && Math.abs(anguloFrente(s, presa)) <= ABERTURA) {
            var alvoB = { x: presa.x, y: presa.y };
            mH.golpe([
              { x: -58, y: -4, d: .15, k: 260, h: 14 },
              { x: alvoB.x - s.x, y: alvoB.y - s.y, d: .13, k: 3600, h: -34, i: -.12, r2: true, fim: function () { presa.viva = false; presa.volta = 2.6; } },
              { x: alvoB.x - s.x, y: alvoB.y - s.y, d: .34, k: 900, h: -30 },
              { x: -112, y: 50, d: .45, k: 90, h: 0 }
            ]);
            espera = 3.2;
          }
        } else {
          presa.volta -= dt;
          if (presa.volta <= 0) { presa.viva = true; presa.x = -640; presa.y = -420; presa.vx = presa.vy = 0; }
        }
        fundoH.desenha(ag / 1000);
        mH.passo(dt); mH.desenha();
      }
      if (mT && tocaT && visivel.get(cvT)) { tT = (tT + dt) % FORMA_DUR; mT.desenha(tT); }
      if (mG && visivel.get(cvG)) {
        if (!tocouG) { autoG -= dt; if (autoG <= 0) seleciona((gAtual + (autoG === -1 ? 0 : 1)) % 12, false); }
        mG.passo(dt); mG.desenha();
      }
      leoes.forEach(function (k) { if (!visivel.get(k.cv)) return; k.t += dt; k.m.desenha(k.t); });
      animas.forEach(function (a) { if (visivel.get(a.el)) a.passo(dt); });
      tcCapas.forEach(function (k) { if (!visivel.get(k.cv)) return; k.t = (k.t + dt) % FORMA_DUR; k.m.desenha(k.t); });
      if (yy && visivel.get(cvY)) yy.passo(dt, ag / 1000);
      if (partes.length && !tocouNome && visivel.get(palcoNome)) { autoNome -= dt; if (autoNome <= 0) { autoNome = 3.5; var at = $(".nome__parte[aria-pressed=true]"); mostraNome(((at ? +at.dataset.n : -1) + 1) % partes.length); } }
      capas.forEach(function (k) { if (!visivel.get(k.cv)) return; k.e -= dt; if (k.e <= 0 && !k.m.ocupado) { k.e = 5 + Math.random() * 4; boteEm(k.m, { x: -300 - Math.random() * 90, y: -250 - Math.random() * 90 }); } k.m.passo(dt); k.m.desenha(); });
      requestAnimationFrame(laco);
    })(ant);
  }

  /* ---------- A arvore ---------- */
  var alvoA = $("#arvore");
  if (alvoA) {
    var NS = "http://www.w3.org/2000/svg", nos = {}, H2 = 60, W_ARV = 4580, H_ARV = 1745;
    var CORES = { pt: "#2A332E", fa: "#6E9F6B", sd: "#5F82B5", op: "#AD6410", fs: "#8D6AA0", se: "#7E1F2E", no: "#A94E43", ps: "#1B7299", hk: "#1F6B36", "6h": "#BF4A14", ab: "#B58A1C", tt: "#6B6B66" };
    $$("#arvore-dados li").forEach(function (li) {
      var pz = li.textContent.split("|");
      li.textContent = pz[0].replace(/\//g, " ") + ", " + pz[1];
      nos[li.dataset.i] = {
        i: li.dataset.i, n: pz[0].split("/"), d: pz[1], x: +li.dataset.x, y: +li.dataset.y, w: +li.dataset.w, h: +li.dataset.h || H2, l: li.dataset.l || "",
        de: (li.dataset.de || "").split(" ").filter(Boolean).map(function (z) {
          var q = z.split(":");
          return { i: q[0], cor: q[1] || "pt", tr: /d/.test(q[2]), ida: /b/.test(q[2]), via: q[3] ? q[3].split(";").map(function (v) { return v.split(",").map(Number); }) : null };
        }),
        fi: [], fios: []
      };
    });
    var ids = Object.keys(nos);
    ids.forEach(function (k) { nos[k].de.forEach(function (d) { nos[d.i].fi.push(k); }); });
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W_ARV + " " + H_ARV); svg.setAttribute("width", W_ARV); svg.setAttribute("height", H_ARV); svg.setAttribute("role", "group"); svg.setAttribute("aria-label", "Árvore genealógica; a lista completa de nomes está em texto nesta página");
    var defs = document.createElementNS(NS, "defs");
    Object.keys(CORES).forEach(function (c2) {
      var m = document.createElementNS(NS, "marker"), pa = document.createElementNS(NS, "path");
      m.setAttribute("id", "seta-" + c2); m.setAttribute("viewBox", "0 0 10 10"); m.setAttribute("refX", "9"); m.setAttribute("refY", "5"); m.setAttribute("markerWidth", "9"); m.setAttribute("markerHeight", "9"); m.setAttribute("markerUnits", "userSpaceOnUse"); m.setAttribute("orient", "auto-start-reverse");
      pa.setAttribute("d", "M0 0L10 5L0 10Z"); pa.setAttribute("fill", CORES[c2]); m.appendChild(pa); defs.appendChild(m);
    });
    svg.appendChild(defs);
    ids.forEach(function (k) {
      var n = nos[k];
      n.de.forEach(function (d) {
        var p = nos[d.i], f = document.createElementNS(NS, "path"), tr;
        if (d.via) tr = "M" + d.via.map(function (v) { return v[0] + " " + v[1]; }).join("L");
        else { var y1 = p.y + p.h / 2, y2 = n.y - n.h / 2, ym = (y1 + y2) / 2; tr = "M" + p.x + " " + y1 + "V" + ym + "H" + n.x + "V" + y2; }
        f.setAttribute("d", tr); f.setAttribute("class", "fio" + (d.tr ? " fio--treinou" : "")); f.style.stroke = CORES[d.cor]; f.setAttribute("marker-end", "url(#seta-" + d.cor + ")");
        if (d.ida) f.setAttribute("marker-start", "url(#seta-" + d.cor + ")"); f.dataset.a = d.i; f.dataset.b = k; svg.appendChild(f); n.fios.push(f); p.fios.push(f);
      });
    });
    ids.forEach(function (k) {
      var n = nos[k], g = document.createElementNS(NS, "g"), r = document.createElementNS(NS, "rect"), linhas = n.n.concat(["(" + n.d + ")"]), passoL = linhas.length > 3 ? 13.5 : 15, y0 = n.y - (linhas.length - 1) * passoL / 2 + 4;
      g.setAttribute("class", "no" + (n.l ? " l-" + n.l : "") + (k === "caio" ? " no--prof" : "")); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", n.n.join(" ") + ", " + n.d);
      r.setAttribute("x", n.x - n.w / 2); r.setAttribute("y", n.y - n.h / 2); r.setAttribute("width", n.w); r.setAttribute("height", n.h);
      g.appendChild(r);
      linhas.forEach(function (t, i) { var a = document.createElementNS(NS, "text"); a.setAttribute("x", n.x); a.setAttribute("y", y0 + i * passoL); a.textContent = t; if (i === linhas.length - 1) a.setAttribute("class", "data"); g.appendChild(a); });
      svg.appendChild(g); n.g = g;
      function acao() { foca(k, true); $$(".filtro").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); }
      g.addEventListener("click", acao);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); acao(); } });
    });
    function foca(k, desc) {
      ids.forEach(function (x) { nos[x].g.classList.remove("aceso"); nos[x].fios.forEach(function (f) { f.classList.remove("aceso"); }); });
      if (!k) { svg.classList.remove("foco"); return; }
      svg.classList.add("foco");
      var vistos = {};
      (function sobe(x) { if (vistos[x]) return; vistos[x] = 1; nos[x].g.classList.add("aceso"); nos[x].de.forEach(function (d) { nos[x].fios.forEach(function (f) { if (f.dataset.a === d.i && f.dataset.b === x) f.classList.add("aceso"); }); sobe(d.i); }); })(k);
      if (desc) { var abaixo = {}; (function desce(x) { if (abaixo[x]) return; abaixo[x] = 1; nos[x].g.classList.add("aceso"); nos[x].fi.forEach(function (y) { nos[x].fios.forEach(function (f) { if (f.dataset.a === x && f.dataset.b === y) f.classList.add("aceso"); }); desce(y); }); })(k); }
    }
    alvoA.appendChild(svg);
    alvoA.scrollLeft = nos[ids[0]].x - alvoA.clientWidth / 2; // abre no fundador, no meio da árvore
    $$(".filtro").forEach(function (b, _, t) { b.addEventListener("click", function () { t.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); foca(b.dataset.alvo, false); }); });
  }

  /* ---------- Contador de visitas (rodapé) ----------
     Uma visita conta quando a pessoa fica pelo menos 30 s com o site aberto (somando as páginas da mesma sessão).
     O número mostrado é o total fechado às 6h (horário de Brasília) de cada dia; quem guarda é a função da Netlify. */
  var vis = $("[data-visitas]");
  if (vis && /^https?:$/.test(location.protocol)) {
    var URL_V = "/.netlify/functions/visitas";
    var mostraV = function (d) { if (d && typeof d.total === "number") { vis.textContent = d.total.toLocaleString("pt-BR") + (d.total === 1 ? " visita" : " visitas") + " ao site · atualizado todo dia às 6h"; vis.hidden = false; } };
    fetch(URL_V, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(mostraV).catch(function () {});
    var ss = null; try { ss = sessionStorage; } catch (e) {}
    var contada = false, seg = 0; try { contada = ss && ss.getItem("tld-contada") === "1"; seg = +(ss && ss.getItem("tld-seg")) || 0; } catch (e) {}
    if (!contada) {
      var relogio = setInterval(function () {
        if (document.visibilityState !== "visible") return;
        seg++; try { ss && ss.setItem("tld-seg", seg); } catch (e) {}
        if (seg < 30) return;
        clearInterval(relogio);
        try { ss && ss.setItem("tld-contada", "1"); } catch (e) {}
        fetch(URL_V, { method: "POST" }).catch(function () {});
      }, 1000);
    }
  }

/* ---------- As 5 Petalas ---------- */
  $$(".valores li").forEach(function (li) {
    function liga(on) { var p = $('.petala[data-p="' + li.dataset.p + '"]'); if (p) { p.classList.toggle("ativa", on); $("#lotus").classList.toggle("foco", on); } }
    li.addEventListener("mouseenter", function () { liga(true); }); li.addEventListener("mouseleave", function () { liga(false); });
    li.addEventListener("focus", function () { liga(true); }); li.addEventListener("blur", function () { liga(false); });
  });
  
})();