/* Sin zoom en ninguna app de DGP (regla de Daniel, 28/12/2026).
   Un solo archivo para todas las páginas: viewport sin escala, doble toque sin zoom y sin pellizco.
   Cada página nueva lo carga justo después de la etiqueta viewport (lo comprueba herramientas/lint_diseno.py). */
(function(){
  var m=document.querySelector('meta[name=viewport]');
  if(!m){ m=document.createElement('meta'); m.name='viewport'; document.head.appendChild(m); }
  m.content=(m.content||'width=device-width,initial-scale=1').replace(/,?\s*(maximum-scale|minimum-scale|user-scalable)\s*=\s*[^,]*/gi,'')+',maximum-scale=1,user-scalable=no';
  var st=document.createElement('style');
  st.textContent='html,body,button,a,input,select,textarea,label,summary,[role=button]{touch-action:manipulation}';
  document.head.appendChild(st);
  ['gesturestart','gesturechange','gestureend'].forEach(function(e){
    document.addEventListener(e,function(ev){ ev.preventDefault(); },{passive:false});
  });
})();
