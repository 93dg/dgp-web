/* Reportes DGP: botón flotante + editor sobre captura. Necesita un cliente Supabase global `sb` (schema personal). */
(function(){
  'use strict';
  const H2C='https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
  const ETQ=['Diseño','Color','Tamaño','Texto','Sitio','Fallo'];
  const KCOLA='dgp-rep-cola',KIMG='dgp-rep-img';
  const $c=(t,p={})=>Object.assign(document.createElement(t),p);
  const cli=()=>typeof sb!=='undefined'?sb:null;
  const conTiempo=(pr,ms,txt)=>Promise.race([pr,new Promise((_,r)=>setTimeout(()=>r(new Error(txt||'tiempo agotado')),ms))]);
  const esp=ms=>new Promise(r=>setTimeout(r,ms));
  const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(_){return []}};
  const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
  const seccion=()=>{const t=document.getElementById('ptitle');return (t&&t.textContent.trim())||document.title||'Pantalla'};

  /* ---------- estilos ---------- */
  const css=`
#rep-btn{position:fixed;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));width:40px;height:40px;border-radius:50%;border:1px solid rgba(127,127,127,.35);background:rgba(20,22,28,.72);color:#fff;display:grid;place-items:center;z-index:70;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:0;box-shadow:0 4px 14px rgba(0,0,0,.25)}
#rep-btn svg{width:19px;height:19px}
#rep-btn .rp-n{font-weight:800;font-size:.95rem;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
#rep-btn.rp-hay{border-color:rgba(255,184,28,.8);color:#ffb81c}
#rep-ed{position:fixed;inset:0;z-index:1000;background:#0b0d12;color:#e9edf3;display:flex;flex-direction:column;font:15px/1.35 system-ui,-apple-system,sans-serif;touch-action:none}
#rep-ed *{box-sizing:border-box}
#rep-ed button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
#rep-ed .rp-top{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px}
#rep-ed .rp-top b{flex:1;font-size:1rem}
#rep-ed .rp-ib{height:38px;padding:0 12px;border-radius:10px;border:1px solid #2a2f3a!important;font-weight:600}
#rep-ed .rp-zona{position:relative;flex:none;display:flex;justify-content:center;align-items:center;overflow:hidden}
#rep-ed .rp-zona canvas{position:absolute;touch-action:none;border-radius:8px}
#rep-ed .rp-herr{display:flex;gap:6px;padding:8px 10px 0;justify-content:center}
#rep-ed .rp-herr button{flex:1;max-width:120px;height:38px;border-radius:10px;border:1px solid #2a2f3a!important;font-weight:600;font-size:.9rem;display:flex;align-items:center;justify-content:center;gap:6px}
#rep-ed .rp-herr button.on{background:#e9edf3;color:#0b0d12;border-color:#e9edf3!important}
#rep-ed .rp-herr svg{width:16px;height:16px}
#rep-ed .rp-etq{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px 0;justify-content:center}
#rep-ed .rp-etq button{padding:6px 11px;border-radius:8px;border:1px solid #2a2f3a!important;font-size:.85rem;font-weight:600;color:#9aa3b2}
#rep-ed .rp-etq button.on{border-color:#f5b301!important;color:#f5b301;background:rgba(245,179,1,.12)}
#rep-ed .rp-pie{position:fixed;left:0;right:0;bottom:0;background:#0b0d12;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-top:1px solid #1d222c}
#rep-ed .rp-refs{display:flex;gap:6px;margin-bottom:6px;overflow-x:auto}
#rep-ed .rp-refs:empty{display:none}
#rep-ed .rp-refs div{position:relative;flex:none}
#rep-ed .rp-refs img{width:46px;height:46px;object-fit:cover;border-radius:8px;display:block}
#rep-ed .rp-refs button{position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;background:#e5484d!important;color:#fff;font-size:12px;line-height:20px;padding:0}
#rep-ed .rp-fila{display:flex;gap:6px;align-items:flex-end}
#rep-ed .rp-fila textarea{flex:1;min-width:0;resize:none;border:1px solid #2a2f3a;background:#141821;color:#e9edf3;border-radius:12px;padding:9px 12px;font:16px/1.35 system-ui,-apple-system,sans-serif;max-height:calc(1.35em * 3 + 18px);overflow-y:auto}
#rep-ed .rp-fila .rp-ib{width:42px;padding:0;display:grid;place-items:center;flex:none}
#rep-ed .rp-fila svg{width:19px;height:19px}
#rep-ed .rp-mic.on{background:#e5484d!important;border-color:#e5484d!important}
#rep-ed .rp-env{display:flex;gap:6px;margin-top:8px}
#rep-ed .rp-env button{flex:1;height:44px;border-radius:12px;font-weight:700}
#rep-ed .rp-env .a{background:#f5b301!important;color:#0b0d12}
#rep-ed .rp-env .b{border:1px solid #2a2f3a!important}
#rep-ed .rp-env button:disabled{opacity:.4}
#rep-ed .rp-ayuda{position:absolute;left:12px;right:12px;top:calc(56px + env(safe-area-inset-top));background:#141821;border:1px solid #2a2f3a;border-radius:14px;padding:14px 16px;z-index:5;font-size:.9rem}
#rep-ed .rp-ayuda p{margin:0 0 8px}.rp-ayuda p:last-child{margin:0}
.rp-msg{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(150px + env(safe-area-inset-bottom));background:#e9edf3;color:#0b0d12;padding:10px 16px;border-radius:12px;font:600 14px system-ui,-apple-system,sans-serif;z-index:1100;box-shadow:0 8px 24px rgba(0,0,0,.3);white-space:nowrap}
`;
  const IC={
    rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V4h11l-1 4 6 0-2 7H6"/></svg>',
    lap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    rec:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="16" height="12" rx="1"/></svg>',
    gom:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20H8l-5-5 10-10 8 8-5 5M7 13l6 6"/></svg>',
    mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    mas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  };
  function msg(t){const m=$c('div',{className:'rp-msg',textContent:t});document.body.appendChild(m);setTimeout(()=>m.remove(),2600)}

  /* ---------- captura ---------- */
  let h2cP=null;
  function cargarH2C(){if(window.html2canvas)return Promise.resolve();if(h2cP)return h2cP;
    h2cP=new Promise((ok,ko)=>{const s=$c('script',{src:H2C});s.onload=ok;s.onerror=()=>{h2cP=null;ko(new Error('html2canvas'))};document.head.appendChild(s)});return h2cP}
  async function capturar(){
    await conTiempo(cargarH2C(),8000,'carga');
    const W=window.innerWidth,Hh=window.innerHeight,sc=Math.min(2,window.devicePixelRatio||1);
    // Fijar las posiciones de desplazamiento reales de los contenedores en el clon
    const desp=[];document.querySelectorAll('*').forEach(el=>{if(el.scrollTop||el.scrollLeft)desp.push([el,el.scrollTop,el.scrollLeft])});
    desp.forEach(([el],i)=>el.setAttribute('data-rp-sc',i));
    try{
      return await conTiempo(window.html2canvas(document.documentElement,{
        x:window.scrollX,y:window.scrollY,width:W,height:Hh,windowWidth:W,windowHeight:Hh,scale:sc,useCORS:true,logging:false,backgroundColor:getComputedStyle(document.body).backgroundColor||'#000',
        ignoreElements:el=>el.id==='rep-btn'||el.id==='rep-ed'||el.id==='tst'||el.classList&&el.classList.contains('rp-msg'),
        onclone:doc=>{desp.forEach(([el,t,l],i)=>{const c=doc.querySelector('[data-rp-sc="'+i+'"]');if(c){c.scrollTop=t;c.scrollLeft=l}})}
      }),8000,'captura');
    }finally{desp.forEach(([el])=>el.removeAttribute('data-rp-sc'))}
  }

  /* ---------- editor ---------- */
  let E=null;
  async function abrir(){
    const btn=document.getElementById('rep-btn');if(btn)btn.disabled=true;
    let base;
    try{base=await capturar()}catch(e){base=null;msg('No se pudo hacer la captura')}
    finally{if(btn)btn.disabled=false}
    if(!base)return;
    E={base,marcas:[],herr:'lapiz',etq:new Set(),refs:[],sec:seccion(),url:location.href,W:window.innerWidth,H:window.innerHeight};
    pintarEditor();
  }
  function pintarEditor(){
    const ed=$c('div',{id:'rep-ed'});ed.setAttribute('role','dialog');ed.setAttribute('aria-label','Reporte');
    ed.innerHTML=`<div class="rp-top"><button class="rp-ib" data-a="cerrar">Cerrar</button><b></b><button class="rp-ib" data-a="deshacer">Deshacer</button><button class="rp-ib" data-a="ayuda">Ayuda</button></div>
    <div class="rp-zona"><canvas class="rp-c1"></canvas><canvas class="rp-c2"></canvas></div>
    <div class="rp-herr"><button data-h="lapiz" class="on">${IC.lap}Lápiz</button><button data-h="recuadro">${IC.rec}Recuadro</button><button data-h="goma">${IC.gom}Goma</button></div>
    <div class="rp-etq">${ETQ.map(t=>`<button data-e="${t}">${t}</button>`).join('')}</div>
    <div class="rp-pie"><div class="rp-refs"></div><div class="rp-fila"><button class="rp-ib" data-a="mas" aria-label="Añadir imágenes">${IC.mas}</button><textarea rows="1" placeholder="Qué pasa (si quieres)…" aria-label="Descripción"></textarea><button class="rp-ib rp-mic" data-a="mic" aria-label="Dictar">${IC.mic}</button></div>
    <div class="rp-env"><button class="b" data-a="otra">Enviar y marcar otra</button><button class="a" data-a="enviar">Enviar</button></div>
    <input type="file" accept="image/*" multiple hidden></div>`;
    document.body.appendChild(ed);E.ed=ed;
    // bloquear el fondo sin tocar overflow (en iOS deja la barra inferior desplazada)
    E.sy=window.scrollY;E.sx=window.scrollX;const bs=document.body.style;E.bsPrev=[bs.position,bs.top,bs.left,bs.right,bs.width];
    bs.position='fixed';bs.top=(-E.sy)+'px';bs.left='0';bs.right='0';bs.width='100%';
    const pie=ed.querySelector('.rp-pie'),zona=ed.querySelector('.rp-zona'),top=ed.querySelector('.rp-top'),herr=ed.querySelector('.rp-herr'),etq=ed.querySelector('.rp-etq');
    if(!('webkitSpeechRecognition' in window||'SpeechRecognition' in window))ed.querySelector('[data-a=mic]').hidden=true;
    // tamaño fijo de la zona de captura calculado al abrir (no cambia con el teclado)
    requestAnimationFrame(()=>{
      const libre=window.innerHeight-top.offsetHeight-herr.offsetHeight-etq.offsetHeight-pie.offsetHeight-16;
      zona.style.height=Math.max(160,libre)+'px';
      const r=E.base.width/E.base.height;let w=zona.clientWidth-20,h=w/r;if(h>libre-8){h=libre-8;w=h*r}
      [E.c1,E.c2]=[ed.querySelector('.rp-c1'),ed.querySelector('.rp-c2')];
      for(const c of [E.c1,E.c2]){c.width=E.base.width;c.height=E.base.height;c.style.width=w+'px';c.style.height=h+'px'}
      E.c1.getContext('2d').drawImage(E.base,0,0);
      redibujar();
    });
    // teclado: la caja queda encima del teclado
    const vv=window.visualViewport;
    E.vvf=()=>{if(!vv)return;const off=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);pie.style.bottom=off+'px'};
    if(vv){vv.addEventListener('resize',E.vvf);vv.addEventListener('scroll',E.vvf)}
    const ta=ed.querySelector('textarea');
    ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,parseFloat(getComputedStyle(ta).maxHeight))+'px'});
    ed.addEventListener('click',clic);
    ed.querySelector('input[type=file]').addEventListener('change',añadirRefs);
    const c2=()=>E.c2;
    let act=null;
    const pos=ev=>{const c=c2(),r=c.getBoundingClientRect();return [(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height]};
    zona.addEventListener('pointerdown',ev=>{if(!E.c2||ev.target!==E.c2)return;ev.preventDefault();E.c2.setPointerCapture(ev.pointerId);const p=pos(ev);
      act=E.herr==='recuadro'?{tipo:'recuadro',a:p,b:p}:{tipo:E.herr==='goma'?'goma':'trazo',pts:[p]};E.marcas.push(act);redibujar()});
    zona.addEventListener('pointermove',ev=>{if(!act)return;ev.preventDefault();const p=pos(ev);if(act.tipo==='recuadro')act.b=p;else act.pts.push(p);redibujar()});
    const fin=()=>{if(act&&act.tipo==='recuadro'&&Math.abs(act.a[0]-act.b[0])<.01&&Math.abs(act.a[1]-act.b[1])<.01)E.marcas.pop();act=null;redibujar()};
    zona.addEventListener('pointerup',fin);zona.addEventListener('pointercancel',fin);
  }
  function trazar(ctx,m,W,H,lw){
    ctx.lineCap='round';ctx.lineJoin='round';
    if(m.tipo==='recuadro'){ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#ff2d2d';ctx.lineWidth=lw;const x=Math.min(m.a[0],m.b[0])*W,y=Math.min(m.a[1],m.b[1])*H;ctx.strokeRect(x,y,Math.abs(m.a[0]-m.b[0])*W,Math.abs(m.a[1]-m.b[1])*H);return}
    ctx.globalCompositeOperation=m.tipo==='goma'?'destination-out':'source-over';ctx.strokeStyle='#ff2d2d';ctx.lineWidth=m.tipo==='goma'?lw*5:lw;
    ctx.beginPath();m.pts.forEach((p,i)=>i?ctx.lineTo(p[0]*W,p[1]*H):ctx.moveTo(p[0]*W,p[1]*H));if(m.pts.length===1)ctx.lineTo(m.pts[0][0]*W+.1,m.pts[0][1]*H);ctx.stroke();
    ctx.globalCompositeOperation='source-over';
  }
  function redibujar(){if(!E||!E.c2)return;const c=E.c2,ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);const lw=Math.max(3,c.width/130);E.marcas.forEach(m=>trazar(ctx,m,c.width,c.height,lw))}
  function marcasVivas(){
    // Solo cuenta lo que sigue visible tras la goma; caja en fracciones 0-1
    const W=240,H=Math.round(240*E.base.height/E.base.width),lw=Math.max(2,W/130);
    const capa=$c('canvas',{width:W,height:H}),cc=capa.getContext('2d');E.marcas.forEach(m=>trazar(cc,m,W,H,lw));
    const fin=cc.getImageData(0,0,W,H).data,out=[];
    E.marcas.forEach((m,i)=>{if(m.tipo==='goma')return;
      const t=$c('canvas',{width:W,height:H}),tc=t.getContext('2d');trazar(tc,m,W,H,lw);
      // lo pintado después encima no debe contar como suyo: se aplican solo las gomas posteriores
      E.marcas.slice(i+1).forEach(g=>{if(g.tipo==='goma')trazar(tc,g,W,H,lw)});
      const d=tc.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4+3;if(d[k]>20&&fin[k]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
      if(x1<0)return;
      out.push({tipo:m.tipo,caja:{x:+(x0/W).toFixed(4),y:+(y0/H).toFixed(4),w:+((x1-x0+1)/W).toFixed(4),h:+((y1-y0+1)/H).toFixed(4)}});
    });
    return out;
  }
  function imagenFinal(){
    return conTiempo(new Promise(ok=>{const c=$c('canvas',{width:E.base.width,height:E.base.height}),x=c.getContext('2d');x.drawImage(E.base,0,0);x.drawImage(E.c2,0,0);ok(c.toDataURL('image/jpeg',.82))}),8000,'imagen');
  }
  function clic(ev){
    const b=ev.target.closest('button');if(!b||!E)return;
    if(b.dataset.h){E.herr=b.dataset.h;E.ed.querySelectorAll('[data-h]').forEach(x=>x.classList.toggle('on',x===b));return}
    if(b.dataset.e){const t=b.dataset.e;E.etq.has(t)?E.etq.delete(t):E.etq.add(t);b.classList.toggle('on');return}
    const a=b.dataset.a;
    if(a==='cerrar')return cerrar();
    if(a==='deshacer'){E.marcas.pop();return redibujar()}
    if(a==='ayuda'){const ya=E.ed.querySelector('.rp-ayuda');if(ya)return ya.remove();const d=$c('div',{className:'rp-ayuda'});d.innerHTML=`<p><b>Lápiz:</b> pinta en rojo a mano alzada.</p><p><b>Recuadro:</b> arrastra para enmarcar una zona.</p><p><b>Goma:</b> borra partes de lo pintado.</p><p><b>Deshacer:</b> quita lo último que hiciste.</p><p><b>Etiquetas:</b> marca de qué tipo es (puedes varias).</p><p><b>+:</b> añade fotos de referencia de la galería.</p><p><b>Enviar y marcar otra:</b> envía y deja la captura limpia para otro reporte.</p>`;d.onclick=()=>d.remove();E.ed.appendChild(d);return}
    if(a==='mas')return E.ed.querySelector('input[type=file]').click();
    if(a==='mic')return dictar(b);
    if(a==='enviar'||a==='otra')return enviar(a==='otra');
    if(b.dataset.rq!=null){E.refs.splice(Number(b.dataset.rq),1);return pintarRefs()}
  }
  function cerrar(){if(!E)return;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();const vv=window.visualViewport;if(vv&&E.vvf){vv.removeEventListener('resize',E.vvf);vv.removeEventListener('scroll',E.vvf)}if(E.rec)try{E.rec.stop()}catch(_){}E.ed.remove();const bs=document.body.style;[bs.position,bs.top,bs.left,bs.right,bs.width]=E.bsPrev;const sx=E.sx,sy=E.sy;E=null;
  window.scrollTo(sx,sy);setTimeout(()=>window.scrollTo(sx,sy),60);if(window.visualViewport)setTimeout(()=>window.dispatchEvent(new Event('resize')),120)}
  function pintarRefs(){const r=E.ed.querySelector('.rp-refs');r.innerHTML=E.refs.map((u,i)=>`<div><img src="${u}" alt="Referencia ${i+1}"><button data-rq="${i}" aria-label="Quitar">×</button></div>`).join('')}
  async function añadirRefs(ev){
    const fs=[...ev.target.files];ev.target.value='';
    for(const f of fs){try{E.refs.push(await reducir(f))}catch(_){}}
    pintarRefs();
  }
  function reducir(f){return conTiempo(new Promise((ok,ko)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const m=1600,s=Math.min(1,m/Math.max(im.width,im.height)),c=$c('canvas',{width:Math.round(im.width*s),height:Math.round(im.height*s)});c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82))};im.onerror=ko;im.src=u}),8000,'imagen')}
  function dictar(b){
    if(E.rec){try{E.rec.stop()}catch(_){}return}
    const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return;
    const r=new R();r.lang='es-ES';r.interimResults=true;r.continuous=false;const ta=E.ed.querySelector('textarea'),antes=ta.value?ta.value.trim()+' ':'';
    r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;ta.value=antes+t;ta.dispatchEvent(new Event('input'))};
    r.onend=()=>{b.classList.remove('on');if(E)E.rec=null};r.onerror=r.onend;
    E.rec=r;b.classList.add('on');r.start();
  }

  /* ---------- envío ---------- */
  function montarRegistro(texto){
    const etq=[...E.etq],sec=E.sec;
    const cuerpo=(etq.length?etq.join(', ')+(texto?': ':''):'')+(texto||'');
    const marcas=marcasVivas();
    const categoria=(etq.includes('Fallo')||(texto&&!etq.length))?'fallo':etq.length?'mejorar_diseno':'marcado';
    return {id:crypto.randomUUID(),estado:'pendiente',seccion:sec,texto:cuerpo?'['+sec+'] '+cuerpo:'['+sec+'] Revisar lo marcado en la captura',categoria,etiquetas:etq,marcas,referencias:[],
      contexto:{url:E.url,fecha:new Date().toISOString(),hora_local:new Date().toLocaleString('es-ES'),ancho:E.W,alto:E.H}};
  }
  function b64Blob(d){const [h,b]=d.split(',');const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:(h.match(/:(.*?);/)||[])[1]||'image/jpeg'})}
  let nTs=0;
  async function subir(dataUrl){
    const c=cli();if(!c)throw new Error('sin cliente');
    const ruta='reportes/'+Date.now()+'-'+(nTs++)+'.jpg',blob=b64Blob(dataUrl);
    let err;for(let i=0;i<3;i++){
      try{const {error}=await conTiempo(c.storage.from('reportes').upload(ruta,blob,{contentType:'image/jpeg',upsert:true}),20000,'subida');if(!error)return ruta;err=error}catch(e){err=e}
      await esp(1500*(i+1));
    }
    throw err||new Error('subida');
  }
  async function guardarFila(rec){
    const c=cli();if(!c)throw new Error('sin cliente');
    const {error}=await conTiempo(c.from('reportes').upsert(rec,{onConflict:'id',ignoreDuplicates:true}),15000,'guardado');
    if(!error)setTimeout(recontar,300);
    if(error)throw error;
  }
  async function procesar(rec,cap,refs){
    // devuelve 'ok' | 'imgs' (fila guardada, imágenes pendientes)
    const pend=[];
    if(cap){try{rec.captura_url=await subir(cap)}catch(_){pend.push({id:rec.id,tipo:'captura',data:cap})}}
    for(const r of refs){try{rec.referencias.push(await subir(r))}catch(_){pend.push({id:rec.id,tipo:'ref',data:r})}}
    await guardarFila(rec);
    if(pend.length){const q=lsGet(KIMG);lsSet(KIMG,q.concat(pend))}
    return pend.length?'imgs':'ok';
  }
  async function enviar(otra){
    const bs=E.ed.querySelectorAll('.rp-env button');bs.forEach(b=>b.disabled=true);
    const ta=E.ed.querySelector('textarea'),texto=ta.value.trim();
    let rec,cap;
    try{rec=montarRegistro(texto);cap=await imagenFinal()}catch(_){rec=rec||montarRegistro(texto);cap=null}
    const refs=E.refs.slice();
    let res;
    if(!navigator.onLine){encolar(rec,cap,refs);res='cola'}
    else{try{res=await procesar(rec,cap,refs)}catch(_){encolar(rec,cap,refs);res='cola'}}
    msg(res==='ok'?'Reporte enviado ✓':res==='imgs'?'Enviado (la imagen se sube en unos segundos)':'Sin conexión: se enviará solo');
    if(res==='imgs')setTimeout(vaciar,4000);
    if(otra&&E){E.marcas=[];E.etq.clear();E.refs=[];ta.value='';ta.style.height='';E.ed.querySelectorAll('[data-e]').forEach(x=>x.classList.remove('on'));pintarRefs();redibujar();bs.forEach(b=>b.disabled=false)}
    else cerrar();
  }
  function encolar(rec,cap,refs){
    const q=lsGet(KCOLA);q.push({rec,cap,refs});
    if(!lsSet(KCOLA,q)){q[q.length-1]={rec,cap:null,refs:[]};lsSet(KCOLA,q)}
  }
  let vaciando=false;
  async function vaciar(){
    if(vaciando||!navigator.onLine||!cli())return;vaciando=true;
    try{
      const {data:ses}=await cli().auth.getSession();if(!ses||!ses.session)return;
      let q=lsGet(KCOLA);const quedan=[];
      for(const it of q){try{await procesar(it.rec,it.cap,it.refs||[])}catch(_){quedan.push(it)}}
      lsSet(KCOLA,quedan);
      let qi=lsGet(KIMG);const qi2=[];
      for(const it of qi){
        try{const ruta=await subir(it.data);
          if(it.tipo==='captura'){const {error}=await conTiempo(cli().from('reportes').update({captura_url:ruta}).eq('id',it.id),15000);if(error)throw error}
          else{const {data,error}=await conTiempo(cli().from('reportes').select('referencias').eq('id',it.id).maybeSingle(),15000);if(error||!data)throw error||new Error('sin fila');
            const {error:e2}=await conTiempo(cli().from('reportes').update({referencias:[...(data.referencias||[]),ruta]}).eq('id',it.id),15000);if(e2)throw e2}
        }catch(_){qi2.push(it)}
      }
      lsSet(KIMG,qi2);
    }finally{vaciando=false}
  }

  /* ---------- contador de pendientes (mismo dato que «Reportes»: estado='pendiente') ---------- */
  let canal=null,nPend=0,rcT=null;
  function pintarN(){
    const b=document.getElementById('rep-btn');if(!b)return;
    if(nPend>0){const t=nPend>99?'99+':String(nPend);b.innerHTML=`<span class="rp-n">${t}</span>`;b.classList.add('rp-hay');
      const tip=(nPend===1?'1 reporte pendiente':nPend+' reportes pendientes')+' · Reportar';b.title=tip;b.setAttribute('aria-label',tip)}
    else{b.innerHTML=IC.rep;b.classList.remove('rp-hay');b.title='Reportar';b.setAttribute('aria-label','Reportar un fallo o mejora')}
  }
  async function recontar(){
    const c=cli();if(!c)return;
    try{const {count,error}=await c.from('reportes').select('id',{count:'exact',head:true}).eq('estado','pendiente');
      if(!error&&typeof count==='number'){nPend=count;pintarN()}}catch(_){}
  }
  const recontarYa=()=>{clearTimeout(rcT);rcT=setTimeout(recontar,250)};
  async function suscribir(){
    const c=cli();recontar();if(!c||!c.channel)return;
    try{const {data}=await c.auth.getSession();if(!data||!data.session)return;
      if(canal){try{await c.removeChannel(canal)}catch(_){}canal=null}
      if(c.realtime&&c.realtime.setAuth)c.realtime.setAuth(data.session.access_token);
      canal=c.channel('dgp-reportes-contador')
        .on('postgres_changes',{event:'INSERT',schema:'personal',table:'reportes'},recontarYa)
        .on('postgres_changes',{event:'UPDATE',schema:'personal',table:'reportes'},recontarYa)
        .on('postgres_changes',{event:'DELETE',schema:'personal',table:'reportes'},recontarYa)
        .subscribe(st=>{if(st==='SUBSCRIBED')recontar()});
    }catch(_){}
  }
  function arrancarContador(n){
    const c=cli();if(!c){if((n||0)<40)setTimeout(()=>arrancarContador((n||0)+1),250);return}
    try{c.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_IN'||ev==='TOKEN_REFRESHED'||ev==='INITIAL_SESSION')suscribir();if(ev==='SIGNED_OUT'){nPend=0;pintarN()}})}catch(_){}
    suscribir();
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')recontar()});
    window.addEventListener('online',recontar);
  }

  /* ---------- arranque ---------- */
  function init(){
    if(document.getElementById('rep-btn'))return;
    document.head.appendChild($c('style',{textContent:css}));
    const b=$c('button',{id:'rep-btn',type:'button',innerHTML:IC.rep});b.setAttribute('aria-label','Reportar un fallo o mejora');
    b.addEventListener('click',abrir);document.body.appendChild(b);
    window.addEventListener('online',vaciar);
    setTimeout(vaciar,3000);
    arrancarContador();
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')vaciar()});
  }
  window.DGPReportes={abrir,vaciar,recontar,_marcasVivas:()=>E&&marcasVivas()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
