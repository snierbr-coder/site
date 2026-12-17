/* SNIER · Gestão de certificados (BG · Shopping Vila Velha) — etapa 2: consulta, filtros, semáforo, histórico, exportação.
   Dados no Supabase (bg_cert_cursos, bg_certificados, bg_bombeiros); acesso só administrativo (RLS eh_bg).
   Regras do Magno (11/12/2026): Bombeiro Civil avisa 1 ano antes; os demais cursos 3 meses antes.
   Vermelho = vencido · Amarelo = dentro do prazo de aviso · Verde = válido · Cinza = Pendente (sem certificado).
   Azul (Magno, 15/12/2026) = concluído no EAD, aguardando o certificado da Escola; vira verde com o upload do arquivo (janela da data). */
(function(){
  const $=q=>document.querySelector(q);
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const BR=d=>d?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'';
  const hoje=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
  const dt=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
  const fcpf=c=>{const d=String(c).replace(/\D/g,'');return d.length===11?d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9):c};
  const dias=s=>Math.round((dt(s)-hoje())/864e5);
  const COR={verm:['#E5484D','#fff','Vencido'],amar:['#FFD43B','#3A2E00','Vencendo'],verd:['#2FB344','#fff','Válido'],pend:['#C9D2DE','#3B4656','Pendente'],azul:['#2B6CDE','#fff','Aguardando certificado']};
  let C=[],P=[],PA=[],R={},carregado=false,montado=false;

  const css=`
#pCert .ctbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#pCert .ctbar input[type=search],#pCert .ctbar select{font:14px Inter,sans-serif;padding:8px 10px;border:1px solid #C9D2DE;border-radius:8px;background:#fff;min-height:40px}
#pCert .ctbar input[type=search]{min-width:220px;flex:1 1 220px}
#pCert .ctbt{font:600 14px Inter,sans-serif;border:0;border-radius:8px;padding:9px 14px;background:#0F2A44;color:#fff;cursor:pointer;min-height:40px}
#pCert .ctbt.sec{background:#fff;color:#0F2A44;border:1px solid #0F2A44}
#pCert .ctleg{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:#4B5B6E;margin:4px 0 10px}
#pCert .ctleg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
#pCert .ctcont{font-size:13px;color:#4B5B6E;margin-left:auto}
#pCert .ctwrap{overflow:auto;background:#fff;border:1px solid #DCE3EA;border-radius:12px;max-height:75vh}
#pCert table{border-collapse:separate;border-spacing:0;width:100%;font:14px Inter,sans-serif}
#pCert th{position:sticky;top:0;background:#F7F9FB;z-index:2;text-align:center;font-size:12.5px;color:#4B5B6E;font-weight:700;padding:9px 6px;border-bottom:1px solid #DCE3EA;white-space:nowrap}
#pCert th small{display:block;font-weight:500;font-size:11px;color:#7A8797}
#pCert td{padding:6px;border-bottom:1px solid #EEF2F6;text-align:center;white-space:nowrap}
#pCert td.nm,#pCert th.nm{text-align:left;position:sticky;left:0;background:#fff;z-index:1;white-space:normal;min-width:190px}
#pCert th.nm{z-index:3;background:#F7F9FB}
#pCert td.nm b{display:block;color:#0F2A44}#pCert td.nm span{font-size:12px;color:#7A8797}
#pCert .cel{display:inline-block;min-width:96px;border-radius:7px;padding:6px 8px;font-weight:600;font-size:13px;cursor:pointer;border:0;font-family:Inter,sans-serif;position:relative}
#pCert .cel .cf{position:absolute;top:-6px;right:-6px;background:#7C3AED;color:#fff;border-radius:99px;font-size:10.5px;width:17px;height:17px;line-height:17px}
#pCert .arq{font-size:20px;background:none;border:0;cursor:pointer;opacity:.9}
#pCert .arq.sem{opacity:.3;cursor:default}
#pCert td.cpf{font-size:13px;color:#1F273F}
#pCert .ctsub{display:flex;gap:4px;margin:-4px 0 14px;border-bottom:2px solid #DCE3EA}
#pCert .ctsub button{font:600 14px Inter,sans-serif;border:0;background:none;padding:9px 16px;cursor:pointer;color:#4B5B6E;border-bottom:3px solid transparent;margin-bottom:-2px;min-height:40px}
#pCert .ctsub button.on{color:#0F2A44;border-bottom-color:#E8590C}
#pCert .ep{display:inline-block;min-width:74px;border-radius:7px;padding:5px 6px;font-weight:600;font-size:12.5px}
#pCert .ctinfo{font-size:13px;color:#4B5B6E;background:#fff;border:1px solid #DCE3EA;border-radius:10px;padding:8px 12px;margin-bottom:10px}
#pCert .vazio{padding:30px;text-align:center;color:#4B5B6E}
.ctjan{position:fixed;inset:0;background:rgba(10,29,49,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:40px 12px;overflow:auto}
.ctjan .cx{background:#fff;border-radius:14px;width:min(620px,96vw);font:14px Inter,sans-serif;color:#1F273F}
.ctjan .tp{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid #DCE3EA}.ctjan .tp h3{margin:0;font-size:16px;flex:1}
.ctjan .tp button{border:0;background:none;font-size:20px;cursor:pointer}
.ctjan .cp{padding:14px 18px}.ctjan table{width:100%;border-collapse:collapse}.ctjan td,.ctjan th{padding:7px 6px;border-bottom:1px solid #EEF2F6;text-align:left}
.ctjan .tag{display:inline-block;border-radius:6px;padding:2px 8px;font-weight:600;font-size:12.5px}
.ctjan .av{background:#F3EEFF;border:1px solid #C9B6FF;border-radius:8px;padding:8px 10px;margin:0 0 10px;color:#4C1D95}
.ctjan a.bx{display:inline-block;margin-right:10px;font-weight:600;color:#0F2A44}
.ctjan iframe,.ctjan img.pv{width:100%;height:60vh;border:1px solid #DCE3EA;border-radius:8px;margin-top:8px;object-fit:contain}
@media(max-width:700px){#pCert td.nm,#pCert th.nm{min-width:140px}#pCert .cel{min-width:84px;font-size:12px}}
#pCert .cvst{display:inline-block;border-radius:7px;padding:4px 8px;font-weight:600;font-size:12.5px;white-space:nowrap}
#pCert #cvTab td{text-align:left;vertical-align:top}#pCert #cvTab td small{display:block;color:#7A8797;font-size:11.5px}
#pCert #cvTab tbody tr{cursor:pointer}#pCert #cvTab tbody tr:hover td{background:#F7F9FB}`;

  function situ(c,curso){
    if(!c)return 'pend';
    const d=dias(c.vencimento);
    if(d<0)return 'verm';
    if(d<=curso.alerta_dias)return 'amar';
    if(c.aguarda_cert)return 'azul';
    return 'verd';
  }
  function monta(){
    if(montado)return;montado=true;
    const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    $('#pCert').innerHTML=`
<div class="ctsub" role="tablist"><button type="button" data-cs="svv" class="on">Certificados SVV</button><button type="button" data-cs="ead">EAD</button><button type="button" data-cs="conv">Convocações</button></div>
<div id="ctSvv">
<div class="ctbar">
  <input type="search" id="ctBusca" placeholder="Buscar nome ou matrícula">
  <select id="ctTime"><option value="">Todos os times</option></select>
  <select id="ctCurso"><option value="">Todos os cursos</option></select>
  <select id="ctSit"><option value="">Qualquer situação</option><option value="verm">🔴 Vencido</option><option value="amar">🟡 Vencendo</option><option value="alerta">🔴🟡 Vencido ou vencendo</option><option value="azul">🔵 Aguardando certificado</option><option value="pend">⚪ Pendente</option><option value="verd">🟢 Tudo válido</option></select>
  <button type="button" class="ctbt sec" id="ctLimpa">Limpar filtros</button>
  <button type="button" class="ctbt" id="ctXls">⤓ Excel</button>
  <button type="button" class="ctbt" id="ctPdf">⤓ PDF</button>
  <button type="button" class="ctbt" id="ctBaixa">⤓ Baixar certificados</button>
  <label class="ctbt sec" id="ctLote" title="Importar vários certificados de uma vez (nome no padrão: Curso - Nome completo - vence dd-mm-aaaa.pdf)" style="cursor:pointer">⤒ Importar em lote<input type="file" id="ctLoteArq" accept="application/pdf" multiple hidden></label>
</div>
<div class="ctleg"><span><i style="background:${COR.verm[0]}"></i>Vencido</span><span><i style="background:${COR.amar[0]}"></i>Vencendo (Bombeiro Civil: 1 ano · demais: 3 meses)</span><span><i style="background:${COR.verd[0]}"></i>Válido (com certificado)</span><span><i style="background:${COR.azul[0]}"></i>Concluído no EAD, aguardando certificado</span><span><i style="background:${COR.pend[0]}"></i>Pendente</span><span class="ctcont" id="ctCont"></span></div>
<div class="ctwrap"><div id="ctTab"><p class="vazio">Carregando…</p></div></div>
<p style="font-size:12.5px;color:#4B5B6E;margin:8px 2px 0">Toque numa data para ver os detalhes do curso, as convocações e enviar o certificado (Upload de certificado). O ícone 📄 da última coluna mostra os certificados daquele funcionário aqui mesmo no site, separados por curso (quando não houver arquivo, aparece "sem certificado"). O Excel e o PDF saem com os filtros aplicados.</p>
</div>
<div id="ctEad" hidden></div>
<div id="ctConv" hidden></div>`;
    $('#pCert').querySelectorAll('[data-cs]').forEach(b=>b.onclick=()=>{$('#pCert').querySelectorAll('[data-cs]').forEach(x=>x.classList.toggle('on',x===b));$('#ctSvv').hidden=b.dataset.cs!=='svv';$('#ctEad').hidden=b.dataset.cs!=='ead';$('#ctConv').hidden=b.dataset.cs!=='conv';if(b.dataset.cs==='ead')ead();if(b.dataset.cs==='conv')conv()});
    ['ctBusca','ctTime','ctCurso','ctSit'].forEach(id=>$('#'+id).addEventListener('input',desenha));
    $('#ctLimpa').onclick=()=>{['ctBusca','ctTime','ctCurso','ctSit'].forEach(id=>$('#'+id).value='');desenha()};
    $('#ctXls').onclick=excel;$('#ctPdf').onclick=pdf;
    $('#ctBaixa').onclick=baixar;
    $('#ctLoteArq').onchange=e=>{const fs=e.target.files;if(fs&&fs.length)lote(fs);e.target.value=''};
  }
  async function carrega(){
    monta();
    try{
      const [k,b,c]=await Promise.all([
        sb.from('bg_cert_cursos').select('*').eq('ativo',true).order('ordem'),
        sb.from('bg_bombeiros').select('id,matricula,nome,equipe,ativo,cpf,classificacao,papel,cert_pasta'),
        sb.from('bg_certificados').select('id,bombeiro_id,curso_id,vencimento,realizado_em,arquivo,obs,atual,origem,criado_em,substituido_em,aguarda_cert').order('vencimento',{ascending:false})
      ]);
      if(k.error||b.error||c.error)throw (k.error||b.error||c.error);
      C=k.data;PA=b.data;
      P=b.data.filter(p=>p.ativo&&p.equipe!=='ADMINISTRAÇÃO'&&p.classificacao!=='Teste'&&p.papel!=='Administrador').sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
      R={};c.data.forEach(x=>{const k2=x.bombeiro_id+'|'+x.curso_id;(R[k2]=R[k2]||[]).push(x)});
      const tm=$('#ctTime');if(tm.options.length<2)[...new Set(P.map(p=>p.equipe).filter(Boolean))].sort().forEach(t=>tm.add(new Option(t,t)));
      const cu=$('#ctCurso');if(cu.options.length<2)C.forEach(x=>cu.add(new Option(x.curto,x.id)));
      carregado=true;desenha();
    }catch(e){$('#ctTab').innerHTML='<p class="vazio">Não foi possível carregar os certificados. Tente de novo em instantes.</p>';console.error(e)}
  }
  function info(p,curso){
    const L=R[p.id+'|'+curso.id]||[];
    const atual=L.find(x=>x.atual)||null;
    const conf=[];/* 15/12/2026 (Magno): divergências tratadas; SNIER é a fonte única — sem bolinha roxa */
    return {atual,hist:L,conf,s:situ(atual,curso)};
  }
  function filtrados(){
    const q=$('#ctBusca').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    const t=$('#ctTime').value,cu=$('#ctCurso').value,s=$('#ctSit').value;
    const cs=cu?C.filter(x=>x.id===cu):C;
    return P.filter(p=>{
      if(t&&p.equipe!==t)return false;
      if(q&&!(p.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q)||String(p.matricula).includes(q)))return false;
      if(!s)return true;
      const I=cs.map(c=>info(p,c));
      if(s==='verd')return I.every(i=>i.s==='verd');
      if(s==='alerta')return I.some(i=>i.s==='verm'||i.s==='amar');
      if(s==='conf')return I.some(i=>i.conf.length);
      return I.some(i=>i.s===s);
    });
  }
  function desenha(){
    if(!carregado)return;
    const L=filtrados();
    let tot={verm:0,amar:0,verd:0,pend:0,azul:0};
    const linhas=L.map(p=>{
      const cels=C.map(c=>{const i=info(p,c);tot[i.s]++;const [bg,fg]=COR[i.s];
        const tx=i.atual?BR(i.atual.vencimento):'Pendente';
        const tt=i.atual?(i.s==='verm'?'Venceu há '+(-dias(i.atual.vencimento))+' dias':'Faltam '+dias(i.atual.vencimento)+' dias')+(i.atual.obs?' · '+i.atual.obs:''):'Sem certificado';
        return `<td><button type="button" class="cel" style="background:${bg};color:${fg}" data-p="${p.id}" data-c="${c.id}" title="${esc(tt)}">${tx}${i.atual&&i.atual.obs?' *':''}${i.conf.length?'<span class="cf">!</span>':''}</button></td>`}).join('');
      const nArq=C.reduce((n,c)=>n+((info(p,c).atual||{}).arquivo?1:0),0);
      return `<tr><td class="nm"><b>${esc(p.nome)}</b><span>${esc(p.matricula)} · ${esc(p.equipe||'')}</span></td><td class="cpf">${p.cpf?esc(fcpf(p.cpf)):'<span style="color:#9AA6B4">—</span>'}</td>${cels}<td><button type="button" class="arq" data-arq="${p.id}" title="Ver os certificados de ${esc(p.nome)}">📄</button></td></tr>`;
    }).join('');
    $('#ctTab').innerHTML=L.length?`<table><thead><tr><th class="nm">Funcionário<small>matrícula · time</small></th><th>CPF</th>${C.map(c=>`<th>${esc(c.curto)}<small>aviso ${c.alerta_dias>=365?Math.round(c.alerta_dias/365)+' ano':Math.round(c.alerta_dias/30)+' meses'} antes</small></th>`).join('')}<th>Certificados</th></tr></thead><tbody>${linhas}</tbody></table>`:'<p class="vazio">Nenhum funcionário com esses filtros.</p>';
    $('#ctCont').textContent=L.length+' funcionário(s) · 🔴 '+tot.verm+' · 🟡 '+tot.amar+' · 🔵 '+tot.azul+' · 🟢 '+tot.verd+' · ⚪ '+tot.pend;
    $('#ctTab').querySelectorAll('.cel').forEach(b=>b.onclick=()=>historico(+b.dataset.p,b.dataset.c));
    $('#ctTab').querySelectorAll('button.arq').forEach(b=>b.onclick=()=>arquivos(+b.dataset.arq));
  }
  function janela(tit,html){
    const d=document.createElement('div');d.className='ctjan';
    d.innerHTML=`<div class="cx" role="dialog" aria-modal="true"><div class="tp"><h3>${esc(tit)}</h3><button type="button" aria-label="Fechar">✕</button></div><div class="cp">${html}</div></div>`;
    d.onclick=e=>{if(e.target===d||e.target.closest('.tp button'))d.remove()};
    document.body.appendChild(d);return d;
  }
  async function urlArq(path){if(/^gdrive:/.test(path))return 'https://drive.google.com/file/d/'+path.slice(7)+'/preview';/* fonte única 15/12/2026: PDFs do Drive do SNIER */const {data,error}=await sb.storage.from('bg-certificados').createSignedUrl(path,600);if(error)throw error;return data.signedUrl}
  /* Janela da data (Magno, 15/12/2026): conclusão, vencimento, situação, origem, arquivo (Upload de certificado) e convocações. */
  const ORIG=o=>{o=String(o||'');if(o==='EAD')return 'SNIER · concluído no EAD';if(/^planilha/.test(o))return 'SNIER · importado da planilha da BG ('+o.replace(/^planilha\s*/,'')+')';if(/^histórico planilha/.test(o))return 'SNIER · histórico da planilha da BG';return o||'—'};
  const tagS=s=>`<span class="tag" style="background:${COR[s][0]};color:${COR[s][1]}">${COR[s][2]}</span>`;
  async function historico(pid,cid){
    const p=P.find(x=>x.id===pid),c=C.find(x=>x.id===cid),i=info(p,c),a=i.atual;
    const li=(t,v)=>`<tr><th style="width:38%">${t}</th><td>${v}</td></tr>`;
    let h='';
    if(i.conf.length)h+=`<div class="av"><b>Divergência:</b> existe vencimento mais novo no histórico (${i.conf.map(x=>BR(x.vencimento)).join(', ')}) do que o atual (${BR(a.vencimento)}).</div>`;
    h+='<table>';
    h+=li('Data de conclusão',a&&a.realizado_em?'<b>'+BR(a.realizado_em)+'</b>':'—');
    h+=li('Data de vencimento',a?'<b>'+BR(a.vencimento)+'</b>'+(a.aguarda_cert?' <small>(previsto: conclusão + validade do curso)</small>':''):'—');
    h+=li('Situação',tagS(i.s));
    h+=li('Origem',a?esc(ORIG(a.origem)):'—');
    h+=li('Arquivo',a&&a.arquivo?`<a class="bx" href="#" data-v="${esc(a.arquivo)}">Ver o certificado</a>`+(a.aguarda_cert?'':'<br><small>'+esc(a.obs||'')+'</small>'):'<span style="color:#7A8797">Sem arquivo</span>');
    h+='</table>';
    h+=`<div style="margin:12px 0 4px"><label style="display:inline-block;font:600 14px Inter,sans-serif;border-radius:8px;padding:9px 14px;background:#0F2A44;color:#fff;cursor:pointer">⤒ Upload de certificado<input type="file" id="upArq" accept="application/pdf,image/*" hidden></label></div><div id="upBox"></div>`;
    h+='<h4 style="margin:16px 0 6px;font-size:14px">Convocações</h4><div id="jConv"><small>Carregando…</small></div>';
    const d=janela(p.nome+' · '+c.curto,h);
    d.querySelectorAll('[data-v]').forEach(x=>x.onclick=async e=>{e.preventDefault();try{window.open(await urlArq(x.dataset.v),'_blank')}catch(er){alert('Não foi possível abrir o arquivo.')}});
    d.querySelector('#upArq').onchange=e=>{const f=e.target.files[0];if(f)upConfere(d,p,c,i,f)};
    try{
      const r=await sb.from('bg_cert_confirmacoes').select('enviado_em,lembrete_em,escalado_em,confirmado_em,vencimento,email').eq('bombeiro_id',pid).eq('curso_id',cid).order('enviado_em',{ascending:true});
      if(r.error)throw r.error;
      const L=(r.data||[]).filter(x=>x.enviado_em);
      d.querySelector('#jConv').innerHTML=L.length?'<table>'+L.map((x,n)=>
        li((n+1)+'ª convocação',dh(x.enviado_em)+' <small>· vencimento '+BR(x.vencimento)+'</small>')+
        (x.confirmado_em?li('Recebimento','✔ '+dh(x.confirmado_em)):'')+
        (x.lembrete_em?li('Lembrete (3 dias sem iniciar)',dh(x.lembrete_em)):'')+
        (x.escalado_em?li('Aviso à gestão (6 dias sem iniciar)',dh(x.escalado_em)):'')).join('')+'</table>':'<small>Nenhuma convocação para este curso.</small>';
    }catch(er){d.querySelector('#jConv').innerHTML='<small>Não foi possível carregar as convocações.</small>'}
  }
  /* Upload de certificado: o navegador lê o arquivo (texto do PDF; se for imagem/escaneado, leitura da imagem),
     confere nome e curso, sugere as datas e só grava depois da confirmação. Arquivo no Storage privado bg-certificados. */
  const carregaJS=u=>new Promise((ok,er)=>{if(document.querySelector('script[src="'+u+'"]'))return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=er;document.head.appendChild(s)});
  const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',PDFW='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',TESS='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  const NORM=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
  const ISO=(d,m,y)=>y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  const MESES={JANEIRO:1,FEVEREIRO:2,MARCO:3,ABRIL:4,MAIO:5,JUNHO:6,JULHO:7,AGOSTO:8,SETEMBRO:9,OUTUBRO:10,NOVEMBRO:11,DEZEMBRO:12};
  function datasDo(t){const r=new Set();let m;const a=/(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{4})/g;while((m=a.exec(t)))if(+m[1]<=31&&+m[2]<=12)r.add(ISO(+m[1],+m[2],+m[3]));
    const b=/(\d{1,2})\s+DE\s+(JANEIRO|FEVEREIRO|MARCO|ABRIL|MAIO|JUNHO|JULHO|AGOSTO|SETEMBRO|OUTUBRO|NOVEMBRO|DEZEMBRO)\s+DE\s+(\d{4})/g;while((m=b.exec(t)))r.add(ISO(+m[1],MESES[m[2]],+m[3]));return [...r].sort()}
  async function textoDo(f,msg){
    const imgs=[];
    if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)){
      msg('Lendo o PDF…');await carregaJS(PDFJS);pdfjsLib.GlobalWorkerOptions.workerSrc=PDFW;
      const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;let t='';
      for(let n=1;n<=Math.min(doc.numPages,3);n++){const pg=await doc.getPage(n);const tc=await pg.getTextContent();t+=' '+tc.items.map(x=>x.str).join(' ');
        if(tc.items.length<5){const vp=pg.getViewport({scale:2.2});const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;imgs.push(cv)}}
      if(t.replace(/\s/g,'').length>40)return t;
    }else imgs.push(f);
    msg('O arquivo é imagem: lendo a imagem (pode levar até 1 minuto)…');await carregaJS(TESS);
    let t='';for(const im of imgs){const r=await Tesseract.recognize(im,'por');t+=' '+r.data.text}return t;
  }

  /* Redução do arquivo (Magno, 15/12/2026, revisto 20:49): até 3 MB fica como veio; acima disso as páginas viram JPEG a 300 dpi (boa impressão). Mantém o original se não diminuir ou se der erro. */
  const JSPDF='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  async function encolhe(f){
    if(f.size<=3*1024*1024)return f;
    try{
      const isPdf=/pdf/i.test(f.type)||/\.pdf$/i.test(f.name);
      await carregaJS(JSPDF);const {jsPDF}=window.jspdf;const pags=[];
      if(isPdf){await carregaJS(PDFJS);pdfjsLib.GlobalWorkerOptions.workerSrc=PDFW;
        const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;
        for(let n=1;n<=doc.numPages;n++){const pg=await doc.getPage(n);const v1=pg.getViewport({scale:1});const vp=pg.getViewport({scale:300/72});
          const cv=document.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);
          await pg.render({canvasContext:cx,viewport:vp}).promise;pags.push({cv,w:v1.width,h:v1.height})}
      }else{const im=await createImageBitmap(f);const k=Math.min(1,3508/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
        const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(im,0,0,cv.width,cv.height);pags.push({cv,w:cv.width>=cv.height?842:595,h:cv.width>=cv.height?595:842})}
      let doc2;pags.forEach((g,i)=>{const o=g.w>g.h?'l':'p';if(!i)doc2=new jsPDF({orientation:o,unit:'pt',format:[g.w,g.h]});else doc2.addPage([g.w,g.h],o);doc2.addImage(g.cv.toDataURL('image/jpeg',.85),'JPEG',0,0,g.w,g.h)});
      const b=doc2.output('blob');if(b.size>=f.size)return f;
      return new File([b],f.name.replace(/\.[^.]+$/,'')+'.pdf',{type:'application/pdf'});
    }catch(e){console.warn('encolhe',e);return f}
  }
  /* Importação em lote (Magno, 15/12/2026): leva para o Storage os PDFs baixados da pasta do Drive. Reconhece pelo nome "Curso - Nome completo - vence dd-mm-aaaa.pdf", liga ao registro do site que aponta para o Drive (gdrive:) e troca o link. */
  const CURLOTE={'BOMBEIRO CIVIL':'BPC','DEA':'DEA','NR-10':'NR10','NR-33':'NR33','NR-35':'NR35'};
  const LEV=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
  /* nome da pasta do Drive pode ter grafia diferente do cadastro (ex.: Hebert × Herbert, Luis × Luiz): aceita até 2 letras de diferença */
  function achaPessoa(n){const x=NORM(n).replace(/\s+/g,' ').trim();let best=null,bd=3;PA.forEach(p=>{const dd=LEV(x,NORM(p.nome).replace(/\s+/g,' ').trim());if(dd<bd){bd=dd;best=p}});return best}
  async function lote(files){
    const fs=[...files].filter(f=>/\.pdf$/i.test(f.name));
    const d=janela('Importar certificados em lote',`<p>${fs.length} PDF(s) selecionado(s). Não feche esta janela até aparecer o resultado.</p><div id="ltLog" style="max-height:55vh;overflow:auto;font-size:13px;line-height:1.5"></div><p id="ltFim" style="margin-top:10px"></p>`);
    const log=(t,cor)=>{const x=document.createElement('div');x.innerHTML=t;if(cor)x.style.color=cor;const L=d.querySelector('#ltLog');L.appendChild(x);L.scrollTop=L.scrollHeight};
    const {data:rows,error}=await sb.from('bg_certificados').select('id,bombeiro_id,curso_id,vencimento,realizado_em,arquivo,origem').not('arquivo','is',null);
    if(error){log('Não consegui ler o banco: '+esc(error.message),'#C62828');return}
    let ok=0,so=0,ja=0,falha=0,antes=0,depois=0;
    for(const f of fs){
      const m=f.name.match(/^(.+?) - (.+) - vence (\d{2})-(\d{2})-(\d{4})\.pdf$/i);
      const cid=m&&CURLOTE[NORM(m[1])];const pes=m&&achaPessoa(m[2]);
      const doSite=cid&&pes?rows.filter(r=>r.bombeiro_id===pes.id&&r.curso_id===cid):[];
      const reg=doSite.find(r=>/^gdrive:/.test(r.arquivo))||doSite.find(r=>/fonte única/.test(r.origem||''))||null;
      const troca=reg&&!/^gdrive:/.test(reg.arquivo);
      try{
        const f2=await encolhe(f);antes+=f.size;depois+=f2.size;
        const path=troca?reg.arquivo:reg?pes.id+'/'+cid+'/'+(reg.realizado_em||reg.vencimento)+'_'+Date.now()+'.pdf':'sem-vinculo/'+NORM(f.name).replace(/[^A-Z0-9.]+/g,'_');
        const up=await sb.storage.from('bg-certificados').upload(path,f2,{contentType:'application/pdf',upsert:true});
        if(up.error)throw up.error;
        const kb=' · '+Math.round(f.size/1024)+' KB → '+Math.round(f2.size/1024)+' KB';
        if(troca){ja++;log('↻ '+esc(f.name)+kb+' · arquivo trocado')}
        else if(reg){const r=await sb.from('bg_certificados').update({arquivo:path}).eq('id',reg.id);if(r.error)throw r.error;ok++;log('✔ '+esc(f.name)+kb)}
        else{so++;log('◻ '+esc(f.name)+kb+' · guardado, sem curso do site (outro curso ou sem cadastro ativo)','#8A5A00')}
      }catch(e){falha++;log('✖ '+esc(f.name)+' · '+esc(e.message||e),'#C62828')}
    }
    d.querySelector('#ltFim').innerHTML=`<b>${ok} ligados ao site · ${so} guardados sem vínculo · ${ja} trocados pela versão nova · ${falha} com erro.</b><br>Tamanho: ${(antes/1048576).toFixed(1)} MB → ${(depois/1048576).toFixed(1)} MB.`;
    carrega();
  }

  /* Baixar certificados (Magno, 15/12/2026): filtra por bombeiro e curso, marca 1 ou vários; 1 = PDF direto, vários = .zip. Nome: "Curso - Nome - vence dd-mm-aaaa.pdf". */
  const JSZIPU='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
  const nomeArq=(x)=>{const c=C.find(k=>k.id===x.curso_id)||{};const p=PA.find(k=>k.id===x.bombeiro_id)||{};const ext=((x.arquivo||'').match(/\.([a-z0-9]{2,4})$/i)||[,'pdf'])[1].toLowerCase();
    return ((c.curto||x.curso_id)+' - '+(p.nome||'')+' - vence '+BR(x.vencimento).replace(/\//g,'-')+(x.atual?'':' (anterior)')+'.'+ext).replace(/[\/\\:*?"<>|]/g,'-')};
  const salva=(blob,nome)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)};
  async function baixar(){
    const {data,error}=await sb.from('bg_certificados').select('id,bombeiro_id,curso_id,vencimento,arquivo,atual').not('arquivo','is',null).order('vencimento',{ascending:false});
    if(error){alert('Não foi possível carregar os certificados.');return}
    const L=data.filter(x=>!/^gdrive:/.test(x.arquivo));
    const pes=[...new Set(L.map(x=>x.bombeiro_id))].map(id=>PA.find(p=>p.id===id)).filter(Boolean).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    const d=janela('Baixar certificados',`<div class="ctbar" style="margin-bottom:10px"><select id="bxPes"><option value="">Todos os bombeiros</option>${pes.map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join('')}</select>
      <select id="bxCur"><option value="">Todos os cursos</option>${C.map(c=>`<option value="${c.id}">${esc(c.curto)}</option>`).join('')}</select>
      <label style="font-size:13px;display:flex;align-items:center;gap:6px"><input type="checkbox" id="bxAnt"> mostrar certificados anteriores</label></div>
      <label style="font-size:13px;display:block;margin:4px 0 6px"><input type="checkbox" id="bxTodos"> <b>Marcar todos da lista</b></label>
      <div id="bxLista" style="max-height:48vh;overflow:auto;border:1px solid #DCE3EA;border-radius:8px;padding:6px 10px;font-size:13.5px;line-height:1.9"></div>
      <div style="margin-top:10px"><button type="button" id="bxBaixa" style="font:600 14px Inter,sans-serif;border:0;border-radius:8px;padding:9px 14px;background:#0F2A44;color:#fff;cursor:pointer">⤓ Baixar marcados</button> <small id="bxMsg"></small></div>`);
    const lista=()=>{const fp=+d.querySelector('#bxPes').value||0,fc=d.querySelector('#bxCur').value,an=d.querySelector('#bxAnt').checked;
      const V=L.filter(x=>(!fp||x.bombeiro_id===fp)&&(!fc||x.curso_id===fc)&&(an||x.atual));
      d.querySelector('#bxTodos').checked=false;
      d.querySelector('#bxLista').innerHTML=V.length?V.map(x=>`<label style="display:block"><input type="checkbox" value="${x.id}"> ${esc(nomeArq(x))}</label>`).join(''):'<p class="vazio">Nenhum certificado com arquivo neste filtro.</p>'};
    ['#bxPes','#bxCur','#bxAnt'].forEach(q=>d.querySelector(q).onchange=lista);
    d.querySelector('#bxTodos').onchange=e=>d.querySelectorAll('#bxLista input').forEach(i=>i.checked=e.target.checked);
    lista();
    d.querySelector('#bxBaixa').onclick=async()=>{
      const ids=[...d.querySelectorAll('#bxLista input:checked')].map(i=>+i.value);const m=d.querySelector('#bxMsg');
      if(!ids.length){m.textContent='Marque pelo menos um certificado.';m.style.color='#C62828';return}
      const S=L.filter(x=>ids.includes(x.id));m.style.color='#4B5B6E';d.querySelector('#bxBaixa').disabled=true;
      try{
        const pega=async x=>{const {data,error}=await sb.storage.from('bg-certificados').download(x.arquivo);if(error)throw error;return data};
        if(S.length===1){m.textContent='Baixando…';salva(await pega(S[0]),nomeArq(S[0]))}
        else{await carregaJS(JSZIPU);const z=new JSZip();let n=0;
          for(const x of S){m.textContent='Juntando '+(++n)+' de '+S.length+'…';z.file(nomeArq(x),await pega(x))}
          m.textContent='Gerando o .zip…';const fp=+d.querySelector('#bxPes').value||0;const pp=PA.find(p=>p.id===fp);
          salva(await z.generateAsync({type:'blob'}),'Certificados'+(pp?' - '+pp.nome:'')+' - '+new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')+'.zip')}
        m.textContent='Pronto: '+S.length+' certificado(s).';m.style.color='#1E8E4E';
      }catch(e){console.error(e);m.textContent='Não foi possível baixar: '+(e.message||e);m.style.color='#C62828'}
      d.querySelector('#bxBaixa').disabled=false};
  }
  const addMeses=(iso,m)=>{const d=dt(iso);d.setMonth(d.getMonth()+m);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  async function upConfere(d,p,c,i,f){
    const box=d.querySelector('#upBox');const msg=t=>box.innerHTML='<p><small>'+esc(t)+'</small></p>';
    if(f.size>15e6){msg('Arquivo grande demais (máximo 15 MB).');return}
    let t='';try{t=NORM(await textoDo(f,msg))}catch(e){console.error(e);t=''}
    const partes=NORM(p.nome).split(/\s+/).filter(x=>x.length>2&&!['DOS','DAS','DES'].includes(x));
    const achou=partes.filter(x=>t.includes(x));const okNome=achou.length>=Math.min(2,partes.length)&&t.includes(partes[0]);
    const rx=c.ead_padrao?new RegExp(c.ead_padrao,'i'):(c.id==='BPC'?/BOMBEIRO/i:new RegExp(NORM(c.curto),'i'));
    const okCurso=rx.test(t)||rx.test(NORM(t));
    const D=datasDo(t),hj=new Date().toISOString().slice(0,10);
    const passadas=D.filter(x=>x<=hj),futuras=D.filter(x=>x>hj);
    let conc=passadas.length?passadas[passadas.length-1]:'';
    let venc=c.validade_meses&&conc?addMeses(conc,c.validade_meses):(futuras[futuras.length-1]||'');
    const ok=okNome&&okCurso,leu=t.replace(/\s/g,'').length>40;
    const ck=(b,tx)=>`<div>${b?'✔':'✖'} ${tx}</div>`;
    box.innerHTML=`<div class="av" style="background:${ok?'#E9F7EE':'#FFF4E5'};border-color:${ok?'#9AD9AE':'#F5C27A'};color:#1F273F">
      <b>Conferência automática do arquivo</b>
      ${leu?ck(okNome,'Nome: <b>'+esc(p.nome)+'</b>'+(okNome?'':' — não encontrei no arquivo'))+ck(okCurso,'Curso: <b>'+esc(c.nome||c.curto)+'</b>'+(okCurso?'':' — não encontrei no arquivo')):'<div>✖ Não consegui ler o arquivo. Confira você mesmo antes de salvar.</div>'}
      <div style="margin-top:6px">Datas encontradas: ${D.length?D.map(BR).join(' · '):'nenhuma'}</div></div>
      <table><tr><th style="width:38%">Data de conclusão</th><td><input type="date" id="upConc" value="${conc}"></td></tr>
      <tr><th>Data de vencimento</th><td><input type="date" id="upVenc" value="${venc}"><br><small>${c.validade_meses?'Calculado: conclusão + '+c.validade_meses+' meses. Confira com o certificado.':'Use a validade escrita no certificado.'}</small></td></tr></table>
      ${ok?'':'<label style="display:block;margin:8px 0"><input type="checkbox" id="upForca"> Conferi o arquivo e ele é deste funcionário e deste curso (fica marcado "conferir")</label>'}
      <button type="button" id="upSalva" style="margin-top:8px;font:600 14px Inter,sans-serif;border:0;border-radius:8px;padding:9px 14px;background:#1E8E4E;color:#fff;cursor:pointer">Salvar certificado</button> <small id="upMsg"></small>`;
    const ic=box.querySelector('#upConc'),iv=box.querySelector('#upVenc');
    ic.onchange=()=>{if(c.validade_meses&&ic.value)iv.value=addMeses(ic.value,c.validade_meses)};
    /* 17/12/2026 (Magno): certificado que vence ANTES da data atual do SNIER não vai mais calado para o histórico:
       a janela pergunta qual vale. Antes mostrava "Salvo ✓" e o azul não mudava (caso Allan NR-33, 5 envios). */
    let escolha=null;
    const mesmo=a=>a&&(a.aguarda_cert||!a.arquivo)&&Math.abs(dt(a.vencimento)-dt(iv.value))<=45*864e5;
    ic.addEventListener('change',()=>{escolha=null;const q=box.querySelector('#upPerg');if(q)q.remove()});
    iv.addEventListener('change',()=>{escolha=null;const q=box.querySelector('#upPerg');if(q)q.remove()});
    box.querySelector('#upSalva').onclick=async()=>{
      const m=box.querySelector('#upMsg');const fz=box.querySelector('#upForca');
      if(!ok&&!(fz&&fz.checked)){m.textContent='Marque a conferência acima ou escolha o arquivo certo.';m.style.color='#C62828';return}
      if(!ic.value||!iv.value){m.textContent='Preencha as duas datas.';m.style.color='#C62828';return}
      if(iv.value<=ic.value){m.textContent='O vencimento tem que ser depois da conclusão.';m.style.color='#C62828';return}
      const a0=i.atual;
      if(a0&&!mesmo(a0)&&iv.value<a0.vencimento&&!escolha){
        const comArq=a0.arquivo&&!a0.aguarda_cert;
        const q=document.createElement('div');q.id='upPerg';q.className='av';
        q.style.cssText='background:#FFF4E5;border-color:#F5C27A;color:#1F273F;margin-top:10px';
        q.innerHTML=`<b>Qual data vale?</b><div style="margin:6px 0">O SNIER tem <b>${BR(a0.vencimento)}</b> ${comArq?'<b>com</b> certificado anexado':'<b>sem comprovação</b> (sem certificado anexado)'}. Este certificado vence em <b>${BR(iv.value)}</b>, antes.</div>
          <button type="button" data-e="atual" style="font:600 13px Inter,sans-serif;border:0;border-radius:8px;padding:8px 12px;background:#1E8E4E;color:#fff;cursor:pointer;margin:4px 6px 0 0">Usar este certificado (vira o atual: ${BR(iv.value)})</button>
          <button type="button" data-e="hist" style="font:600 13px Inter,sans-serif;border:1px solid #9AA8B8;border-radius:8px;padding:8px 12px;background:#fff;color:#1F273F;cursor:pointer;margin:4px 0 0">Guardar só no histórico (o atual continua ${BR(a0.vencimento)})</button>`;
        const velho=box.querySelector('#upPerg');if(velho)velho.remove();
        box.querySelector('#upSalva').insertAdjacentElement('beforebegin',q);
        q.querySelectorAll('button').forEach(b=>b.onclick=()=>{escolha=b.dataset.e;q.remove();box.querySelector('#upSalva').click()});
        m.textContent='Escolha uma das opções acima.';m.style.color='#B26A00';return}
      box.querySelector('#upSalva').disabled=true;m.style.color='#4B5B6E';m.textContent='Salvando…';
      try{
        const u=(await sb.auth.getUser()).data.user;const quem=(u&&u.email||'').split('@')[0];
        const f2=await encolhe(f);
        const ext=(f2.name.match(/\.([a-z0-9]{2,4})$/i)||[,'pdf'])[1].toLowerCase();
        const path=p.id+'/'+c.id+'/'+ic.value+'_'+Date.now()+'.'+ext;
        const up=await sb.storage.from('bg-certificados').upload(path,f2,{contentType:f2.type||'application/pdf'});if(up.error)throw up.error;
        const hoje=new Date().toLocaleDateString('pt-BR');
        const reg={arquivo:path,realizado_em:ic.value,vencimento:iv.value,aguarda_cert:false,
          origem:'SNIER · upload de '+quem+' em '+hoje+(ok?'':' (conferir)'),
          obs:'Conferência automática: nome '+(okNome?'✔':'✖')+' · curso '+(okCurso?'✔':'✖')+' · arquivo '+f.name};
        const a=i.atual;let r,fim;
        if(mesmo(a)){
          r=await sb.from('bg_certificados').update(reg).eq('id',a.id);fim='atual';
        }else if(!a||iv.value>=a.vencimento||escolha==='atual'){
          if(escolha==='atual')reg.obs+=' · Vence antes da data que estava no SNIER ('+BR(a.vencimento)+'); '+quem+' escolheu usar este certificado';
          if(a){const x=await sb.from('bg_certificados').update({atual:false,substituido_em:new Date().toISOString()}).eq('id',a.id);if(x.error)throw x.error}
          r=await sb.from('bg_certificados').insert(Object.assign({bombeiro_id:p.id,curso_id:c.id,atual:true},reg));fim='atual';
        }else{
          reg.obs+=' · Guardado no histórico por escolha de '+quem+'; o atual continua '+BR(a.vencimento);
          r=await sb.from('bg_certificados').insert(Object.assign({bombeiro_id:p.id,curso_id:c.id,atual:false},reg));fim='hist';
        }
        if(r.error)throw r.error;
        if(fim==='hist'){m.style.color='#B26A00';m.textContent='Guardado no histórico. O atual continua '+BR(a.vencimento)+'.';await carrega();return}
        m.style.color='#1E8E4E';m.textContent='Salvo ✓ Agora é o certificado atual (vence '+BR(iv.value)+').';
        await new Promise(z=>setTimeout(z,1500));d.remove();await carrega();
      }catch(e){console.error(e);m.style.color='#C62828';m.textContent='Não salvou: '+(e.message||e);box.querySelector('#upSalva').disabled=false}
    };
  }
  async function arquivos(pid){ /* 15/12/2026 (Magno): certificados de UM bombeiro, separados por curso, vistos no próprio site */
    const p=P.find(x=>x.id===pid);
    const d=janela('Certificados · '+p.nome,`<label style="font-size:13px;display:flex;align-items:center;gap:6px;margin-bottom:8px"><input type="checkbox" id="vcAnt"> mostrar certificados anteriores</label>
      <div id="vcLista"></div><div id="ctPrev" style="margin-top:10px"></div>`);
    let V=[];
    const lista=()=>{const an=d.querySelector('#vcAnt').checked;V=[];
      const blocos=C.map(c=>{const I=info(p,c);const itens=[];
        if(I.atual&&I.atual.arquivo)itens.push(V.push({c,a:I.atual,ant:false})-1);
        if(an)I.hist.filter(x=>!x.atual&&x.arquivo).sort((a,b)=>a.vencimento<b.vencimento?1:-1).forEach(x=>itens.push(V.push({c,a:x,ant:true})-1));
        const bt=itens.map(n=>{const x=V[n];return `<a class="bx" href="#" data-n="${n}" style="display:inline-block;margin:2px 6px 2px 0">📄 vence ${BR(x.a.vencimento)}${x.ant?' (anterior)':''}</a>`}).join('');
        return `<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #EEF2F6;font-size:13.5px"><b style="min-width:120px">${esc(c.curto)}</b><span>${bt||'<span style="color:#9AA6B4">sem certificado</span>'}</span></div>`}).join('');
      d.querySelector('#vcLista').innerHTML=blocos;d.querySelector('#ctPrev').innerHTML='';
      d.querySelectorAll('#vcLista [data-n]').forEach(a=>a.onclick=e=>{e.preventDefault();abre(+a.dataset.n)})};
    const abre=async n=>{const x=V[n];const box=d.querySelector('#ctPrev');box.innerHTML='Carregando…';
      d.querySelectorAll('#vcLista [data-n]').forEach(a=>a.style.outline=+a.dataset.n===n?'2px solid #0F2A44':'');
      try{const u=await urlArq(x.a.arquivo);const pdf=/\.pdf$/i.test(x.a.arquivo)||/^gdrive:/.test(x.a.arquivo);
        box.innerHTML=`<p><b>${esc(x.c.curto)}</b> · vence ${BR(x.a.vencimento)}${x.ant?' (anterior)':''} · <a href="${u}" target="_blank" rel="noopener" style="display:inline-block;margin-left:6px;padding:7px 14px;border-radius:8px;background:#FCE61A;border:1px solid #D9C400;color:#0F2A44;font-weight:700;text-decoration:none">⤢ Abrir em tela cheia</a></p>`+(pdf?`<iframe src="${u}" title="Certificado" style="width:100%;height:60vh;border:1px solid #DCE3EA;border-radius:8px"></iframe>`:`<img class="pv" src="${u}" alt="Certificado ${esc(x.c.curto)}" style="max-width:100%">`);
      }catch(e){box.textContent='Não foi possível abrir o arquivo.'}};
    d.querySelector('#vcAnt').onchange=lista;
    lista();
  }
  function tabela(){ // linhas filtradas para Excel/PDF
    return filtrados().map(p=>({p,I:C.map(c=>info(p,c))}));
  }
  function filtrosTxt(){
    const f=[];const v=id=>$('#'+id);
    if(v('ctBusca').value)f.push('busca "'+v('ctBusca').value+'"');
    ['ctTime','ctCurso','ctSit'].forEach(id=>{const s=v(id);if(s.value)f.push(s.options[s.selectedIndex].text.replace(/^[^\wÀ-ú]+/,''))});
    return f.length?f.join(' · '):'sem filtro';
  }
  async function excel(){
    if(!window.XLSX){await new Promise((ok,er)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';s.onload=ok;s.onerror=er;document.head.appendChild(s)}).catch(()=>{})}
    if(!window.XLSX){alert('Não foi possível gerar o Excel agora. Tente de novo.');return}
    const T=tabela();
    const cab=['Matrícula','Nome','Time','CPF',...C.flatMap(c=>[c.curto+' (vencimento)',c.curto+' (situação)'])];
    const aoa=[['Gestão de certificados · Brasil Gestão · Shopping Vila Velha'],['Gerado em '+new Date().toLocaleString('pt-BR')+' · Filtros: '+filtrosTxt()],[],cab];
    T.forEach(({p,I})=>aoa.push([p.matricula,p.nome,p.equipe||'',p.cpf?fcpf(p.cpf):'',...I.flatMap(i=>[i.atual?BR(i.atual.vencimento):'',COR[i.s][2]+(i.conf.length?' (divergência)':'')])]));
    const ws=XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols']=[{wch:10},{wch:38},{wch:12},{wch:15},...C.flatMap(()=>[{wch:14},{wch:12}])];
    ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:cab.length-1}}];
    const hx=c=>c.replace('#','').toUpperCase();
    ws['A1'].s={font:{bold:true,sz:14}};
    cab.forEach((_,ci)=>{const a=XLSX.utils.encode_cell({r:3,c:ci});ws[a].s={font:{bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'0F2A44'}},alignment:{horizontal:'center',wrapText:true}}});
    T.forEach(({I},ri)=>I.forEach((i,k)=>{const [bg,fg]=COR[i.s];[4+k*2,5+k*2].forEach(ci=>{const a=XLSX.utils.encode_cell({r:4+ri,c:ci});if(ws[a])ws[a].s={fill:{fgColor:{rgb:hx(bg)}},font:{color:{rgb:hx(fg)},bold:true},alignment:{horizontal:'center'}}})}));
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Certificados');
    XLSX.writeFile(wb,'Certificados BG Shopping Vila Velha '+new Date().toISOString().slice(0,10)+'.xlsx');
  }
  function pdf(){
    const T=tabela();
    const w=window.open('','_blank');if(!w){alert('O navegador bloqueou a janela. Permita pop-ups para snier.com.br e tente de novo.');return}
    const lin=T.map(({p,I})=>`<tr><td class="n"><b>${esc(p.nome)}</b><br><small>${esc(p.matricula)} · ${esc(p.equipe||'')}</small></td><td class="n">${p.cpf?esc(fcpf(p.cpf)):'—'}</td>${I.map(i=>`<td style="background:${COR[i.s][0]};color:${COR[i.s][1]}">${i.atual?BR(i.atual.vencimento):'Pendente'}${i.conf.length?' !':''}</td>`).join('')}</tr>`).join('');
    const css='@page{size:A4 landscape;margin:10mm}body{font:11px Inter,Arial,sans-serif;color:#1F273F;-webkit-print-color-adjust:exact;print-color-adjust:exact}.cab{display:flex;align-items:center;gap:12px;background:#0F2A44;color:#fff;padding:10px 14px;border-radius:8px}.cab img{height:30px}.cab h1{font-size:16px;margin:0;flex:1}.cab span{font-size:10px;text-align:right}p.f{margin:6px 0;color:#4B5B6E}table{width:100%;border-collapse:collapse}th{background:#F2F5F8;padding:6px;border:1px solid #DCE3EA}td{padding:5px;border:1px solid #fff;text-align:center;font-weight:600}td.n{text-align:left;font-weight:400;border:1px solid #EEF2F6}.leg span{display:inline-block;margin-right:12px}.leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px}.rod{margin-top:8px;color:#7A8797;font-size:9px}tr{page-break-inside:avoid}';
    w.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Certificados · Brasil Gestão</title><style>'+css+'</style></head><body><div class="cab"><img src="'+location.origin+'/img/bg-logo-branco.png" onerror="this.remove()" alt=""><h1>Gestão de certificados · Shopping Vila Velha</h1><span>Brasil Gestão<br>Gerado em '+new Date().toLocaleString('pt-BR')+'</span></div><p class="f">Filtros: '+esc(filtrosTxt())+' · '+T.length+' funcionário(s)</p><p class="leg f">'+Object.values(COR).map(c=>'<span><i style="background:'+c[0]+'"></i>'+c[2]+'</span>').join('')+'<span>! = divergência na planilha</span></p><table><thead><tr><th>Funcionário</th><th>CPF</th>'+C.map(c=>'<th>'+esc(c.curto)+'</th>').join('')+'</tr></thead><tbody>'+lin+'</tbody></table><p class="rod">SNIER · snier.com.br</p><script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>');
    w.document.close();
  }
  // ===== Sub-aba EAD (escoladeherois.net): progresso dos cursos por grupo (11/12/2026) =====
  let EP=null;
  const GRUPOS={SVV:'SVV · Shopping Vila Velha'};
  const PRINC=[/Desfibrilador/i,/^NR ?10/i,/NR ?33/i,/NR ?35/i];
  // Nomes curtos das colunas do EAD (Magno, 11/12/2026). null = curso fora da tabela (não apaga nada no EAD).
  const NOMES=[[/^18\s*[-–]\s*NR ?35/i,null],[/^35\s*[-–]\s*NR ?10/i,null],[/AVALIA[ÇC][ÕO]ES.*BOMBEIRO/i,null],[/M[óo]dulo Auxiliar/i,null],
    [/Desfibrilador/i,'DEA'],[/^14\s*[-–]\s*NR ?33|Vigia/i,'NR 33 Vigia'],[/NR ?33/i,'NR 33<br>Trabalho'],[/NR ?10/i,'NR 10'],[/NR ?35/i,'NR 35 Altura'],
    [/Conduta/i,'C. Conduta BG'],[/Mantas T[ée]rmicas/i,'M. Térmica VE'],[/NR\W*0?6/i,'NR 6 EPI'],[/Primeiros Socorros/i,'Primeiros Socorros'],
    [/Fauna/i,'Manejo de Fauna'],[/C[âa]meras? T[ée]rmica/i,'Câmera Térmica'],[/Motosserra/i,'NR 12 Motosserra'],[/Desencarceramento/i,'Desencarceramento'],
    [/OPERADOR DE VE[ÍI]CULO/i,'Operador VE'],[/NT ?07/i,'NT07 BPC'],[/^BREC/i,'BREC']];
  // Validade (Magno, 11/12/2026): tirada da planilha do Guilherme (vencimento − conclusão no EAD, 40+ casos). Sem dado = "a definir".
  const VAL={'DEA':'1 ano','NR 33<br>Trabalho':'1 ano','NR 33 Vigia':'1 ano','NR 10':'2 anos','NR 35 Altura':'2 anos','C. Conduta BG':'2 anos','M. Térmica VE':'1 ano'};
  // Só os cursos exigidos no contrato da BG (Guilherme/Magno, 11/12/2026). Os outros ficam no EAD, só não aparecem aqui.
  const valid=n=>{const r=regra(n);return r&&r[1]&&VAL[r[1]]?'validade '+VAL[r[1]]:'validade a definir'};
  const regra=n=>NOMES.find(([re])=>re.test(n));
  const oculto=n=>{const r=regra(n);return !(r&&r[1]&&VAL[r[1]])};
  const curto=n=>{const r=regra(n);return r&&r[1]?r[1]:esc(n.replace(/^\d+\s*[-–]\s*/,''))};
  const dBR2=s=>{const d=new Date(s);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getFullYear()).slice(2)};
  async function ead(){
    const box=$('#ctEad');
    if(!EP){box.innerHTML='<p class="vazio">Carregando…</p>';
      try{const [b,v,p,a]=await Promise.all([sb.from('bg_bombeiros').select('id,matricula,nome,equipe,contrato,ativo,classificacao,papel'),sb.from('bg_ead_vinculo').select('*'),sb.from('bg_ead_progresso').select('bombeiro_id,ead_curso_id,curso,progresso,concluido_em,certificado_url'),sb.from('bg_ead_atualizacoes').select('*').order('feita_em',{ascending:false}).limit(1)]);
        if(b.error||v.error||p.error)throw(b.error||v.error||p.error);EP={b:b.data,v:v.data,p:p.data,a:(a.data||[])[0]}}catch(e){box.innerHTML='<p class="vazio">Não foi possível carregar os dados do EAD.</p>';console.error(e);return}
      const gs=[...new Set(EP.b.filter(x=>x.ativo&&x.contrato).map(x=>x.contrato))].sort();
      box.innerHTML=`<div class="ctbar"><select id="eaGrupo">${gs.map(g=>`<option value="${esc(g)}">${esc(GRUPOS[g]||g)}</option>`).join('')}</select><input type="search" id="eaBusca" placeholder="Buscar nome ou matrícula" style="flex:0 1 210px;min-width:0;width:210px"><select id="eaVer"><option value="">Todos os cursos do EAD</option><option value="princ">Só DEA, NR 10, NR 33 e NR 35</option></select><button type="button" class="ctbt" id="eaAtu" title="Busca agora no EAD os cursos de todos os bombeiros do grupo">⟳ Atualizar do EAD</button><button type="button" class="ctbt" id="eaXls">⤓ Excel</button><button type="button" class="ctbt" id="eaPdf">⤓ PDF</button></div><div class="ctleg"><span id="eaData" style="font-weight:600;color:#0F2A44"></span><span><i style="background:#2FB344"></i>Concluído</span><span><i style="background:#FFD43B"></i>Em andamento</span><span><i style="background:#C9D2DE"></i>Inscrito</span><span><i style="background:#fff;border:1px solid #fff"></i>Não inscrito</span></div><div class="ctwrap"><div id="eaTab"></div></div>`;
      ['eaGrupo','eaBusca','eaVer'].forEach(id=>$('#'+id).addEventListener('input',eadDesenha));
      $('#eaAtu').onclick=()=>eadAtualiza(true);
      $('#eaXls').onclick=eadExcel;$('#eaPdf').onclick=eadPdf;
      $('#eaGrupo').addEventListener('change',()=>eadAtualiza(false));
    }
    eadDesenha();eadAtualiza(false);
  }
  // Atualiza do EAD (ao abrir a sub-aba e no botão). manual=true mostra aviso de quem ficou sem usuário no EAD.
  let eadRodando=false;
  async function eadAtualiza(manual){
    if(eadRodando)return;eadRodando=true;const bt=$('#eaAtu'),g=$('#eaGrupo').value;
    if(bt){bt.disabled=true;bt.textContent='⟳ Atualizando…'}$('#eaData').textContent='Atualizando do EAD…';
    try{const {data,error}=await sb.functions.invoke('ead-atualiza',{body:{grupo:g}});if(error||!data||!data.ok)throw new Error((data&&data.erro)||(error&&error.message)||'falha');
      const [p,a]=await Promise.all([sb.from('bg_ead_progresso').select('bombeiro_id,ead_curso_id,curso,progresso,concluido_em,certificado_url'),sb.from('bg_ead_atualizacoes').select('*').order('feita_em',{ascending:false}).limit(1),sb.from('bg_ead_vinculo').select('*').then(v=>{if(!v.error)EP.v=v.data})]);
      if(!p.error)EP.p=p.data;if(!a.error)EP.a=(a.data||[])[0];
      const sem=data.sem_usuario||[];if(manual&&sem.length)alert('Sem usuário no EAD (conferir o nome): '+sem.join(', '));
    }catch(e){if(manual)alert('Não foi possível atualizar agora: '+e.message)}
    finally{eadRodando=false;const b2=$('#eaAtu');if(b2){b2.disabled=false;b2.textContent='⟳ Atualizar do EAD'}if($('#eaTab'))eadDesenha()}
  }
  function eadQuando(){return EP&&EP.a?'Última atualização: '+new Date(EP.a.feita_em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Ainda não atualizado'}
  function eadDados(){
    const g=$('#eaGrupo').value,q=$('#eaBusca').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),so=$('#eaVer').value==='princ';
    const V=Object.fromEntries(EP.v.map(x=>[x.bombeiro_id,x]));
    const pes=EP.b.filter(x=>x.ativo&&x.contrato===g&&x.equipe!=='ADMINISTRAÇÃO'&&x.classificacao!=='Teste'&&x.papel!=='Administrador').filter(x=>!q||x.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q)||String(x.matricula).includes(q)).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    const ids=new Set(pes.map(x=>x.id)),P=EP.p.filter(x=>ids.has(x.bombeiro_id)&&!oculto(x.curso));
    const cont={};P.forEach(x=>{cont[x.ead_curso_id]=cont[x.ead_curso_id]||{id:x.ead_curso_id,nome:x.curso,n:0};cont[x.ead_curso_id].n++});
    let cur=Object.values(cont).sort((a,b)=>{const pa=PRINC.findIndex(r=>r.test(a.nome)),pb=PRINC.findIndex(r=>r.test(b.nome));return (pa<0?9:pa)-(pb<0?9:pb)||b.n-a.n||a.nome.localeCompare(b.nome)});
    if(so)cur=cur.filter(c=>PRINC.some(r=>r.test(c.nome))&&!/Vigia|^\d+ - /.test(c.nome));
    const M={};P.forEach(x=>M[x.bombeiro_id+'|'+x.ead_curso_id]=x);
    return {pes,cur,M,V};
  }
  function eadDesenha(){
    const {pes,cur,M,V}=eadDados();let nc=0,na=0;
    if(!eadRodando)$('#eaData').textContent=eadQuando();
    const lin=pes.map(p=>{const v=V[p.id];return `<tr><td class="nm"><b>${esc(p.nome)}</b><span>${esc(p.matricula)} · ${esc(p.equipe||'')}${v?'':' · <b style="color:#B91C1C">sem usuário no EAD</b>'}</span></td>${cur.map(c=>{const x=M[p.id+'|'+c.id];if(!x)return '<td></td>';
      if(x.progresso>=100&&x.concluido_em){nc++;return `<td>${x.certificado_url&&window.SNIER_EAD_CERT_OK?`<a class="ep" href="${esc(x.certificado_url)}" target="_blank" rel="noopener" style="background:#2FB344;color:#fff;text-decoration:none" title="Concluído em ${new Date(x.concluido_em).toLocaleString('pt-BR')} · abrir certificado">📄 ${dBR2(x.concluido_em)}</a>`:`<span class="ep" style="background:#2FB344;color:#fff" title="Concluído em ${new Date(x.concluido_em).toLocaleString('pt-BR')}">${dBR2(x.concluido_em)}</span>`}</td>`}
      if(x.progresso>0){na++;return `<td><span class="ep" style="background:#FFD43B;color:#3A2E00">${x.progresso}%</span></td>`}
      return '<td><span class="ep" style="background:#C9D2DE;color:#3B4656">0%</span></td>'}).join('')}</tr>`}).join('');
    $('#eaTab').innerHTML=pes.length?`<table><thead><tr><th class="nm">Funcionário<small>matrícula · time</small></th>${cur.map(c=>`<th title="${esc(c.nome)}" style="white-space:normal;min-width:86px">${curto(c.nome)}<small style="display:block;font-weight:400;color:${/definir/.test(valid(c.nome))?'#9AA6B4':'#0F2A44'}">${valid(c.nome)}</small></th>`).join('')}</tr></thead><tbody>${lin}</tbody></table>`:'<p class="vazio">Nenhum funcionário com esses filtros.</p>';

  }
  function eadResumo(){const {pes,cur,M}=eadDados();let nc=0,na=0,ni=0;pes.forEach(p=>cur.forEach(c=>{const x=M[p.id+'|'+c.id];if(!x)return;if(x.progresso>=100&&x.concluido_em)nc++;else if(x.progresso>0)na++;else ni++}));return pes.length+' funcionário(s) · '+cur.length+' curso(s) · '+nc+' concluídos · '+na+' em andamento · '+ni+' inscritos sem iniciar'}
  function eadPdf(){
    const {pes,cur,M}=eadDados();const w=window.open('','_blank');if(!w){alert('O navegador bloqueou a janela. Permita pop-ups para snier.com.br e tente de novo.');return}
    const cel=x=>!x?'<td></td>':x.progresso>=100&&x.concluido_em?'<td style="background:#2FB344;color:#fff">'+dBR2(x.concluido_em)+'</td>':x.progresso>0?'<td style="background:#FFD43B;color:#3A2E00">'+x.progresso+'%</td>':'<td style="background:#C9D2DE;color:#3B4656">0%</td>';
    const lin=pes.map(p=>'<tr><td class="n"><b>'+esc(p.nome)+'</b><br><small>'+esc(p.matricula)+' · '+esc(p.equipe||'')+'</small></td>'+cur.map(c=>cel(M[p.id+'|'+c.id])).join('')+'</tr>').join('');
    const css='@page{size:A4 landscape;margin:8mm}body{font:9.5px Inter,Arial,sans-serif;color:#1F273F;-webkit-print-color-adjust:exact;print-color-adjust:exact}.cab{display:flex;align-items:center;gap:12px;background:#0F2A44;color:#fff;padding:10px 14px;border-radius:8px}.cab img{height:28px}.cab h1{font-size:15px;margin:0;flex:1}.cab span{font-size:10px;text-align:right}p.f{margin:6px 0;color:#4B5B6E;font-size:10.5px}table{width:100%;border-collapse:collapse;table-layout:fixed}th{background:#F2F5F8;padding:4px 2px;border:1px solid #DCE3EA;font-size:8.5px}td{padding:4px 2px;border:1px solid #EEF2F6;text-align:center;font-weight:600}td.n{text-align:left;font-weight:400;width:150px}th.n{width:150px}.leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 4px 0 10px;vertical-align:-1px;border:1px solid #C9D2DE}tr{page-break-inside:avoid}.rod{margin-top:8px;color:#7A8797;font-size:9px}';
    w.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>EAD · Brasil Gestão</title><style>'+css+'</style></head><body><div class="cab"><img src="'+location.origin+'/img/bg-logo-branco.png" onerror="this.remove()" alt=""><h1>EAD Escola de Heróis · '+esc(($('#eaGrupo').selectedOptions[0]||{}).text||'')+'</h1><span>Brasil Gestão<br>Gerado em '+new Date().toLocaleString('pt-BR')+'</span></div><p class="f">'+esc(eadQuando())+' · '+esc(eadResumo())+'</p><p class="f leg"><i style="background:#2FB344"></i>Concluído (data)<i style="background:#FFD43B"></i>Em andamento (%)<i style="background:#C9D2DE"></i>Inscrito<i style="background:#fff"></i>Não inscrito</p><table><thead><tr><th class="n">Funcionário</th>'+cur.map(c=>'<th>'+curto(c.nome)+'<br><span style="font-weight:400;color:#4B5B6E">'+valid(c.nome)+'</span></th>').join('')+'</tr></thead><tbody>'+lin+'</tbody></table><p class="rod">SNIER · snier.com.br · Fonte: EAD Escola de Heróis</p><script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>');
    w.document.close();
  }
  async function eadExcel(){
    if(!window.XLSX){await new Promise((ok,er)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';s.onload=ok;s.onerror=er;document.head.appendChild(s)}).catch(()=>{})}
    if(!window.XLSX){alert('Não foi possível gerar o Excel agora. Tente de novo.');return}
    const {pes,cur,M}=eadDados();
    const aoa=[['EAD Escola de Heróis · '+($('#eaGrupo').selectedOptions[0]||{}).text],[eadQuando()+' · '+eadResumo()],[],['Matrícula','Nome','Time',...cur.map(c=>curto(c.nome).replace(/<br>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"')+' ('+valid(c.nome)+')')]];
    pes.forEach(p=>aoa.push([p.matricula,p.nome,p.equipe||'',...cur.map(c=>{const x=M[p.id+'|'+c.id];return !x?'':x.progresso>=100&&x.concluido_em?'Concluído '+dBR2(x.concluido_em):x.progresso+'%'})]));
    const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:10},{wch:38},{wch:12},...cur.map(()=>({wch:16}))];
    aoa[3].forEach((_,ci)=>{const a=XLSX.utils.encode_cell({r:3,c:ci});ws[a].s={font:{bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'0F2A44'}},alignment:{wrapText:true,horizontal:'center'}}});
    pes.forEach((p,ri)=>cur.forEach((c,k)=>{const a=XLSX.utils.encode_cell({r:4+ri,c:3+k});const v=ws[a]&&ws[a].v;if(!v)return;ws[a].s={fill:{fgColor:{rgb:/^Conclu/.test(v)?'2FB344':v==='0%'?'C9D2DE':'FFD43B'}},font:{bold:true,color:{rgb:/^Conclu/.test(v)?'FFFFFF':'1F273F'}},alignment:{horizontal:'center'}}}));
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'EAD');XLSX.writeFile(wb,'EAD Escola de Herois '+$('#eaGrupo').value+' '+new Date().toISOString().slice(0,10)+'.xlsx');
  }
  /* ===== Convocações (13/12/2026): registro de cada aviso de curso vencendo/vencido enviado ao funcionário — prova de ciência.
     Fontes: bg_cert_avisos (identificado), bg_cert_confirmacoes (e-mail enviado, clique em "Abrir o curso"), bg_ead_progresso (andamento no EAD). */
  const COPIAS=['magnororiz@gmail.com','liderbrasilgestao@gmail.com','guilherme.brasilgestao@gmail.com','sac@escoladeherois.com','escoladeherois.sac@gmail.com'];
  let CV=null;
  const dh=s=>s?new Date(s).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  const st=(bg,fg,tx)=>`<span class="cvst" style="background:${bg};color:${fg}">${tx}</span>`;
  async function conv(){
    const box=$('#ctConv');box.innerHTML='<p class="vazio">Carregando…</p>';
    try{
      const [a,f,b,k,c,e]=await Promise.all([
        sb.from('bg_cert_avisos').select('id,certificado_id,tipo,criado_em,email_status,email_em').not('email_status','is',null).neq('email_status','ponto de partida'),
        sb.from('bg_cert_confirmacoes').select('id,bombeiro_id,curso_id,vencimento,cor,email,ead_zerado_em,enviado_em,confirmado_em,confirmado_via,confirmado_navegador,criado_em,aviso_id,certificado_id,ead_curso_id,ead_situacao,erro,lembrete_em,escalado_em'),
        sb.from('bg_bombeiros').select('id,nome,matricula,equipe'),
        sb.from('bg_cert_cursos').select('id,nome,curto'),
        sb.from('bg_certificados').select('id,bombeiro_id,curso_id,vencimento'),
        sb.from('bg_ead_progresso').select('bombeiro_id,ead_curso_id,progresso,concluido_em,atualizado_em')]);
      const er=a.error||f.error||b.error||k.error||c.error||e.error;if(er)throw er;
      const B=Object.fromEntries(b.data.map(x=>[x.id,x])),K=Object.fromEntries(k.data.map(x=>[x.id,x])),CE=Object.fromEntries(c.data.map(x=>[x.id,x]));
      const E=Object.fromEntries(e.data.map(x=>[x.bombeiro_id+'|'+x.ead_curso_id,x])),A=Object.fromEntries(a.data.map(x=>[x.id,x]));
      const usados=new Set(f.data.map(x=>x.aviso_id).filter(Boolean));
      const L=f.data.map(x=>({conf:x,av:A[x.aviso_id]||null,bid:x.bombeiro_id,cid:x.curso_id,venc:x.vencimento,cor:x.cor}));
      a.data.filter(x=>!usados.has(x.id)).forEach(x=>{const ce=CE[x.certificado_id]||{};L.push({conf:null,av:x,bid:ce.bombeiro_id,cid:ce.curso_id,venc:ce.vencimento,cor:x.tipo==='vencido'?'vermelho':'amarelo'})});
      L.forEach(r=>{r.b=B[r.bid]||{nome:'?'};r.k=K[r.cid]||{curto:r.cid,nome:r.cid};r.ead=r.conf&&r.conf.ead_curso_id?E[r.bid+'|'+r.conf.ead_curso_id]||null:null;
        r.quando=(r.conf&&(r.conf.enviado_em||r.conf.criado_em))||(r.av&&(r.av.email_em||r.av.criado_em))||''});
      L.sort((x,y)=>String(y.quando).localeCompare(String(x.quando)));
      CV=L;
    }catch(err){box.innerHTML='<p class="vazio">Não foi possível carregar as convocações. Tente de novo em instantes.</p>';console.error(err);return}
    box.innerHTML=`<div class="ctinfo">Registro de cada convocação para renovar curso: quando o sistema identificou o vencimento, quando o e-mail saiu (com cópia para a liderança e o SAC) e as provas de que o funcionário recebeu. <b>Recebimento</b> = clique no botão "Abrir o curso" do e-mail (fica gravada a data e a hora). Toque numa linha para ver os detalhes.</div>
<div class="ctbar"><input type="search" id="cvBusca" placeholder="Buscar nome ou curso"><select id="cvSit"><option value="">Todas</option><option value="sem">Sem recebimento</option><option value="rec">Recebidas</option><option value="fal">Não enviadas (falha)</option></select><span class="ctcont" id="cvCont"></span></div>
<div class="ctwrap"><div id="cvTab"></div></div>`;
    ['cvBusca','cvSit'].forEach(id=>$('#'+id).addEventListener('input',convDesenha));
    convDesenha();
  }
  function convSit(r){
    if(!r.conf||!r.conf.enviado_em)return 'fal';
    return r.conf.confirmado_em?'rec':'sem';
  }
  function convEad(r){
    if(!r.conf)return '—';
    const x=r.ead,env=r.conf.enviado_em;
    if(x&&env&&x.atualizado_em&&x.atualizado_em<env)return st('#C9D2DE','#3B4656','0% · atualiza às 05:00');
    if(x&&x.concluido_em&&x.progresso>=100&&(!env||x.concluido_em>env))return st('#2FB344','#fff','Concluído '+dh(x.concluido_em).slice(0,10));
    if(x&&x.progresso>0)return st('#FFD43B','#3A2E00',x.progresso+'%');
    return st('#C9D2DE','#3B4656','0% · não começou');
  }
  function convDesenha(){
    const q=$('#cvBusca').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),s=$('#cvSit').value;
    const L=CV.filter(r=>(!s||convSit(r)===s)&&(!q||(r.b.nome+' '+r.k.curto+' '+r.k.nome).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q)));
    const n={rec:0,sem:0,fal:0};CV.forEach(r=>n[convSit(r)]++);
    $('#cvCont').textContent=CV.length+' convocação(ões) · '+n.rec+' recebida(s) · '+n.sem+' sem recebimento · '+n.fal+' não enviada(s)';
    const cor=r=>r.cor==='vermelho'?COR.verm:COR.amar;
    const lin=L.map((r,i)=>{const sit=convSit(r),c=r.conf;
      const envio=c&&c.enviado_em?`<b>${dh(c.enviado_em)}</b><small>${esc(c.email||'')}</small>`:st('#FDE2E2','#7F1D1D',esc((r.av&&r.av.email_status)||'não enviado'));
      const rec=sit==='rec'?`${st('#2FB344','#fff','✔ '+dh(c.confirmado_em))}<small>${esc(c.confirmado_via||'')}</small>`:sit==='sem'?st('#FFE8CC','#7A3E00','Aguardando'):'—';
      return `<tr data-i="${CV.indexOf(r)}"><td class="nm"><b>${esc(r.b.nome)}</b><span>${esc(r.b.matricula||'')} · ${esc(r.b.equipe||'')}</span></td><td><b>${esc(r.k.curto)}</b></td><td>${st(cor(r)[0],cor(r)[1],BR(r.venc||''))}</td><td>${r.av?dh(r.av.criado_em):'<small>(envio manual)</small>'}</td><td>${envio}</td><td>${c&&c.lembrete_em?'<b>'+dh(c.lembrete_em)+'</b><small>só para o funcionário</small>':'—'}</td><td>${c&&c.escalado_em?'<b>'+dh(c.escalado_em)+'</b><small>funcionário + aviso à gestão</small>':'—'}</td><td>${rec}</td><td>${convEad(r)}</td></tr>`}).join('');
    $('#cvTab').innerHTML=L.length?`<table><thead><tr><th class="nm">Funcionário<small>matrícula · time</small></th><th>Curso</th><th>Vencimento</th><th>Identificado em</th><th>1ª convocação<small>e-mail enviado</small></th><th>2ª convocação<small>lembrete · 3 dias em 0%</small></th><th>3ª convocação<small>funcionário + aviso à gestão · 6 dias em 0%</small></th><th>Recebimento<small>clique em "Abrir o curso"</small></th><th>Andamento no EAD</th></tr></thead><tbody>${lin}</tbody></table>`:'<p class="vazio">Nenhuma convocação com esses filtros.</p>';
    $('#cvTab').querySelectorAll('tr[data-i]').forEach(t=>t.onclick=()=>convDetalhe(CV[+t.dataset.i]));
  }
  function convDetalhe(r){
    const c=r.conf,a=r.av;
    const li=(t,v)=>`<tr><th style="width:42%">${t}</th><td>${v}</td></tr>`;
    let h='<table>';
    h+=li('Funcionário',esc(r.b.nome)+' · '+esc(r.b.matricula||''));
    h+=li('Curso',esc(r.k.nome||r.k.curto));
    h+=li('Vencimento',BR(r.venc||'')+' ('+(r.cor==='vermelho'?'vencido':'vencendo')+')');
    h+=li('Identificado pelo sistema',a?dh(a.criado_em):'— (envio manual)');
    if(c){
      h+=li('E-mail enviado',c.enviado_em?dh(c.enviado_em):'não enviado');
      h+=li('Para',esc(c.email||''));
      h+=li('Cópias',c.enviado_em&&a?COPIAS.map(esc).join('<br>'):'—');
      h+=li('Curso no EAD na hora do envio',esc(c.ead_situacao||'—')+(c.ead_zerado_em?' · zerado em '+dh(c.ead_zerado_em):''));
      h+=li('2ª convocação (lembrete, só para o funcionário)',c.lembrete_em?dh(c.lembrete_em):'—');
      h+=li('3ª convocação (funcionário + aviso separado à gestão)',c.escalado_em?dh(c.escalado_em):'—');
      h+=li('Recebimento',c.confirmado_em?'<b>'+dh(c.confirmado_em)+'</b> · '+esc(c.confirmado_via||'')+(c.confirmado_navegador?'<br><small>Aparelho: '+esc(c.confirmado_navegador.slice(0,120))+'</small>':''):'Aguardando o clique em "Abrir o curso"');
      h+=li('Andamento no EAD (hoje)',convEad(r));
      if(c.erro)h+=li('Erro',esc(c.erro));
    }else h+=li('Situação do envio',esc((a&&a.email_status)||'')+(a&&a.email_em?' · '+dh(a.email_em):''));
    h+=li('Pedido do certificado à Escola','<small>Entra quando o curso for concluído (etapa seguinte).</small>');
    h+='</table>';
    janela('Convocação · '+r.b.nome+' · '+r.k.curto,h);
  }
  window.snierCertCarrega=carrega;
})();
