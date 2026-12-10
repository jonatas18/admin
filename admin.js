/* Admin compartilhado: Firebase, guarda de auth, menu lateral, utilidades */
(function(){
  "use strict";
  var OWNER_EMAIL = "jonatasnapivoski17@gmail.com";
  var CFG = {apiKey:"AIzaSyBf4xTjuJfo4kbbiScZoWvfaPEn54I0yoU",authDomain:"monitor-site-d5110.firebaseapp.com",databaseURL:"https://monitor-site-d5110-default-rtdb.firebaseio.com",projectId:"monitor-site-d5110",storageBucket:"monitor-site-d5110.firebasestorage.app",messagingSenderId:"376957048502",appId:"1:376957048502:web:35b17dcb576faa4e6a7817"};
  try{ if(!firebase.apps.length) firebase.initializeApp(CFG); }catch(e){}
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
    var p = location.pathname.replace(/\/+$/,"") || "/";
    document.querySelectorAll(".nav a[data-r]").forEach(function(a){
      var r = a.getAttribute("data-r").replace(/\/+$/,"") || "/";
      if(r === p || (r !== "/" && p.indexOf(r) === 0)) a.classList.add("on");
    });
    var out = document.getElementById("btn-sair");
    if(out) out.addEventListener("click", function(){ ADMIN.logout(); });
    var menu = document.getElementById("btn-menu");
    var side = document.querySelector(".sidebar");
    if(menu && side) menu.addEventListener("click", function(){ side.classList.toggle("open"); });
    document.querySelectorAll(".nav a").forEach(function(a){
      a.addEventListener("click", function(){ if(side) side.classList.remove("open"); });
    });
  });
})();
