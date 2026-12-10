/* Admin compartilhado: Firebase, guarda de auth, menu lateral, utilidades */
(function(){
  "use strict";
  var OWNER_EMAIL = "jonatasnapivoski17@gmail.com";
  var CFG = {apiKey:"AIzaSyBf4xTjuJfo4kbbiScZoWvfaPEn54I0yoU",authDomain:"monitor-site-d5110.firebaseapp.com",databaseURL:"https://monitor-site-d5110-default-rtdb.firebaseio.com",projectId:"monitor-site-d5110",storageBucket:"monitor-site-d5110.firebasestorage.app",messagingSenderId:"376957048502",appId:"1:376957048502:web:35b17dcb576faa4e6a7817"};
  try{ if(!firebase.apps.length) firebase.initializeApp(CFG); }catch(e){}
  /* ---- Shell único do Admin (topo + menu): definido uma só vez aqui ---- */
  var SHELL_APPBAR = `<div class="brand-mini"><span class="mark">JN</span><b>Admin</b></div>
  <button id="btn-menu" type="button" aria-label="Abrir menu"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg></button>
  <div class="userchip">
    <span class="who"><small>Conectado como</small><b id="who-name">…</b></span>
    <button id="btn-sair" type="button">Sair</button>
  </div>`;
  var SHELL_SIDEBAR = `<div class="brand"><span class="mark">JN</span><div><b>Admin</b><span>jonatasnapivosk.com.br</span></div></div>
    <nav class="nav">
      <a data-r="/" href="/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></span> Visão geral</a>
      <a data-r="/medicoes/" href="/medicoes/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="20" x2="20" y2="20"/><line x1="7" y1="16" x2="7" y2="11"/><line x1="12" y1="16" x2="12" y2="7"/><line x1="17" y1="16" x2="17" y2="4"/></svg></span> Medições</a>
      <a data-r="/usuarios/" href="/usuarios/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16.5 5.5a3 3 0 0 1 0 5.8"/><path d="M17.5 15.5c2.3.6 3.8 2 4.3 4.5"/></svg></span> Usuários</a>
      <a data-r="/operadoras/" href="/operadoras/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9a15 15 0 0 1 19 0"/><path d="M5.5 12.8a10 10 0 0 1 13 0"/><path d="M8.8 16.2a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.4" r="1.1" fill="currentColor" stroke="none"/></svg></span> Operadoras</a>
      <a data-r="/servidores/" href="/servidores/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><circle cx="7" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="7" cy="16.5" r="1" fill="currentColor" stroke="none"/></svg></span> Servidores</a>
      <a data-r="/navegadores/" href="/navegadores/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg></span> Navegadores</a>
      <a data-r="/dispositivos/" href="/dispositivos/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><line x1="10.5" y1="18.5" x2="13.5" y2="18.5"/></svg></span> Dispositivos</a>
      <a data-r="/localizacoes/" href="/localizacoes/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span> Localizações</a>
      <a data-r="/mapas/" href="/mapas/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14"/><path d="M15 6v14"/></svg></span> Mapas</a>
      <div class="sep"></div>
      <a data-r="/logs/" href="/logs/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/></svg></span> Logs</a>
      <a data-r="/seguranca/" href="/seguranca/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 2.8v6.1c0 4.9-3.2 9.1-7.5 10.6-4.3-1.5-7.5-5.7-7.5-10.6V5.3L12 2.5z"/><path d="M9 11.8l2.2 2.2 4-4.2"/></svg></span> Segurança</a>
      <a data-r="/configuracoes/" href="/configuracoes/"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="7" cy="18" r="2"/></svg></span> Configurações</a>
      <div class="sep"></div>
      <a href="https://jonatasnapivosk.com.br/" target="_blank" rel="noopener"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4L10.5 13.5"/><path d="M20 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4H10"/></svg></span> Ver o site público</a>
    </nav>`;
  /* injeta o shell nas páginas que têm os containers vazios #appbar / #sidebar */
  function injetarShell(){
    var ap = document.getElementById("appbar");
    if(ap && !ap.hasChildNodes()) ap.innerHTML = SHELL_APPBAR;
    var sb = document.getElementById("sidebar");
    if(sb && !sb.hasChildNodes()) sb.innerHTML = SHELL_SIDEBAR;
    /* véu que cobre o resto da tela quando o menu abre no celular */
    if(!document.getElementById("scrim")){
      var sc = document.createElement("div");
      sc.className = "scrim"; sc.id = "scrim";
      document.body.appendChild(sc);
    }
  }
  function fecharNav(){
    var side = document.querySelector(".sidebar");
    if(side) side.classList.remove("open");
    var sc = document.getElementById("scrim");
    if(sc) sc.classList.remove("on");
    document.body.classList.remove("nav-open");
  }
  injetarShell();
  window.ADMIN = {
    ownerEmail: OWNER_EMAIL,
    db: function(){ return firebase.database(); },
    auth: function(){ return firebase.auth(); },
    isOwner: function(u){ return !!(u && u.email === OWNER_EMAIL); },
    /* exige login do dono; senao vai para /login/?next=... */
    guard: function(next){
      var n = next || location.pathname;
      firebase.auth().onAuthStateChanged(function(user){
        if(user && user.email === OWNER_EMAIL){
          document.documentElement.classList.add("auth-ok");
          var w = document.getElementById("who-name");
          if(w) w.textContent = "jonatasnapivosk";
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
    fmtInt: function(n){ try{ return Number(n||0).toLocaleString("pt-BR"); }catch(e){ return String(n||0); } },
    fmt1: function(n){ try{ return Number(n||0).toLocaleString("pt-BR",{maximumFractionDigits:1}); }catch(e){ return String(n||0); } },
    fmt2: function(n){ try{ return Number(n||0).toLocaleString("pt-BR",{maximumFractionDigits:2}); }catch(e){ return String(n||0); } },
    fmtData: function(ts){ try{ return new Date(Number(ts)).toLocaleString("pt-BR"); }catch(e){ return ""; } },
    esc: function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); },
    /* lê um nó com limite; retorna array de {key, ...val} ordenado por 'at' */
    lerNo: function(path, limit){
      return firebase.database().ref(path).orderByChild("at").limitToLast(limit||200).once("value").then(function(snap){
        var out=[]; snap.forEach(function(ch){ var v=ch.val()||{}; v._key=ch.key; out.push(v); });
        out.sort(function(a,b){ return (b.at||0)-(a.at||0); });
        return out;
      });
    }
  };
  /* marca o item ativo do menu e liga o botão sair */
  document.addEventListener("DOMContentLoaded", function(){
    injetarShell();
    var p = location.pathname.replace(/\/+$/,"") || "/";
    document.querySelectorAll(".nav a[data-r]").forEach(function(a){
      var r = a.getAttribute("data-r").replace(/\/+$/,"") || "/";
      if(r === p || (r !== "/" && p.indexOf(r) === 0)) a.classList.add("on");
    });
    var out = document.getElementById("btn-sair");
    if(out) out.addEventListener("click", function(){ ADMIN.logout(); });
    var menu = document.getElementById("btn-menu");
    var side = document.querySelector(".sidebar");
    if(menu && side) menu.addEventListener("click", function(){
      var open = side.classList.toggle("open");
      var sc = document.getElementById("scrim");
      if(sc) sc.classList.toggle("on", open);
      document.body.classList.toggle("nav-open", open);
    });
    document.querySelectorAll(".nav a").forEach(function(a){
      a.addEventListener("click", function(){ fecharNav(); });
    });
    var sc0 = document.getElementById("scrim");
    if(sc0) sc0.addEventListener("click", function(){ fecharNav(); });
  });
})();
