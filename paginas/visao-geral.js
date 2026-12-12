/* ==========================================================================
   Página: Visão geral (/)
   Depende de admin.js (window.ADMIN) e do Firebase.

   Índice
   1. Constantes e helpers
   2. Cálculos
   3. Renderização
   4. Carregamento
   ========================================================================== */
(function(){
  "use strict";


  /* 1. Constantes e helpers ---------------------------------------------- */
  var DIA = 24*60*60*1000;
  var DIAS_GRAFICO = 30;
  var TOP_N = 8;
  var LIMITE_LEITURA = 500;
  var SERVIDORES = [
    {nome:"Cloudflare", url:"https://speed.cloudflare.com/__down?bytes=0"},
    {nome:"M-Lab",      url:"https://ndt7.measurementlab.net/"}
  ];

  function $(id){ return document.getElementById(id); }
  function texto(id, valor){ $(id).textContent = valor; }
  function ehNumero(v){ return typeof v === "number"; }
  function semDado(arr){ return !arr.length; }


  /* 2. Cálculos ---------------------------------------------------------- */
  function media(arr){
    if(!arr.length) return null;
    var s = 0;
    for(var i=0;i<arr.length;i++) s += arr[i];
    return s/arr.length;
  }

  function valores(hist, campo){
    var out = [];
    hist.forEach(function(t){ if(ehNumero(t[campo])) out.push(t[campo]); });
    return out;
  }

  /* uma medição "com problema" não tem download > 0 ou upload >= 0 */
  function comFalha(t){
    return !(ehNumero(t.d) && t.d > 0) || !(ehNumero(t.u) && t.u >= 0);
  }

  function resumir(hist, agora){
    var inicioHoje = new Date(agora); inicioHoje.setHours(0,0,0,0);
    var r = {total:hist.length, hoje:0, d7:0, d30:0, falhas:0};
    hist.forEach(function(t){
      var at = t.at || 0;
      if(at >= inicioHoje.getTime()) r.hoje++;
      if(at >= agora - 7*DIA)  r.d7++;
      if(at >= agora - 30*DIA) r.d30++;
      if(comFalha(t)) r.falhas++;
    });
    r.down   = media(valores(hist, "d"));
    r.up     = media(valores(hist, "u"));
    r.ping   = media(valores(hist, "p"));
    r.jitter = media(valores(hist, "jit"));
    r.taxaFalha = r.total ? (r.falhas / r.total * 100) : 0;
    return r;
  }

  function medicoesPorDia(hist, agora){
    var hoje0 = new Date(agora); hoje0.setHours(0,0,0,0);
    var dias = [];
    for(var i=DIAS_GRAFICO-1; i>=0; i--){
      var ini = new Date(hoje0); ini.setDate(ini.getDate() - i);
      var fim = new Date(ini);   fim.setDate(fim.getDate() + 1);
      dias.push({rot: ini.getDate()+"/"+(ini.getMonth()+1), ini: ini.getTime(), fim: fim.getTime(), n: 0});
    }
    hist.forEach(function(t){
      for(var j=0;j<dias.length;j++){
        if(t.at >= dias[j].ini && t.at < dias[j].fim){ dias[j].n++; break; }
      }
    });
    return dias;
  }

  function contarPor(research, campo){
    var mapa = {};
    research.forEach(function(r){
      var chave = (r[campo] || "").trim() || "Não identificado";
      mapa[chave] = (mapa[chave] || 0) + 1;
    });
    return mapa;
  }

  function ipsDistintos(research){
    var ips = {};
    research.forEach(function(r){ if(r.ip) ips[r.ip] = 1; });
    return Object.keys(ips).length;
  }


  /* 3. Renderização ------------------------------------------------------ */
  function mostrarKpis(r, hist){
    var A = window.ADMIN;
    function m(v){ return v == null ? "–" : A.fmt1(v); }

    texto("k-total",   A.fmtInt(r.total));
    texto("k-total-d", hist.length ? "Último: " + A.fmtData(hist[0].at) : "—");
    texto("k-hoje",    A.fmtInt(r.hoje));
    texto("k-7d",      A.fmtInt(r.d7));
    texto("k-30d",     A.fmtInt(r.d30));
    texto("k-down",    m(r.down));
    texto("k-up",      m(r.up));
    texto("k-ping",    m(r.ping));
    texto("k-jitter",  m(r.jitter));
    texto("k-falha",   A.fmt1(r.taxaFalha) + "%");
    texto("k-falha-d", A.fmtInt(r.falhas) + " registros com problema em " + A.fmtInt(r.total));
  }

  var ultimoGrafico = null;

  /* o canvas acompanha a largura real do card (e a densidade de pixels da tela) */
  function desenharGrafico(dias){
    ultimoGrafico = dias;
    var sk = $("graf-sk"); if(sk) sk.remove();   /* tira o skeleton do gráfico */
    var cv = $("graf-dia"), ctx = cv.getContext("2d");
    var W = cv.clientWidth || 640, H = 220, pad = 28;
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var max = 0;
    dias.forEach(function(d){ if(d.n > max) max = d.n; });
    if(max === 0) max = 1;

    ctx.strokeStyle = "#1f2d3d"; ctx.fillStyle = "#7d91a6"; ctx.font = "11px sans-serif";
    ctx.beginPath(); ctx.moveTo(pad,8); ctx.lineTo(pad,H-22); ctx.lineTo(W-8,H-22); ctx.stroke();

    var bw = (W - pad - 16) / dias.length;
    var passo = W < 460 ? 7 : 5;   /* menos rótulos em telas estreitas */
    dias.forEach(function(d, i){
      var h = (d.n / max) * (H - 40);
      var x = pad + 4 + i*bw, y = H - 22 - h;
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(x, y, Math.max(2, bw-6), h);
      if(i % passo === 0 || i === dias.length-1){ ctx.fillStyle = "#7d91a6"; ctx.fillText(d.rot, x, H-8); }
    });
    ctx.fillStyle = "#7d91a6"; ctx.fillText("máx/dia: " + max, pad, 16);
  }

  function mostrarRecentes(hist){
    var A = window.ADMIN, el = $("recentes");
    var rec = hist.slice(0, TOP_N);
    if(semDado(rec)){ el.innerHTML = '<p class="mut">Sem medições.</p>'; if(window.Loading) window.Loading.estado(el,"vazio",{texto:"Sem medições."}); return; }

    function c(v){ return ehNumero(v) ? A.fmt1(v) : "–"; }
    var h = '<table><thead><tr><th>Data</th><th class="num">Down</th><th class="num">Up</th><th class="num">Ping</th><th>Servidor</th></tr></thead><tbody>';
    rec.forEach(function(t){
      h += '<tr data-abrir="'+A.esc(t._key||"")+'" title="Abrir detalhe da medição" style="cursor:pointer"><td>'+A.fmtData(t.at)+'</td><td class="num">'+c(t.d)+'</td><td class="num">'+c(t.u)+'</td><td class="num">'+c(t.p)+'</td><td>'+A.esc(t.srv||"")+'</td></tr>';
    });
    el.innerHTML = h + '</tbody></table>';
    /* tocar numa medição recente abre o detalhe dela em Medições */
    el.querySelectorAll("tr[data-abrir]").forEach(function(tr){
      tr.addEventListener("click", function(){
        var k = tr.getAttribute("data-abrir");
        if(k) location.href = "/medicoes/?id=" + encodeURIComponent(k);
      });
    });
  }

  function mostrarTop(el, mapa, rotulo){
    var A = window.ADMIN;
    var arr = Object.keys(mapa).map(function(k){ return [k, mapa[k]]; });
    arr.sort(function(a,b){ return b[1]-a[1]; });
    arr = arr.slice(0, TOP_N);
    if(semDado(arr)){ el.innerHTML = '<p class="mut">Sem dados.</p>'; if(window.Loading) window.Loading.estado(el,"vazio",{texto:"Sem dados."}); return; }

    var tot = 0;
    arr.forEach(function(x){ tot += x[1]; });
    var html = '<table><thead><tr><th>'+rotulo+'</th><th class="num">Testes</th><th style="width:45%">%</th></tr></thead><tbody>';
    arr.forEach(function(x){
      var pc = tot ? Math.round(x[1]/tot*100) : 0;
      html += '<tr><td>'+A.esc(x[0]||"Não identificado")+'</td><td class="num">'+A.fmtInt(x[1])+'</td><td><div class="bar"><i style="width:'+pc+'%"></i></div></td></tr>';
    });
    el.innerHTML = html + '</tbody></table>';
  }

  /* testa se os servidores de medição respondem (no-cors: só importa se a rede respondeu) */
  function verificarServidores(){
    var online = 0, feito = 0;
    SERVIDORES.forEach(function(s){
      fetch(s.url, {method:"GET", mode:"no-cors", cache:"no-store"})
        .then(function(){ online++; })
        .catch(function(){})
        .finally(function(){
          feito++;
          if(feito === SERVIDORES.length){
            texto("k-serv", online + "/" + SERVIDORES.length);
            texto("k-serv-d", online === SERVIDORES.length ? "Todos online" : (SERVIDORES.length - online) + " offline");
          }
        });
    });
  }


  /* 4. Carregamento em tempo real --------------------------------------- */
  var ultHist = null, ultRes = null;

  /* desenha tudo com os dados mais recentes já recebidos */
  /* desenha cada parte assim que o nó dela chega: os KPIs e as recentes
     (histórico público) não esperam a pesquisa privada, e vice-versa */
  function renderizar(){
    var A = window.ADMIN;
    var agora = Date.now();
    if(ultHist){
      var resumo = resumir(ultHist, agora);
      mostrarKpis(resumo, ultHist);
      desenharGrafico(medicoesPorDia(ultHist, agora));
      texto("graf-dia-leg", "Total nos últimos 30 dias: " + A.fmtInt(resumo.d30) + " medições.");
      mostrarRecentes(ultHist);
    }
    if(ultRes){
      texto("k-usuarios", A.fmtInt(ipsDistintos(ultRes)));
      mostrarTop($("por-op"),  contarPor(ultRes, "isp"), "Operadora");
      mostrarTop($("por-nav"), contarPor(ultRes, "brw"), "Navegador");
    }
  }

  /* ouve os dois nós: cada teste novo redesenha a página na hora, sem recarregar */
  function iniciarTempoReal(){
    var A = window.ADMIN;
    texto("erro", "");
    A.ouvirNo("public/history", LIMITE_LEITURA, function(hist){
      ultHist = hist;
      renderizar();
    });
    A.ouvirNo("private/research", LIMITE_LEITURA, function(research){
      ultRes = research;
      renderizar();
    });
    /* quantas pessoas estão no site agora (presença em tempo real).
       Só conta registros com horário recente (últimos 3 minutos): um
       registro parado não infla a contagem. Mostra também quantos estão
       fazendo o teste e quantos estão só navegando. */
    A.ouvirNo("private/presence", 500, function(pres){
      var agora = Date.now(), n = 0, testando = 0;
      (pres || []).forEach(function(p){
        var t = p && p.at ? Date.parse(p.at) : 0;
        if(!t || agora - t > 3*60*1000) return;
        n++;
        if(p.estado === "testando") testando++;
      });
      var navegando = n - testando;
      texto("k-online", A.fmtInt(n));
      if(n === 0){
        texto("k-online-d", "Ninguém no site agora");
      }else if(testando > 0 && navegando > 0){
        texto("k-online-d", testando + " testando · " + navegando + " só navegando");
      }else if(testando > 0){
        texto("k-online-d", testando === 1 ? "1 pessoa fazendo o teste" : testando + " pessoas fazendo o teste");
      }else{
        texto("k-online-d", n === 1 ? "1 pessoa só navegando" : n + " pessoas só navegando");
      }
    });
    verificarServidores();
  }

  /* "Atualizar" redesenha com o que já chegou e testa os servidores de novo */
  function carregar(){
    renderizar();
    verificarServidores();
  }

  var tResize;
  window.addEventListener("resize", function(){
    clearTimeout(tResize);
    tResize = setTimeout(function(){ if(ultimoGrafico) desenharGrafico(ultimoGrafico); }, 150);
  });

  $("btn-atualizar").addEventListener("click", carregar);
  window.onAdminAuth = iniciarTempoReal;
  ADMIN.guard("/");
})();
