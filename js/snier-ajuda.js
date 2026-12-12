/* SNIER · Balão de ajuda (12/12/2026, pedido do Magno)
   Peça reaproveitável: cada página carrega o seu conteúdo em window.SNIER_AJUDA e este arquivo.
   SNIER_AJUDA = { titulo, ancora: '#seletor do selo do cargo', soAdm: true|false,
                   ehAdm: function(){...}, assuntos: [{id, t, adm, p:[{q, r(html), adm, k(palavras)}]}] }
   Etapa 1: menu por assunto, perguntas e respostas, busca por palavra.
   Etapa 2 (a fazer): "Sua dúvida não está aqui?" envia pergunta + necessidade por e-mail com código AJ-0000. */
(function(){
  const C=window.SNIER_AJUDA;if(!C)return;
  const css=`.aj-bt{display:inline-flex;align-items:center;gap:5px;margin-left:8px;border:1px solid #FCE61A;background:#1F273F;color:#FCE61A;border-radius:99px;padding:3px 10px 3px 8px;font:700 12.5px Inter,sans-serif;cursor:pointer;vertical-align:middle}
.aj-bt:hover{background:#2B3556}.aj-bt svg{width:16px;height:16px}
.aj-p{position:fixed;right:16px;bottom:16px;width:min(400px,calc(100vw - 32px));height:min(600px,calc(100vh - 32px));background:#fff;border-radius:14px;box-shadow:0 14px 44px rgba(0,0,0,.28);display:flex;flex-direction:column;z-index:9998;overflow:hidden;font:14px/1.5 Inter,sans-serif;color:#0F2A44}
.aj-p[hidden]{display:none}
.aj-h{background:#1F273F;color:#fff;padding:10px 12px;display:flex;align-items:center;gap:8px;border-bottom:3px solid #FCE61A}.aj-h b{flex:1;font:700 15px Inter,sans-serif}
.aj-h button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:2px 6px;border-radius:6px}.aj-h button:hover{background:rgba(255,255,255,.12)}
.aj-c{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#F4F6FA}
.aj-m{max-width:88%;padding:8px 11px;border-radius:12px;background:#fff;border:1px solid #DCE3EA;align-self:flex-start}
.aj-m.eu{align-self:flex-end;background:#1F273F;color:#fff;border-color:#1F273F}
.aj-m ol,.aj-m ul{margin:4px 0;padding-left:20px}.aj-m p{margin:4px 0}
.aj-o{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}
.aj-o button{border:1px solid #9FB3D1;background:#fff;color:#1F4E9A;border-radius:99px;padding:5px 11px;font:600 13px Inter,sans-serif;cursor:pointer;text-align:left}
.aj-o button:hover{background:#EEF3FB}.aj-o button.v{border-style:dashed;color:#4B5B6E}
.aj-f{display:flex;gap:6px;padding:8px;border-top:1px solid #DCE3EA;background:#fff}
.aj-f input{flex:1;min-width:0;border:1px solid #C9D2DE;border-radius:8px;padding:8px 10px;font:14px Inter,sans-serif}
.aj-f button{border:0;background:#1F273F;color:#fff;border-radius:8px;padding:0 12px;font:700 13px Inter,sans-serif;cursor:pointer}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.9c0 1.6-2.3 2.1-2.3 3.4"/><path d="M12 16.5h.01"/></svg>';
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const adm=()=>{try{return C.ehAdm?!!C.ehAdm():false}catch(e){return false}};
  let P,corpo;
  function painel(){if(P)return P;
    P=document.createElement('div');P.className='aj-p';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-label','Ajuda');
    P.innerHTML='<div class="aj-h">'+ICO.replace('<svg','<svg style="width:20px;height:20px;color:#FCE61A"')+'<b>Ajuda · '+esc(C.titulo||'SNIER')+'</b><button type="button" data-aj="ini" title="Voltar ao início" aria-label="Voltar ao início">⌂</button><button type="button" data-aj="x" title="Fechar" aria-label="Fechar">✕</button></div><div class="aj-c" aria-live="polite"></div><form class="aj-f"><input placeholder="Procure uma palavra (ex.: assinar)" aria-label="Procurar na ajuda"><button type="submit">Procurar</button></form>';
    document.body.appendChild(P);corpo=P.querySelector('.aj-c');
    P.querySelector('[data-aj="x"]').onclick=()=>{P.hidden=true};
    P.querySelector('[data-aj="ini"]').onclick=()=>{corpo.innerHTML='';inicio()};
    P.querySelector('form').onsubmit=e=>{e.preventDefault();const i=P.querySelector('.aj-f input'),q=i.value.trim();if(!q)return;i.value='';busca(q)};
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&P&&!P.hidden)P.hidden=true});
    return P}
  const msg=(h,eu)=>{const d=document.createElement('div');d.className='aj-m'+(eu?' eu':'');d.innerHTML=h;corpo.appendChild(d);return d};
  const ops=lst=>{const d=document.createElement('div');d.className='aj-o';lst.forEach(([t,f,v])=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(v)b.className='v';b.onclick=f;d.appendChild(b)});corpo.appendChild(d);rola();return d};
  const rola=()=>{requestAnimationFrame(()=>{corpo.scrollTop=corpo.scrollHeight})};
  const assuntos=()=>C.assuntos.filter(a=>!a.adm||adm());
  const perguntas=a=>a.p.filter(x=>!x.adm||adm());
  const naoAchou=()=>['Minha dúvida não está aqui',()=>{msg('Minha dúvida não está aqui',true);pergunta()},1];
  function pergunta(){const d=msg('<p style="margin:0 0 6px">Escreva aqui a sua dúvida:</p><textarea rows="5" style="width:100%;box-sizing:border-box;border:1px solid #C9D2DE;border-radius:8px;padding:8px;font:14px/1.5 Inter,sans-serif;resize:vertical" aria-label="Sua dúvida"></textarea><div style="display:flex;gap:6px;align-items:center;margin-top:6px"><button type="button" style="border:0;background:#1F273F;color:#fff;border-radius:8px;padding:7px 14px;font:700 13px Inter,sans-serif;cursor:pointer">Enviar</button><small style="color:#B91C1C"></small></div>');
    d.style.maxWidth='100%';d.style.alignSelf='stretch';const tx=d.querySelector('textarea'),bt=d.querySelector('button'),er=d.querySelector('small');tx.focus();rola();tx.oninput=()=>{er.textContent=''};
    bt.onclick=async()=>{const t=tx.value.trim();if(t.length<5){er.textContent='Escreva a sua dúvida antes de enviar.';tx.focus();return}
      if(!C.envia){er.textContent='Envio indisponível nesta página.';return}bt.disabled=true;bt.textContent='Enviando…';
      try{const r=await C.envia(t);d.remove();msg(esc(t).replace(/\n/g,'<br>'),true);msg('Em breve você receberá a sua resposta, que poderá chegar por e-mail ou por WhatsApp.'+(r&&r.codigo?'<br><small style="color:#4B5B6E">Código da sua pergunta: <b>'+esc(r.codigo)+'</b></small>':''));ops([['Voltar aos assuntos',inicio,1]])}
      catch(e){bt.disabled=false;bt.textContent='Enviar';const m=String((e&&e.message)||e||'');er.textContent=/^Entre /.test(m)?m:'Não enviou: '+m+'. Tente de novo.'}}}
  function inicio(){msg('Olá! Sobre qual assunto é a sua dúvida?');ops(assuntos().map(a=>[a.t,()=>abreAssunto(a)]).concat([naoAchou()]))}
  function abreAssunto(a){msg(esc(a.t),true);msg('Escolha a pergunta:');ops(perguntas(a).map(x=>[x.q,()=>responde(x)]).concat([['Voltar aos assuntos',inicio,1],naoAchou()]))}
  function responde(x){msg(esc(x.q),true);msg(x.r);ops([['Voltar aos assuntos',inicio,1],naoAchou()])}
  const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  function busca(q){msg(esc(q),true);const ws=norm(q).split(/\s+/).filter(w=>w.length>2);const R=[];
    assuntos().forEach(a=>perguntas(a).forEach(x=>{const tx=norm(x.q+' '+(x.k||'')+' '+x.r.replace(/<[^>]+>/g,' '));const n=ws.filter(w=>tx.includes(w)).length;if(n)R.push([n,x])}));
    R.sort((a,b)=>b[0]-a[0]);
    if(!R.length){msg('Não achei nada com essa palavra. Tente outra, ou escolha um assunto.');ops([['Ver os assuntos',inicio,1],naoAchou()]);return}
    msg('Achei '+(R.length>1?'estas perguntas':'esta pergunta')+':');ops(R.slice(0,8).map(([n,x])=>[x.q,()=>responde(x)]).concat([['Voltar aos assuntos',inicio,1],naoAchou()]))}
  function abre(){painel();P.hidden=!P.hidden;if(!P.hidden){if(!corpo.children.length)inicio();setTimeout(()=>{const i=P.querySelector('.aj-f input');if(i)i.focus()},50)}}
  function poe(){const a=document.querySelector(C.ancora);if(!a||document.querySelector('.aj-bt'))return !!a;
    const b=document.createElement('button');b.type='button';b.className='aj-bt';b.innerHTML=ICO+'Ajuda';b.title='Ajuda: perguntas e respostas sobre esta página';b.onclick=abre;
    b.hidden=!!C.soAdm&&!adm();a.insertAdjacentElement('afterend',b);return true}
  function vigia(){poe();const b=document.querySelector('.aj-bt');if(b&&C.soAdm)b.hidden=!adm()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',vigia);else vigia();
  // o nível (Administrativo/Bombeiro) chega depois do login: confere de novo por alguns segundos
  let n=0;const t=setInterval(()=>{vigia();if(++n>40)clearInterval(t)},500);
})();
