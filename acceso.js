/* Acceso común de DGP: ninguna página se muestra sin sesión iniciada.
   Usa la misma sesión que el resto de la web (Supabase guarda una sola por dirección). */
(function(){
  var URL0='https://qtnqupcfgooazjzkpmtx.supabase.co', KEY='sb_publishable_brvDWgh8e_IrS8NWDvt7xg_rbL2dqcd';
  var ROOT=document.documentElement;
  var st=document.createElement('style');
  st.id='dgp-acceso-css';
  st.textContent='html.dgp-bloq body>*:not(#dgp-acceso){display:none!important}'
   +'#dgp-acceso{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:#111318;color:#eef0f4;font:16px/1.45 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'
   +'#dgp-acceso form{width:100%;max-width:340px;display:flex;flex-direction:column;gap:12px}'
   +'#dgp-acceso h1{font-size:1.6rem;margin:0 0 4px}'
   +'#dgp-acceso input{font:inherit;font-size:16px;padding:12px 14px;border-radius:10px;border:1px solid #2b2f3a;background:#1b1e26;color:#eef0f4}'
   +'#dgp-acceso input:focus{outline:0;border-color:#f5b800}'
   +'#dgp-acceso button{font:inherit;font-weight:700;padding:12px;border-radius:10px;border:1px solid #f5b800;background:transparent;color:#f5b800;cursor:pointer}'
   +'#dgp-acceso .m{min-height:1.2em;color:#ff7070;font-size:.9rem}';
  (document.head||ROOT).appendChild(st);
  ROOT.classList.add('dgp-bloq');
  function abrir(){ ROOT.classList.remove('dgp-bloq'); var o=document.getElementById('dgp-acceso'); if(o) o.remove(); }
  function pedir(sb){
    function pintar(){
      if(document.getElementById('dgp-acceso')) return;
      var d=document.createElement('div'); d.id='dgp-acceso';
      d.innerHTML='<form><h1>Acceso</h1>'
        +'<input id="dgpEm" type="email" placeholder="Correo" aria-label="Correo" autocomplete="username" required>'
        +'<input id="dgpPw" type="password" placeholder="Contraseña" aria-label="Contraseña" autocomplete="current-password" required>'
        +'<button>Entrar</button><div class="m" id="dgpMs" role="alert"></div></form>';
      (document.body||ROOT).appendChild(d);
      d.querySelector('form').addEventListener('submit',async function(e){
        e.preventDefault();
        var r=await sb.auth.signInWithPassword({email:document.getElementById('dgpEm').value.trim(),password:document.getElementById('dgpPw').value});
        if(r&&r.error){ document.getElementById('dgpMs').textContent='Correo o contraseña incorrectos'; }
        else { abrir(); location.reload(); }
      });
    }
    if(document.body) pintar(); else document.addEventListener('DOMContentLoaded',pintar);
  }
  function arrancar(){
    try{
      var sb=window.supabase.createClient(URL0,KEY);
      sb.auth.getSession().then(function(r){
        var s=r&&r.data&&r.data.session;
        if(s) abrir(); else pedir(sb);
      }).catch(function(){ pedir(sb); });
    }catch(e){ pedir({auth:{signInWithPassword:async function(){return {error:true}}}}); }
  }
  if(window.supabase&&window.supabase.createClient) arrancar();
  else{
    var s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.0/dist/umd/supabase.min.js';
    s.onload=arrancar; s.onerror=function(){ pedir({auth:{signInWithPassword:async function(){return {error:true}}}}); };
    (document.head||ROOT).appendChild(s);
  }
})();
