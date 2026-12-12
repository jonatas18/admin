/* ==========================================================================
   Admin — código compartilhado por todas as páginas do painel.
   Expõe window.ADMIN. Cada página só precisa de:
     <header id="appbar"></header> e <aside id="sidebar"></aside> vazios,
     window.onAdminAuth = function(){ ... }  e  ADMIN.guard("/rota/");

   Índice
   1. Configuração
   2. Menu (dados)
   3. Shell (appbar + menu lateral)
   4. API pública (ADMIN): auth, formatação, leitura do Firebase
   5. Comportamento do menu
   ========================================================================== */
(function(){
  "use strict";


  /* 1. Configuração ------------------------------------------------------ */
  var OWNER_EMAIL = "jonatasnapivoski17@gmail.com";
  var SITE_URL    = "https://jonatasnapivosk.com.br/";
  var FIREBASE_CFG = {
    apiKey:"AIzaSyBf4xTjuJfo4kbbiScZoWvfaPEn54I0yoU",
    authDomain:"monitor-site-d5110.firebaseapp.com",
    databaseURL:"https://monitor-site-d5110-default-rtdb.firebaseio.com",
    projectId:"monitor-site-d5110",
    storageBucket:"monitor-site-d5110.firebasestorage.app",
    messagingSenderId:"376957048502",
    appId:"1:376957048502:web:35b17dcb576faa4e6a7817"
  };
  try{ if(!firebase.apps.length) firebase.initializeApp(FIREBASE_CFG); }catch(e){}


  /* 2. Menu (dados) ------------------------------------------------------
     Para adicionar uma página: inclua um item aqui. O HTML é gerado abaixo. */
  var ICONES = {
    visao:   '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    medicoes:'<line x1="4" y1="20" x2="20" y2="20"/><line x1="7" y1="16" x2="7" y2="11"/><line x1="12" y1="16" x2="12" y2="7"/><line x1="17" y1="16" x2="17" y2="4"/>',
    usuarios:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16.5 5.5a3 3 0 0 1 0 5.8"/><path d="M17.5 15.5c2.3.6 3.8 2 4.3 4.5"/>',
    operadoras:'<path d="M2.5 9a15 15 0 0 1 19 0"/><path d="M5.5 12.8a10 10 0 0 1 13 0"/><path d="M8.8 16.2a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.4" r="1.1" fill="currentColor" stroke="none"/>',
    servidores:'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><circle cx="7" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="7" cy="16.5" r="1" fill="currentColor" stroke="none"/>',
    monitoramento:'<path d="M3 12h4l3 8 4-16 3 8h4"/>',
    navegadores:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
    dispositivos:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><line x1="10.5" y1="18.5" x2="13.5" y2="18.5"/>',
    localizacoes:'<path d="M12 21s-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    mapas:   '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14"/><path d="M15 6v14"/>',
    logs:    '<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/>',
    mensagens:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
    protocolo:'<rect x="5" y="3" width="14" height="18" rx="2"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>',
    seguranca:'<path d="M12 2.5l7.5 2.8v6.1c0 4.9-3.2 9.1-7.5 10.6-4.3-1.5-7.5-5.7-7.5-10.6V5.3L12 2.5z"/><path d="M9 11.8l2.2 2.2 4-4.2"/>',
    config:  '<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="7" cy="18" r="2"/>',
    externo: '<path d="M14 4h6v6"/><path d="M20 4L10.5 13.5"/><path d="M20 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4H10"/>',
    sair:    '<path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9"/><path d="M16 8l4 4-4 4"/><line x1="20" y1="12" x2="9" y2="12"/>',
    menu:    '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>'
  };

  var MENU = [
    {rota:"/",              rotulo:"Visão geral",   icone:"visao"},
    {rota:"/medicoes/",     rotulo:"Medições",      icone:"medicoes"},
    {rota:"/usuarios/",     rotulo:"Usuários",      icone:"usuarios"},
    {rota:"/operadoras/",   rotulo:"Operadoras",    icone:"operadoras"},
    {rota:"/servidores/",   rotulo:"Servidores",    icone:"servidores"},
    {rota:"/monitoramento/", rotulo:"Monitoramento", icone:"monitoramento"},
    {rota:"/navegadores/",  rotulo:"Navegadores",   icone:"navegadores"},
    {rota:"/dispositivos/", rotulo:"Dispositivos",  icone:"dispositivos"},
    {rota:"/localizacoes/", rotulo:"Localizações",  icone:"localizacoes"},
    {rota:"/mapas/",        rotulo:"Mapas",         icone:"mapas"},
    {separador:true},
    {rota:"/logs/",          rotulo:"Logs",          icone:"logs"},
    {rota:"/mensagens/",     rotulo:"Mensagens",     icone:"mensagens"},
    {rota:"/protocolo/",     rotulo:"Protocolo",     icone:"protocolo"},
    {rota:"/seguranca/",     rotulo:"Segurança",     icone:"seguranca"},
    {rota:"/configuracoes/", rotulo:"Configurações", icone:"config"},
    {separador:true},
    {href:SITE_URL, rotulo:"Ver o site público", icone:"externo", externo:true}
  ];


  /* 3. Shell (appbar + menu lateral) ------------------------------------- */
  function svg(nome){
    return '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICONES[nome]+'</svg></span>';
  }

  function htmlItemMenu(it, i){   /* i = posição, usada no atraso da animação */
    if(it.separador) return '<div class="sep" style="--i:'+i+'"></div>';
    if(it.externo)   return '<a style="--i:'+i+'" href="'+it.href+'" target="_blank" rel="noopener">'+svg(it.icone)+' '+it.rotulo+'</a>';
    return '<a style="--i:'+i+'" data-r="'+it.rota+'" href="'+it.rota+'">'+svg(it.icone)+' '+it.rotulo+'</a>';
  }

  function htmlAppbar(){
    return '<button id="btn-menu" type="button" aria-label="Abrir menu"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICONES.menu+'</svg></button>'
      + '<div class="userchip">'
      +   '<span class="avatar" aria-hidden="true">JN</span>'
      +   '<span class="who"><small>Conectado como</small><b id="who-name">…</b></span>'
      +   '<button id="btn-sair" type="button" aria-label="Sair" title="Sair"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICONES.sair+'</svg><span>Sair</span></button>'
      + '</div>';
  }

  function htmlSidebar(){
    return '<div class="brand"><b>jonatasnapivosk.com.br</b></div>'
      + '<nav class="nav">'+MENU.map(htmlItemMenu).join("")+'</nav>';
  }

  /* injeta o shell nas páginas que têm #appbar / #sidebar vazios */
  function injetarShell(){
    var ap = document.getElementById("appbar");
    if(ap && !ap.hasChildNodes()) ap.innerHTML = htmlAppbar();
    var sb = document.getElementById("sidebar");
    if(sb && !sb.hasChildNodes()) sb.innerHTML = htmlSidebar();
    /* véu que cobre o resto da tela quando o menu abre no celular */
    if(!document.getElementById("scrim")){
      var sc = document.createElement("div");
      sc.className = "scrim"; sc.id = "scrim";
      document.body.appendChild(sc);
    }
  }


  /* 4. API pública (ADMIN) ----------------------------------------------- */
  /* Presença em tempo real: marca esta aba do Admin como online no mesmo
     nó private/presence do site principal, então o cartão "Online agora"
     conta quem está no site principal ou no Admin. O registro some
     sozinho ao sair (onDisconnect) e volta sozinho se a rede cair e voltar. */
  var presencaAdminIniciada = false;
  var presencaAdminRef = null;
  function registrarPresencaAdmin(){
    if(presencaAdminIniciada) return; presencaAdminIniciada = true;
    try{
      if(!window.firebase || !firebase.database) return;
      firebase.database().ref(".info/connected").on("value", function(snap){
        if(snap.val() === true){
          try{
            presencaAdminRef = firebase.database().ref("private/presence").push();
            presencaAdminRef.onDisconnect().remove();
            presencaAdminRef.set({at:new Date().toISOString(), pg:"admin", estado:"navegando"});
          }catch(e){}
        }
      });
      /* batimento: renova o horário do registro para o Admin só contar registros recentes */
      setInterval(function(){
        try{ if(presencaAdminRef) presencaAdminRef.update({at:new Date().toISOString()}); }catch(e){}
      }, 60000);
    }catch(e){}
  }

  function fmtNum(opcoes){
    return function(n){
      try{ return Number(n||0).toLocaleString("pt-BR", opcoes); }
      catch(e){ return String(n||0); }
    };
  }

  window.ADMIN = {
    ownerEmail: OWNER_EMAIL,

    /* Firebase */
    db:   function(){ return firebase.database(); },
    auth: function(){ return firebase.auth(); },
    isOwner: function(u){ return !!(u && u.email === OWNER_EMAIL); },

    /* exige login do dono; senão vai para /login/?next=... */
    guard: function(next){
      var n = next || location.pathname;
      firebase.auth().onAuthStateChanged(function(user){
        if(user && user.email === OWNER_EMAIL){
          document.documentElement.classList.add("auth-ok");
          /* fade-in do conteúdo quando a autenticação resolve */
          var m = document.querySelector("main");
          if(m) m.classList.add("ld-fade-in");
          var w = document.getElementById("who-name");
          if(w) w.textContent = "jonatasnapivosk";
          registrarPresencaAdmin();
          if(typeof window.onAdminAuth === "function") window.onAdminAuth(user);
        }else if(user && !user.isAnonymous){
          location.replace("/login/?next="+encodeURIComponent(n)+"&denied=1");
        }else{
          location.replace("/login/?next="+encodeURIComponent(n));
        }
      });
    },
    logout: function(){
      try{ firebase.auth().signOut(); }catch(e){}
      setTimeout(function(){ location.replace("/login/"); }, 300);
    },

    /* formatação */
    fmtInt:  fmtNum(),
    fmt1:    fmtNum({maximumFractionDigits:1}),
    fmt2:    fmtNum({maximumFractionDigits:2}),
    fmtData: function(ts){ try{ return new Date(Number(ts)).toLocaleString("pt-BR"); }catch(e){ return ""; } },
    esc: function(s){
      var mapa = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
      return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return mapa[c]; });
    },

    /* lê um nó com limite; retorna array de {_key, ...valor} ordenado por 'at' (mais recente primeiro) */
    lerNo: function(path, limit){
      return firebase.database().ref(path).orderByChild("at").limitToLast(limit||200).once("value").then(function(snap){
        var out=[];
        snap.forEach(function(ch){ var v=ch.val()||{}; v._key=ch.key; out.push(v); });
        out.sort(function(a,b){ return (b.at||0)-(a.at||0); });
        return out;
      });
    },

    /* ouve um nó em tempo real; cb recebe o array ordenado por 'at' a cada mudança (e na hora). Retorna função para parar de ouvir.
       Primeira pintura via REST (igual ao site principal): a leitura HTTP costuma
       chegar antes do websocket terminar de conectar; o listener em tempo real
       continua ligado e assume nas mudanças seguintes. Quem chegar primeiro
       desenha; a resposta REST atrasada nunca sobrescreve dado mais novo. */
    ouvirNo: function(path, limit, cb){
      var ref = firebase.database().ref(path).orderByChild("at").limitToLast(limit||200);
      var entregue = false;
      var fn = function(snap){
        var out=[];
        snap.forEach(function(ch){ var v=ch.val()||{}; v._key=ch.key; out.push(v); });
        out.sort(function(a,b){ return (b.at||0)-(a.at||0); });
        entregue = true;
        cb(out);
      };
      ref.on("value", fn);
      try{
        var url = FIREBASE_CFG.databaseURL + "/" + path + ".json?orderBy=%22at%22&limitToLast=" + (limit||200);
        var buscar = function(token){
          fetch(url + (token ? "&auth=" + encodeURIComponent(token) : ""), {cache:"no-store"})
            .then(function(r){ if(!r.ok) throw new Error("http "+r.status); return r.json(); })
            .then(function(dados){
              if(entregue) return;
              var out = [];
              if(dados) Object.keys(dados).forEach(function(k){ var v=dados[k]||{}; v._key=k; out.push(v); });
              out.sort(function(a,b){ return (b.at||0)-(a.at||0); });
              entregue = true;
              cb(out);
            })
            .catch(function(){ /* sem REST: o listener em tempo real entrega */ });
        };
        if(path.indexOf("public/") === 0){
          buscar(null);
        }else{
          var u = firebase.auth().currentUser;
          if(u && u.getIdToken) u.getIdToken().then(buscar).catch(function(){});
        }
      }catch(e){}
      return function(){ ref.off("value", fn); };
    }
  };


  /* 5. Comportamento do menu --------------------------------------------- */
  function fecharNav(){
    var side = document.querySelector(".sidebar");
    if(side) side.classList.remove("open");
    var sc = document.getElementById("scrim");
    if(sc) sc.classList.remove("on");
    document.body.classList.remove("nav-open");
  }

  function marcarItemAtivo(){
    var p = location.pathname.replace(/\/+$/,"") || "/";
    document.querySelectorAll(".nav a[data-r]").forEach(function(a){
      var r = a.getAttribute("data-r").replace(/\/+$/,"") || "/";
      if(r === p || (r !== "/" && p.indexOf(r) === 0)) a.classList.add("on");
    });
  }

  injetarShell();

  document.addEventListener("DOMContentLoaded", function(){
    injetarShell();
    marcarItemAtivo();

    var sair = document.getElementById("btn-sair");
    if(sair) sair.addEventListener("click", function(){ ADMIN.logout(); });

    var menu = document.getElementById("btn-menu");
    var side = document.querySelector(".sidebar");
    if(menu && side) menu.addEventListener("click", function(){
      var aberto = side.classList.toggle("open");
      var sc = document.getElementById("scrim");
      if(sc) sc.classList.toggle("on", aberto);
      document.body.classList.toggle("nav-open", aberto);
    });

    document.querySelectorAll(".nav a").forEach(function(a){
      a.addEventListener("click", fecharNav);
    });
    var scrim = document.getElementById("scrim");
    if(scrim) scrim.addEventListener("click", fecharNav);
  });
})();
