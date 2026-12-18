// SNIER – Escala e Bombeiros da Brasil Gestão (vindo de /bg/ em 10/12/2026). Usado em /times-de-resgate/previa/.

// Aba Escala: sub-abas e cadastro de bombeiros (dados só no Supabase, nunca no código).
(function(){
  const $=id=>document.getElementById(id);
  const EQ=['Alfa','Bravo','Charlie','Delta','Folguista'];
  let BOMB=[],EDIT=null,carregado=false;
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const msg=(t,erro)=>{const m=$('bMsg');m.textContent=t||'';m.className='emsg'+(erro?' erro':'')};
  document.querySelectorAll('.esub button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.esub button').forEach(x=>x.classList.toggle('on',x===b));
    document.querySelectorAll('#escala [data-ep]').forEach(p=>p.hidden=p.dataset.ep!==b.dataset.e);
  });
  window.snierBombCarrega=()=>{if(!carregado)carrega()};
  const eqNome=v=>{const x=String(v||'').trim().toLowerCase();return EQ.find(e=>e.toLowerCase()===x)||v||''};

  // Lista de funcionários ativos do contrato + crachás (09/12/2026). Só a função pública (funcao_publica) aparece; as funções internas não.
  $('bLista').onclick=async()=>{
    if(!carregado)await carrega();
    const dB=d=>d?String(d).slice(0,10).split('-').reverse().join('/'):'—',e_=t=>esc(t==null?'':t);
    const L=BOMB.filter(b=>b.ativo!==false&&String(b.papel||'').toLowerCase()!=='administrador'&&String(b.classificacao||'').toLowerCase()!=='teste').sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt'));
    if(!L.length)return alert('Nenhum funcionário ativo.');
    const SIL='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 40"><rect width="30" height="40" fill="#E4E9F0"/><circle cx="15" cy="15" r="7" fill="#AEB9C7"/><path d="M3 40c1-9 6-13 12-13s11 4 12 13z" fill="#AEB9C7"/></svg>');
    const hoje=new Date().toLocaleDateString('pt-BR');
    const ccss='@page{size:A4;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font-family:Inter,Arial,sans-serif;color:#1F273F}.pg{display:grid;grid-template-columns:repeat(3,54mm);gap:6mm;justify-content:center}.cr{width:54mm;height:86mm;border:0.3mm solid #C9D2DE;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column;align-items:center;break-inside:avoid;background:#fff}.ct{width:100%;height:15mm;background:#1F273F;border-bottom:1.2mm solid #FCE61A;display:flex;align-items:center;justify-content:center}.ct img{height:8mm}.cf{margin-top:4mm;width:24mm;height:32mm;border:0.6mm solid #1F273F;border-radius:1.5mm;overflow:hidden;background:#E4E9F0}.cf img{width:100%;height:100%;object-fit:cover}.cn{margin:2.5mm 3mm 0;text-align:center;font:700 3.4mm/1.15 Arial,sans-serif;text-transform:uppercase}.cfu{margin-top:1.2mm;text-align:center;font:600 2.7mm/1.25 Arial;color:#4B5B6E}.cd{margin-top:auto;display:flex;width:100%;border-top:0.3mm solid #DDE2EA}.cd span{flex:1;text-align:center;font:700 3mm Arial;padding:1.5mm 0}.cd span+span{border-left:0.3mm solid #DDE2EA}.cd small{display:block;font:600 2mm Arial;color:#4B5B6E;letter-spacing:.2mm}.cb{width:100%;background:#FCE61A;color:#2E2A00;text-align:center;font:700 2.4mm Arial;padding:1.2mm 0;letter-spacing:.2mm;text-transform:uppercase}';
    const lcss='.lp{break-after:page}.lcab{display:flex;align-items:center;gap:14px;background:#1F273F;color:#fff;padding:10px 16px;border-bottom:4px solid #FCE61A;border-radius:8px 8px 0 0}.lcab img{height:30px}.lcab h1{margin:0;font:700 17px Arial}.lcab span{margin-left:auto;text-align:right;font-size:11px;color:#C9D3E3}.lt{width:100%;border-collapse:collapse;font:11px Arial;margin-top:8px}.lt th{background:#1F273F;color:#fff;text-align:left;padding:6px;font-size:10px;text-transform:uppercase}.lt td{border-bottom:1px solid #DDE2EA;padding:6px}.lt tr{break-inside:avoid}.ln{color:#5B6B80;font:10px Arial;margin-top:8px}';
    const lista='<section class="lp"><div class="lcab"><img src="'+location.origin+'/img/bg-logo-branco.png" alt=""><h1>Relação de funcionários ativos</h1><span>Brasil Gestão · Shopping Vila Velha<br>Emitida em '+hoje+'</span></div><table class="lt"><thead><tr><th>Nº</th><th>Nome completo</th><th>Matrícula</th><th>Admissão</th><th>Função</th><th>Time</th></tr></thead><tbody>'+
      L.map((b,i)=>'<tr><td>'+(i+1)+'</td><td><b>'+e_(b.nome)+'</b></td><td>'+e_(b.matricula)+'</td><td>'+dB(b.data_admissao)+'</td><td>'+e_(b.funcao_publica||'—')+'</td><td>'+e_(eqNome(b.equipe)||'—')+'</td></tr>').join('')+'</tbody></table><p class="ln">Total: '+L.length+' funcionário'+(L.length>1?'s':'')+'. Nas páginas seguintes, os mesmos funcionários em formato de crachá.</p></section>';
    const cr=b=>'<div class="cr"><div class="ct"><img src="'+location.origin+'/img/bg-logo-branco.png" alt=""></div><div class="cf"><img src="'+SIL+'" alt=""></div><div class="cn">'+e_(b.nome)+'</div><div class="cfu">'+e_(b.funcao_publica||'')+'</div><div class="cd"><span><small>MATRÍCULA</small>'+e_(b.matricula)+'</span><span><small>ADMISSÃO</small>'+dB(b.data_admissao)+'</span></div><div class="cb">Shopping Vila Velha</div></div>';
    const w=window.open('','_blank');if(!w){alert('Permita pop-ups para snier.com.br.');return}
    w.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Funcionários e crachás · Brasil Gestão</title><style>'+ccss+lcss+'</style></head><body>'+lista+'<div class="pg">'+L.map(cr).join('')+'</div>onload=()=>setTimeout(()=>print(),500)<\/script></body></html>');w.document.close();
  };
  const ehAdm=b=>String(b.papel||'').toLowerCase()==='administrador'?1:0;
  const so=v=>String(v||'').replace(/\D/g,'');
  const PART=new Set(['da','de','do','das','dos','e','d']);
  const nomeCurto=n=>{const w=String(n||'').trim().split(/\s+/);const idx=w.map((x,i)=>PART.has(x.toLowerCase())?-1:i).filter(i=>i>=0);if(idx.length<=3)return w.join(' ');const k=idx[idx.length-2];w[k]=w[k].charAt(0).toUpperCase()+'.';return w.join(' ')};
  const timeTxt=b=>{const t=eqNome(b.equipe);return /^administra/i.test(t)?'ADM.':t};
  const funTxt=f=>String(f||'').split(/\s*\/\s*/).map(esc).join('<br>');
  const cpfF=v=>{const d=String(v||'').replace(/\D/g,'');return d.length===11?d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9):d};
  const sitSel=b=>'<select class="bsit'+(b.ativo===false?' off':'')+'" data-a="sit" title="Situação"><option value="1"'+(b.ativo!==false?' selected':'')+'>Ativo</option><option value="0"'+(b.ativo===false?' selected':'')+'>Desativado</option></select>';
  const fone=v=>{let d=so(v);if(d.length===13&&d.startsWith('55'))d=d.slice(2);return d.length===11?'('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7):d.length===10?'('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6):(v||'')};
  const tipoTxt=b=>esc(b.tipo)+(ehAdm(b)?(b.tipo?' ':'')+'<span class="etag" style="background:#EEF0F6;color:#1F273F">Administrador</span>':'');
  async function carrega(){
    msg('Carregando…');
    const {data,error}=await sb.from('bg_bombeiros').select(window.SNIER_BCOLS).order('nome');
    if(error){msg('Não foi possível ler a lista: '+error.message,true);return}
    BOMB=(data||[]).sort((x,y)=>(ehAdm(x)-ehAdm(y))||String(x.nome).localeCompare(String(y.nome),'pt'));carregado=true;msg(''); // aqui aparecem todos, administradores no fim; a Escala continua sem eles
    const uni=k=>[...new Set(BOMB.map(b=>b[k]).filter(Boolean))].sort();
    $('dlFun').innerHTML=uni('funcao').map(v=>'<option value="'+esc(v)+'">').join('');
    $('dlTipo').innerHTML=uni('tipo').map(v=>'<option value="'+esc(v)+'">').join('');
    desenha();
  }
  function linhaEdit(b){
    const eqOp='<option value="">—</option>'+EQ.map(e=>'<option'+(eqNome(b.equipe)===e?' selected':'')+'>'+e+'</option>').join('');
    return '<tr data-id="'+esc(b.id||'')+'"><td><input data-k="matricula" value="'+esc(b.matricula)+'" placeholder="sem"></td><td><input data-k="nome" value="'+esc(b.nome)+'" placeholder="Nome completo"></td><td><input data-k="cpf" inputmode="numeric" value="'+esc(cpfF(b.cpf))+'" placeholder="000.000.000-00" style="min-width:130px"></td><td><input data-k="primeiro_nome" value="'+esc(b.primeiro_nome)+'" placeholder="Como aparece"></td><td><select data-k="equipe">'+eqOp+'</select></td><td><input data-k="funcao" list="dlFun" value="'+esc(b.funcao)+'"></td><td><input data-k="celular" inputmode="tel" value="'+esc(fone(b.celular))+'" placeholder="(27) 99999-9999" style="min-width:130px"></td><td><input data-k="email" type="email" value="'+esc(b.email)+'" placeholder="nome@email.com" style="min-width:170px"></td><td>'+(b.ativo===false?'<span class="etag off">Desativado</span>':'<span class="etag">Ativo</span>')+'</td><td style="white-space:nowrap"><button type="button" class="ebt mini" data-a="salvar">Salvar</button> <button type="button" class="ebt sec mini" data-a="cancelar">Cancelar</button></td></tr>';
  }
  function desenha(){
    const ver=$('bInat').checked;
    const lista=BOMB.filter(b=>ver||b.ativo!==false);
    let h='';
    if(EDIT==='novo')h+=linhaEdit({ativo:true});
    lista.forEach(b=>{
      if(EDIT===b.id){h+=linhaEdit(b);return}
      h+='<tr data-id="'+esc(b.id)+'" class="'+(b.ativo===false?'inativo':'')+'"><td>'+(esc(b.matricula)||'<em style="color:#B54708">sem</em>')+'</td><td title="'+esc(b.nome)+'">'+esc(nomeCurto(b.nome))+(ehAdm(b)?'<br><span class="etag" style="background:#EEF0F6;color:#1F273F">Administrador</span>':'')+'</td><td class="bcpf">'+esc(cpfF(b.cpf))+'</td><td>'+esc(b.primeiro_nome)+'</td><td>'+esc(timeTxt(b))+'</td><td>'+funTxt(b.funcao)+'</td><td style="white-space:nowrap">'+(b.celular?esc(fone(b.celular)):'<em style="color:#B54708">sem</em>')+'</td><td>'+(b.email?esc(b.email):'<span style="color:#999">—</span>')+'</td><td>'+sitSel(b)+'</td><td><button type="button" class="bedit" data-a="editar" title="Editar" aria-label="Editar">✎</button></td></tr>';
    });
    $('bTb').innerHTML=h||'<tr><td colspan="10" class="vazio">Nenhum bombeiro.</td></tr>';
    const at=BOMB.filter(b=>b.ativo!==false).length;
    $('bCont').textContent=at+' ativo'+(at===1?'':'s')+(BOMB.length>at?' · '+(BOMB.length-at)+' desativado'+(BOMB.length-at===1?'':'s'):'');
  }
  $('bInat').onchange=desenha;
  $('bTb').onchange=async e=>{
    const sel=e.target.closest('select[data-a=sit]');if(!sel)return;
    const tr=sel.closest('tr'),b=BOMB.find(x=>String(x.id)===tr.dataset.id);if(!b)return;
    const novo=sel.value==='1';
    if(!novo&&!confirm('Desativar '+(b.primeiro_nome||b.nome)+'? Ele deixa de aparecer nas listas da escala (o histórico fica guardado).')){sel.value='1';return}
    sel.disabled=true;
    const {error}=await sb.from('bg_bombeiros').update({ativo:novo}).eq('id',b.id);
    sel.disabled=false;
    if(error){msg('Não salvou: '+error.message,true);sel.value=b.ativo===false?'0':'1';return}
    b.ativo=novo;msg((b.primeiro_nome||b.nome)+(novo?' ativado.':' desativado.'));desenha();
  };
  $('bNovo').onclick=()=>{EDIT='novo';msg('');desenha();const i=document.querySelector('#bTb input[data-k=nome]');if(i)i.focus()};
  $('bTb').onclick=async e=>{
    const bt=e.target.closest('button');if(!bt)return;
    const tr=bt.closest('tr'),id=tr.dataset.id,a=bt.dataset.a;
    const b=BOMB.find(x=>String(x.id)===id);
    if(a==='editar'){EDIT=b.id;msg('');desenha();return}
    if(a==='cancelar'){EDIT=null;msg('');desenha();return}
    if(a==='ativo'){
      const novo=b.ativo===false;
      if(!novo&&!confirm('Desativar '+(b.primeiro_nome||b.nome)+'? Ele deixa de aparecer nas listas da escala (o histórico fica guardado).'))return;
      const {error}=await sb.from('bg_bombeiros').update({ativo:novo}).eq('id',b.id);
      if(error){msg('Não salvou: '+error.message,true);return}
      b.ativo=novo;msg((b.primeiro_nome||b.nome)+(novo?' reativado.':' desativado.'));desenha();return;
    }
    if(a==='salvar'){
      const o={};tr.querySelectorAll('[data-k]').forEach(i=>{const v=i.value.trim();o[i.dataset.k]=v||null});
      if(!o.nome){msg('Preencha o nome completo.',true);return}
      if(!o.primeiro_nome)o.primeiro_nome=o.nome.split(/\s+/)[0];
      if(o.celular){o.celular=so(o.celular);if(o.celular.length===13&&o.celular.startsWith('55'))o.celular=o.celular.slice(2);if(o.celular.length<10||o.celular.length>11){msg('Celular incompleto: use DDD + número, ex.: (27) 99999-9999.',true);return}}
      if(o.cpf){o.cpf=so(o.cpf);if(o.cpf.length!==11){msg('CPF incompleto: são 11 números.',true);return}}
      if(o.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)){msg('E-mail inválido.',true);return}
      if(EDIT==='novo'?o.celular:(b&&so(b.celular)!==so(o.celular)&&(!b.whatsapp||so(b.whatsapp)===so(b.celular))))o.whatsapp=o.celular;
      if(o.matricula&&BOMB.some(x=>x.matricula===o.matricula&&String(x.id)!==id)){msg('Já existe um bombeiro com a matrícula '+o.matricula+'.',true);return}
      bt.disabled=true;
      const r=EDIT==='novo'?await sb.from('bg_bombeiros').insert(Object.assign({ativo:true},o)).select(window.SNIER_BCOLS).single():await sb.from('bg_bombeiros').update(o).eq('id',b.id).select(window.SNIER_BCOLS).single();
      bt.disabled=false;
      if(r.error){msg('Não salvou: '+r.error.message,true);return}
      if(EDIT==='novo')BOMB.push(r.data);else Object.assign(b,r.data);
      BOMB.sort((x,y)=>(ehAdm(x)-ehAdm(y))||String(x.nome).localeCompare(String(y.nome),'pt'));
      msg((r.data.primeiro_nome||r.data.nome)+' salvo.');EDIT=null;desenha();
    }
  };
})();


// Escala: Escalas antigas | Escala atual | Próxima escala. Grade, férias do mês, logbook e relatório (prévia).
(function(){
  const $=id=>document.getElementById(id);
  const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const SEM=['dom','seg','ter','qua','qui','sex','sáb'];
  const nomeMes=m=>{const [a,n]=m.split('-');return MESES[+n-1]+'/'+a};
  const Nome=m=>{const t=nomeMes(m);return t[0].toUpperCase()+t.slice(1)};
  const antes=m=>{let [a,n]=m.split('-').map(Number);n--;if(!n){n=12;a--}return a+'-'+String(n).padStart(2,'0')};
  const depois=m=>{let [a,n]=m.split('-').map(Number);n++;if(n>12){n=1;a++}return a+'-'+String(n).padStart(2,'0')};
  const diasMes=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate();
  const dnum=d=>Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))/864e5;
  const ddata=n=>new Date(n*864e5).toISOString().slice(0,10);
  const dm=d=>d.slice(8,10)+'/'+d.slice(5,7);
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const PAR={ALFA:'CHARLIE',CHARLIE:'ALFA',BRAVO:'DELTA',DELTA:'BRAVO'};
  const ANCORA={dia:{data:'2026-12-01',equipe:'CHARLIE'},noite:{data:'2026-12-01',equipe:'DELTA'}};
  const POSTOS=[['dia',1],['dia',2],['dia',3],['dia',4],['dia',5],['noite',1],['noite',2],['noite',3]];
  const HOR={dia:{1:[7,19],2:[7,19],3:[7,19],4:[10,22],5:[10,22]},noite:{1:[19,31],2:[19,31],3:[19,31]}};
  const eqNome=e=>e?e[0]+e.slice(1).toLowerCase():'';
  const hoje=new Date(),MES_ATUAL=hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0'),MES_PROX=depois(MES_ATUAL);
  let ESC=[],BOMB=[],FER={},CONT={},carregado=false,quem='';
  const UNDO={},REDO={};

  let RB=null; // pacote da escala do bombeiro (mês atual e próximo, só leitura)
  async function carregaBombeiro(){
    const sa=document.querySelector('.esub [data-e="antigas"]');if(sa)sa.remove();
    const {data,error}=await sb.rpc('bg_escala_bombeiro');
    if(error||!data){$('eAtual').innerHTML='<p class="emsg erro">Não foi possível ler a escala agora. Tente de novo.</p>';$('eProx').innerHTML='';return}
    RB=data;ESC=data.escalas||[];BOMB=data.nomes||[];FER={};(data.feriados||[]).forEach(x=>FER[x.data]=x.nome);
    carregado=true;
    [['eAtual',MES_ATUAL,'atual'],['eProx',MES_PROX,'proxima']].forEach(([alvo,mes,tipo])=>{const x=ESC.find(e=>e.mes===mes);
      if(x)grade($(alvo),x,false,tipo);else $(alvo).innerHTML='<p class="vazio">A escala de '+nomeMes(mes)+' ainda não foi publicada.</p>'});
  }
  async function carrega(){
    if(window.SNIER_NIVEL==='bombeiro')return carregaBombeiro();
    try{const {data:{session}}=await sb.auth.getSession();quem=session.user.email}catch(e){}
    const [e,b,f]=await Promise.all([sb.from('bg_escalas').select('*').order('mes',{ascending:false}),sb.from('bg_bombeiros').select(window.SNIER_BCOLS).order('primeiro_nome'),sb.from('bg_feriados').select('*')]);
    if(e.error){$('eAtual').innerHTML='<p class="emsg erro">Não foi possível ler as escalas: '+esc(e.error.message)+'</p>';return}
    ESC=e.data||[];BOMB=(b.data||[]).filter(x=>String(x.papel||'').toLowerCase()!=='administrador'&&String(x.classificacao||'').toLowerCase()!=='teste'); // bombeiro de teste (999999) também fica foraFER={}; // administradores não entram nas listas da Escala(f.data||[]).forEach(x=>FER[x.data]=x.nome);
    CONT={};await Promise.all(ESC.map(async x=>{const r=await sb.from('bg_escala_postos').select('id',{count:'exact',head:true}).eq('escala_id',x.id).not('bombeiro_id','is',null);CONT[x.id]=r.count||0}));
    carregado=true;
    painel('eAtual',MES_ATUAL,'atual');painel('eProx',MES_PROX,'proxima');antigas();
  }
  window.addEventListener('snier-login',()=>{if(!carregado)carrega()});
  window.snierEscalaRecarrega=carrega;

  function antigas(){
    const l=ESC.filter(x=>x.mes<MES_ATUAL);
    $('eAntTb').innerHTML=l.length?l.map(x=>'<tr data-id="'+x.id+'"><td><b>'+Nome(x.mes)+'</b></td><td>'+esc((window.snierNeutro||String)(x.origem))+'</td><td>'+(CONT[x.id]||0)+' de '+diasMes(x.mes)*8+'</td><td>'+esc(String(x.criado_por||'').split('@')[0])+'</td><td><button type="button" class="ebt sec mini" data-a="abrir">Abrir</button></td></tr>').join(''):'<tr><td colspan="5" class="vazio">Ainda não há escalas antigas no site.</td></tr>';
  }
  $('eAntTb').onclick=ev=>{const bt=ev.target.closest('button');if(!bt)return;const x=ESC.find(e=>String(e.id)===bt.closest('tr').dataset.id);
    $('eJanTit').textContent='Escala de '+nomeMes(x.mes);$('eJan').hidden=false;grade($('eJanCorpo'),x,false,'antiga')};
  $('eJanFecha').onclick=()=>{$('eJan').hidden=true;$('eJanCorpo').innerHTML=''};
  $('eJan').onclick=ev=>{if(ev.target.id==='eJan')$('eJanFecha').click()};

  // Atual e próxima: se o mês não existe, já cria em branco (dias, times e postos, sem nomes).
  function painel(alvo,mes,tipo){
    const x=ESC.find(e=>e.mes===mes),box=$(alvo);
    if(x){grade(box,x,true,tipo);return}
    box.innerHTML='<p class="vazio">Preparando a escala de '+nomeMes(mes)+'…</p><p class="emsg"></p>';cria(mes,box);
  }
  function rodizio(ref){return d=>{const o={};['dia','noite'].forEach(t=>{const r=ref[t]||ANCORA[t];o[t]=(dnum(d)-dnum(r.data))%2===0?r.equipe:PAR[r.equipe]});return o}}
  async function cria(mes,box){
    const m=box.querySelector('.emsg');
    try{
      const ant=ESC.find(e=>e.mes===antes(mes));let ref={};
      if(ant){const r=await sb.from('bg_escala_postos').select('data,equipe,turno').eq('escala_id',ant.id).limit(20);(r.data||[]).forEach(p=>{if(!ref[p.turno])ref[p.turno]=p})}
      const eq=rodizio(ref),lin=[];for(let i=1;i<=diasMes(mes);i++){const d=mes+'-'+String(i).padStart(2,'0'),q=eq(d);POSTOS.forEach(([t,po])=>lin.push({data:d,equipe:q[t],turno:t,posto:po,bombeiro_id:null}))}
      const {data:e,error}=await sb.from('bg_escalas').insert({mes,situacao:'publicada',origem:'do zero',criado_por:quem}).select().single();
      if(error)throw error;
      for(let i=0;i<lin.length;i+=200){const r=await sb.from('bg_escala_postos').insert(lin.slice(i,i+200).map(x=>Object.assign({escala_id:e.id},x)));if(r.error)throw r.error}
      await sb.from('bg_logbook').insert({escala_id:e.id,quem,acao:'criou',detalhe:'Escala de '+nomeMes(mes)+' criada em branco',conflito:false});
      await carrega();
    }catch(err){m.textContent='Não criou: '+(err.message||err);m.className='emsg erro'}
  }
  // Aproveitar a anterior: rodízio continua; dia N traz o dia N do mês anterior (mesmas pessoas, coberturas e vazios).
  async function copia(ant,mes){
    const {data,error}=await sb.from('bg_escala_postos').select('data,equipe,turno,posto,bombeiro_id').eq('escala_id',ant.id);
    if(error)throw error;if(!data.length)throw new Error('a escala de '+nomeMes(ant.mes)+' está vazia');
    const ref={},M={};
    data.forEach(p=>{if(!ref[p.turno])ref[p.turno]=p;const n=+p.data.slice(8);((M[n]=M[n]||{})[p.turno]=M[n][p.turno]||{})[p.posto]=p});
    const eqd=rodizio(ref),nAnt=diasMes(ant.mes),lin=[];
    for(let i=1;i<=diasMes(mes);i++){const d=mes+'-'+String(i).padStart(2,'0'),base=Math.min(i,nAnt),q=eqd(d);
      POSTOS.forEach(([t,po])=>{const eq=q[t],mesmo=M[base]&&M[base][t]&&M[base][t][po];let b=null;
        if(mesmo&&mesmo.bombeiro_id){for(const k of [0,-1,1,-2,2,-3,3,-4,4]){const x=M[base+k]&&M[base+k][t]&&M[base+k][t][po];if(x&&x.equipe===eq&&x.bombeiro_id){b=x.bombeiro_id;break}}}
        lin.push({data:d,equipe:eq,turno:t,posto:po,bombeiro_id:b})})}
    return lin;
  }

  const nomeB=id=>{const b=BOMB.find(x=>x.id===id);return b?(b.primeiro_nome||b.nome):''};
  // Texto para leigo: "posto 02 do Time Charlie, dia 12/01 (diurno)".
  const turnoT=p=>p.turno==='noite'?'noturno':'diurno';
  const ondeP=p=>'posto '+String(p.posto).padStart(2,'0')+' do Time '+eqNome(p.equipe)+', dia '+dm(p.data)+' ('+turnoT(p)+')';
  const doisP=(a,b)=>(a.data===b.data&&a.turno===b.turno&&a.equipe===b.equipe)?'postos '+String(a.posto).padStart(2,'0')+' e '+String(b.posto).padStart(2,'0')+' do Time '+eqNome(a.equipe)+', dia '+dm(a.data)+' ('+turnoT(a)+')':ondeP(a)+' e '+ondeP(b);
  const plant=n=>n+(n===1?' plantão':' plantões');
  const fora=(F,id,d)=>F.find(f=>f.bombeiro_id===id&&d>=f.inicio&&d<=f.fim);
  const deFerias=(F,id,d)=>!!fora(F,id,d);
  // Ausências do mês (atestado, falta etc.): entram nos conflitos junto com as férias.
  const TIPO={atestado:'Atestado',falta:'Falta',licenca:'Licença',troca:'Troca de plantão',outro:'Outro'};
  const FA=st=>st.F.concat(st.A||[]);
  const plantoesTxt=sl=>sl.map(p=>dm(p.data).slice(0,2)+(p.turno==='noite'?'n':'')).join(', ');
  // Conflitos: férias; 2 postos ao mesmo tempo; menos de 11 h de descanso; mais de 48 h na semana (seg–dom). 48 h é semana normal do 12x36.
  function horas(p){const h=HOR[p.turno][p.posto],b=dnum(p.data);return {p,ini:b*24+h[0],fim:b*24+h[1]}}
  function conflitosDe(P,id,F){
    const minhas=P.filter(p=>p.bombeiro_id===id),out=[];
    minhas.forEach(p=>{const f=fora(F,id,p.data);if(f)out.push({id,slots:[p],texto:nomeB(id)+(f.tipo?' está ausente ('+(TIPO[f.tipo]||f.tipo).toLowerCase()+')':' está de férias')+', mas aparece na escala no '+ondeP(p)+'.'})});
    const l=minhas.map(horas).sort((a,b)=>a.ini-b.ini);
    for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length&&l[j].ini<l[i].fim+11;j++){const x=l[i],y=l[j],mesmo=y.ini<x.fim;
      out.push({id,slots:[x.p,y.p],texto:mesmo?nomeB(id)+' está escalado(a) em dois lugares no mesmo horário: '+doisP(x.p,y.p)+'.':nomeB(id)+' fica com menos de 11 h de descanso entre o '+ondeP(x.p)+' e o '+ondeP(y.p)+'.'})}
    const sem={};l.forEach(x=>{const d=new Date(x.p.data+'T12:00:00'),seg=dnum(x.p.data)-((d.getDay()+6)%7);(sem[seg]=sem[seg]||[]).push(x.p)});
    for(const k in sem){const n=sem[k].length;if(n*12>48)out.push({id,slots:sem[k],texto:nomeB(id)+' trabalha '+n*12+' h na semana de segunda '+dm(ddata(+k))+' a domingo '+dm(ddata(+k+6))+': são '+plant(n)+', e no 12x36 o normal é até 4.'})}
    return out;
  }
  function conflitos(P,F){
    const cf={},lista=[];[...new Set(P.filter(p=>p.bombeiro_id).map(p=>p.bombeiro_id))].forEach(id=>conflitosDe(P,id,F).forEach(c=>{lista.push(c);c.slots.forEach(p=>cf[p.id]=1)}));
    return {cf,lista};
  }
  // Sugestão: passar um plantão do conflito para quem fica livre (sem férias e sem conflito novo) e tem menos plantões no mês.
  function sugestao(P,c,F){
    const tot={};P.forEach(p=>{if(p.bombeiro_id)tot[p.bombeiro_id]=(tot[p.bombeiro_id]||0)+1});
    const slots=c.slots.length>2?c.slots:c.slots.slice().reverse();let best=null;
    BOMB.filter(b=>b.ativo!==false&&b.id!==c.id).forEach(b=>slots.forEach(sl=>{
      if(deFerias(F,b.id,sl.data))return;
      const velho=sl.bombeiro_id;sl.bombeiro_id=b.id;const ok=!conflitosDe(P,b.id,F).length;sl.bombeiro_id=velho;
      if(ok&&(!best||(tot[b.id]||0)<best.n))best={slot:sl,cand:b.id,n:tot[b.id]||0}}));
    return best;
  }

  // Grade: desenha uma vez; cada troca salva sozinha e só atualiza o que mudou.
  async function grade(box,x,editavel,tipo){
    box.innerHTML='<p class="vazio">Carregando a escala…</p>';
    const RO=window.SNIER_NIVEL==='bombeiro'&&RB&&!x._postos,doMes=l=>(l||[]).filter(z=>z.escala_id===x.id);
    const [pr,lr,fr,ar]=RO?[{data:doMes(RB.postos)},{data:[]},{data:doMes(RB.ferias)},{data:doMes(RB.ausencias)}]:x._postos?[{data:x._postos.map((p,i)=>Object.assign({},p,{id:'v'+i}))},{data:[]},{data:[]},{data:[]}]:await Promise.all([sb.from('bg_escala_postos').select('*').eq('escala_id',x.id),sb.from('bg_logbook').select('*').eq('escala_id',x.id).order('quando',{ascending:false}).limit(300),sb.from('bg_ferias').select('*').eq('escala_id',x.id),sb.from('bg_ausencias').select('*').eq('escala_id',x.id).order('inicio')]);
    if(pr.error){box.innerHTML='<p class="emsg erro">'+esc(pr.error.message)+'</p>';return}
    const P=pr.data,L=lr.data||[],F=fr.error?[]:(fr.data||[]),K={},ID={};P.forEach(p=>{K[p.data+'|'+p.turno+'|'+p.posto]=p;ID[p.id]=p});
    const trava=editavel&&tipo==='proxima'&&!x.ferias_ok;
    const A=ar.error?[]:(ar.data||[]);box._st={x,P,L,F,A,ID,editavel,tipo,trava,semTabela:!!fr.error,semAus:!!ar.error};
    const ativos=BOMB.filter(b=>b.ativo!==false).sort((a,b)=>String(a.primeiro_nome).localeCompare(String(b.primeiro_nome),'pt'));
    const opc=sel=>{let o='<option value="">—</option>';const l=ativos.slice();const s=BOMB.find(b=>b.id===sel);if(s&&!l.includes(s))l.push(s);l.forEach(b=>o+='<option value="'+b.id+'"'+(b.id===sel?' selected':'')+'>'+esc(b.primeiro_nome||b.nome)+'</option>');return o};
    const cel=p=>{if(!p)return '<td class="vz">—</td>';return '<td data-pid="'+p.id+'" title="'+esc(p.obs||'')+'">'+(editavel?'<select data-id="'+p.id+'"'+(trava?' disabled':'')+'>'+opc(p.bombeiro_id)+'</select>':'')+'</td>'};
    const ant=ESC.find(e=>e.mes===antes(x.mes));
    let h='<div class="ehead"><div><h3>Escala '+Nome(x.mes)+'</h3><div class="e-atu" style="font-size:13px;color:#555;margin:2px 0 6px">'+atuTxt(x)+'</div><span class="e-info"></span></div><div class="eacoes">';
    if(editavel)h+='<button type="button" class="eic" data-u="undo" title="Desfazer a última troca">↶ Desfazer</button><button type="button" class="eic" data-u="redo" title="Refazer">↷ Refazer</button><span class="e-salvo"></span>';
    if(editavel&&tipo==='proxima')h+='<button type="button" class="ebt mini" data-b="copia"'+(ant&&!trava?'':' disabled')+'>Aproveitar a escala anterior'+(ant?' ('+nomeMes(ant.mes)+')':'')+'</button><button type="button" class="ebt sec mini" data-b="zero"'+(trava?' disabled':'')+'>Começar do zero</button>';
    h+='<span class="exp"><button type="button" class="ebt mini" data-x="abre">⤓ Exportar PDF ▾</button><div class="exp-m" hidden><button type="button" data-x="e">Só a escala<small>Para mandar aos bombeiros</small></button>'+(RO?'':'<button type="button" data-x="er">Escala e relatório</button><button type="button" data-x="elr">Escala, logbook e relatório<small>Completo</small></button>')+'</div></span>';
    h+='</div></div>';
    if(editavel)h+='<div class="efer"></div>';
    else if(RO&&F.length)h+='<div class="aus-res"><b>Férias:</b> '+F.map(f=>esc(nomeB(f.bombeiro_id))+' ('+dm(f.inicio)+' a '+dm(f.fim)+(f.substituto_id?', cobre '+esc(nomeB(f.substituto_id)):'')+')').join(' · ')+'</div>';
    h+='<div class="eaus"></div>';
    h+='<div class="xl-wrap"><div class="xl-sc'+(trava?' travada':'')+'"><table class="xl"><thead><tr><th rowspan="2" class="cdia">Dia</th><th colspan="6" class="hd">☀ Diurno</th><th colspan="4" class="hn">☾ Noturno</th></tr><tr class="sub"><th>Time</th><th>Posto 01<small>07h–19h</small></th><th>Posto 02<small>07h–19h</small></th><th>Posto 03<small>07h–19h</small></th><th>Posto 04<small>10h–22h</small></th><th>Posto 05<small>10h–22h</small></th><th class="sep">Time</th><th>Posto 01<small>19h–07h</small></th><th>Posto 02<small>19h–07h</small></th><th>Posto 03<small>19h–07h</small></th></tr></thead><tbody>';
    for(let i=1;i<=diasMes(x.mes);i++){const d=x.mes+'-'+String(i).padStart(2,'0'),w=new Date(d+'T12:00:00').getDay(),pd=K[d+'|dia|1']||K[d+'|dia|2'],pn=K[d+'|noite|1']||K[d+'|noite|2'];
      h+='<tr class="'+(FER[d]?'fer':(w===0||w===6?'fds':''))+'"'+(FER[d]?' title="Feriado: '+esc(FER[d])+'"':'')+'><td class="cdia"><b>'+d.slice(8)+'</b><small>'+SEM[w]+(FER[d]?' · feriado':'')+'</small></td><td><span class="tm t-'+(pd?pd.equipe.toLowerCase():'')+'">'+eqNome(pd&&pd.equipe)+'</span></td>';
      [1,2,3,4,5].forEach(po=>h+=cel(K[d+'|dia|'+po]));h+='<td class="sep"><span class="tm t-'+(pn?pn.equipe.toLowerCase():'')+'">'+eqNome(pn&&pn.equipe)+'</span></td>';[1,2,3].forEach(po=>h+=cel(K[d+'|noite|'+po]));h+='</tr>'}
    h+='</tbody></table>'+(trava?'<div class="trava-msg">🔒 Marque as férias do mês (ou "Sem férias neste mês") para liberar a escala.</div>':'')+'</div>';
    h+='<p class="nota"><span class="lg lg-fds"></span>fim de semana <span class="lg lg-fer"></span>feriado <span class="lg lg-vz"></span>vazio <span class="lg lg-cf"></span>conflito'+(editavel?' · Clique num nome para trocar; o site pergunta antes de salvar.':'')+'</p></div>';
    if(!x._postos&&!RO)h+='<section class="ecard e-vers" hidden><div class="ecard-h"><h4>Versões anteriores</h4><span class="eprev">a mais nova em cima</span></div><div class="e-vl"></div></section>';
    if(!RO)h+='<section class="ecard"><div class="ecard-h"><h4>Logbook</h4><span class="e-logc"></span></div><div class="e-log"></div></section>';
    if(!RO)h+='<section class="ecard"><div class="ecard-h"><h4>Relatório por bombeiro</h4><span class="eprev">prévia · a validar com o RH</span></div><div class="e-rel"></div></section></div>';
    box.innerHTML=h;
    if(!x._postos&&!RO)versoes(box,x);
    const em=box.querySelector('.exp-m');box.querySelectorAll('[data-x]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();if(b.dataset.x==='abre'){em.hidden=!em.hidden;return}em.hidden=true;exporta(box,b.dataset.x)});
    document.addEventListener('click',ev=>{if(!ev.target.closest('.exp'))em.hidden=true});
    if(editavel){
      box.querySelectorAll('select[data-id]').forEach(s=>s.onchange=()=>troca(s,box));
      box.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>volta(b.dataset.u,box));
      box.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>emMassa(b.dataset.b,box));
      ferias(box);
    }
    ausencias(box);
    refresca(box);
  }
  const hora=q=>new Date(q).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).replace(',','');
  const ICO={criou:'＋',importou:'⇩',trocou:'⇄',desfez:'↶',refez:'↷',aproveitou:'⧉',zerou:'○','sugestão':'✓',ferias:'☂',ausencia:'✚'};
  function refresca(box){
    const st=box._st,{x,P,L,F,ID,editavel}=st;
    if(!box.querySelector('.e-log')){box.querySelectorAll('td[data-pid]').forEach(td=>{const p=ID[td.dataset.pid];td.className=p.bombeiro_id?'':'vz';td.textContent=p.bombeiro_id?nomeB(p.bombeiro_id):'—'});
      const n=P.filter(p=>p.bombeiro_id).length;box.querySelector('.e-info').innerHTML='<span class="chip">'+n+' de '+diasMes(x.mes)*8+' plantões</span>';return} // nível Bombeiro: só a grade
    const FX=FA(st),{cf,lista}=conflitos(P,FX);st.sug=[];
    const n=P.filter(p=>p.bombeiro_id).length,tot=diasMes(x.mes)*8;
    box.querySelector('.e-info').innerHTML='<span class="chip">'+n+' de '+tot+' plantões</span>'+(tot-n?(()=>{const v=tot-n,d=new Set(P.filter(p=>!p.bombeiro_id).map(p=>p.data)).size;return '<span class="chip chip-am">'+v+(v>1?' postos vazios':' posto vazio')+(d?' em '+d+(d>1?' dias':' dia'):'')+'</span>'})():'')+(lista.length?'<span class="chip chip-ve">'+lista.length+' conflito'+(lista.length>1?'s':'')+'</span>':'<span class="chip chip-ok">sem conflitos</span>');
    box.querySelectorAll('td[data-pid]').forEach(td=>{const p=ID[td.dataset.pid];td.className=cf[p.id]?'cf':(p.bombeiro_id?'':'vz');if(!editavel)td.textContent=p.bombeiro_id?nomeB(p.bombeiro_id):'—'});
    const u=box.querySelector('[data-u=undo]'),r=box.querySelector('[data-u=redo]');if(u){u.disabled=st.trava||!(UNDO[x.id]||[]).length;r.disabled=st.trava||!(REDO[x.id]||[]).length}
    let lg=lista.map((c,i)=>{const g=sugestao(P,c,FX);st.sug[i]=g;return '<div class="li li-cf"><span class="ico">!</span><div><p>'+esc(c.texto)+'</p><p class="sug"><b>Sugestão:</b> '+(g?'colocar <b>'+esc(nomeB(g.cand))+'</b> no '+esc(ondeP(g.slot))+', no lugar de '+esc(nomeB(c.id))+'. '+esc(nomeB(g.cand))+' está livre nesse horário e tem '+plant(g.n)+' no mês.'+(editavel&&!st.trava?' <button type="button" class="ebt mini" data-sug="'+i+'">Aplicar</button>':''):'nenhum bombeiro está livre nesse horário sem criar outro problema. Deixe o posto vazio ou chame um extra.')+'</p></div></div>'}).join('');
    lg+=L.map(l=>'<div class="li'+(l.conflito?' li-cf':'')+'"><span class="ico">'+(ICO[l.acao]||'•')+'</span><div><p>'+esc(neutro(l.detalhe))+'</p><small>'+hora(l.quando)+' · '+esc(String(l.quem||'').split('@')[0])+'</small></div></div>').join('');
    box.querySelector('.e-log').innerHTML=lg||'<p class="vazio">Nenhum registro.</p>';
    box.querySelector('.e-logc').textContent=L.length+' registro'+(L.length===1?'':'s')+(lista.length?' · '+lista.length+' alerta'+(lista.length>1?'s':''):'');
    box.querySelector('.e-rel').innerHTML=relatorio(x,P,F,st.A);
    box.querySelectorAll('[data-sug]').forEach(b=>b.onclick=()=>aplica(box,st.sug[+b.dataset.sug]));
  }
  // Adicional noturno (CLT art. 73): horas entre 22h e 5h, com hora reduzida de 52min30s (7 h de relógio = 8 h noturnas).
  // Sem prorrogação após 5h (art. 59-A, parágrafo único, no 12x36). Conferir com a CCT 2026/2028.
  function minNot(p){const h=HOR[p.turno][p.posto];let m=0;for(const n of [-2,22,46]){m+=Math.max(0,Math.min(h[1],n+7)-Math.max(h[0],n))*60}return m*60/52.5}
  const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+String(r).padStart(2,'0')+' min':'')};
  function relatorio(x,P,F,A){
    A=A||[];const r={};A.forEach(a=>{r[a.bombeiro_id]=r[a.bombeiro_id]||{pl:0,no:0,sa:0,do:0,fe:0,an:0}});P.forEach(p=>{if(!p.bombeiro_id)return;const o=r[p.bombeiro_id]=r[p.bombeiro_id]||{pl:0,no:0,sa:0,do:0,fe:0,an:0};const w=new Date(p.data+'T12:00:00').getDay();o.pl++;o.an+=minNot(p);if(p.turno==='noite')o.no++;if(w===6)o.sa++;if(w===0)o.do++;if(FER[p.data])o.fe++});
    const ch=(v,c)=>v?'<span class="dchip '+c+'">'+v+'</span>':'—';
    const l=Object.keys(r).sort((a,b)=>nomeB(+a).localeCompare(nomeB(+b),'pt'));if(!l.length)return '<p class="vazio">Sem plantões preenchidos.</p>';
    const mx=Math.max(...l.map(id=>r[id].pl));
    return '<div class="rel-sc"><table class="rel"><thead><tr><th>Bombeiro</th><th>Plantões</th><th>Horas</th><th>Noites</th><th>Adicional noturno<br><small>22h–5h</small></th><th>Sábados</th><th>Domingos</th><th>Feriados</th><th>Férias</th><th>Ausências</th><th>Cobriu</th></tr></thead><tbody>'+l.map(id=>{const o=r[id],fe=F.filter(f=>f.bombeiro_id===+id).map(f=>dm(f.inicio)+'–'+dm(f.fim)).join(', '),co=F.filter(f=>f.substituto_id===+id).map(f=>'férias de '+nomeB(f.bombeiro_id)+' ('+dm(f.inicio)+'–'+dm(f.fim)+')').concat(A.filter(a=>a.substituto_id===+id).map(a=>(TIPO[a.tipo]||a.tipo).toLowerCase()+' de '+nomeB(a.bombeiro_id)+' ('+dm(a.inicio)+(a.fim!==a.inicio?'–'+dm(a.fim):'')+')')).join(', '),au=A.filter(a=>a.bombeiro_id===+id).map(a=>'<span class="tp tp-'+esc(a.tipo)+'">'+esc(TIPO[a.tipo]||a.tipo)+'</span> '+dm(a.inicio)+(a.fim!==a.inicio?'–'+dm(a.fim):'')).join('<br>');return '<tr><td><b>'+esc(nomeB(+id))+'</b></td><td><div class="bar"><span style="width:'+Math.round(o.pl/mx*100)+'%"></span></div><b>'+o.pl+'</b></td><td>'+o.pl*12+' h</td><td>'+ch(o.no,'d-no')+'</td><td>'+(o.an?hm(o.an):'—')+'</td><td>'+ch(o.sa,'d-sab')+'</td><td>'+ch(o.do,'d-dom')+'</td><td>'+ch(o.fe,'d-fer')+'</td><td>'+(fe||'—')+'</td><td>'+(au||'—')+'</td><td>'+esc(co||'—')+'</td></tr>'}).join('')+'</tbody></table></div><p class="nota">Prévia do planejado, não é folha. Adicional noturno: horas entre 22h e 5h, com hora reduzida (cada noite de 19h às 7h = 8 h noturnas). Horas extras não entram na prévia: dependem do ponto real.</p>';
  }
  function salvo(box,t,erro){const e=box.querySelector('.e-salvo');if(!e)return;e.textContent=t;e.style.color=erro?'#C62828':'#1E8E4E';clearTimeout(e._t);if(t&&!erro&&t!=='Salvando…')e._t=setTimeout(()=>e.textContent='',2500)}
  function registra(box,acao,detalhe,conflito){
    const st=box._st,l={escala_id:st.x.id,quem,acao,detalhe,conflito:!!conflito};
    st.L.unshift(Object.assign({quando:new Date().toISOString()},l));refresca(box);
    sb.from('bg_logbook').insert(l).then(()=>{});
  }
  // "Escala atualizada em dd/mm/aaaa" (só a data). Muda quando a escala chega pelo WhatsApp ou é salva aqui.
  function atuTxt(x){if(!x.atualizado_em)return '';const d=new Date(x.atualizado_em);return 'Escala atualizada em '+d.toLocaleDateString('pt-BR')+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
  // De onde a escala veio (WhatsApp, arquivo) não aparece em nada visível do site: tela, histórico ou PDF.
  const neutro=t=>String(t||'').replace(/\s*\(arquivo:[^)]*\)/gi,'').replace(/\s*pelo WhatsApp/gi,' (importada)').replace(/\s*WhatsApp\s*\(agente\)/gi,'importada').replace(/WhatsApp/gi,'importação');window.snierNeutro=neutro;
  function marcaAtu(box){const x=box._st.x;x.atualizado_em=new Date().toISOString();const e=box.querySelector('.e-atu');if(e)e.textContent=atuTxt(x);
    sb.from('bg_escalas').update({atualizado_em:x.atualizado_em,atualizado_por:quem,atualizado_via:'site'}).eq('id',x.id).then(()=>{})}
  // Versões anteriores do mês: uma por linha; "Abrir" mostra a escala inteira daquela versão (só leitura).
  async function versoes(box,x){
    const s=box.querySelector('.e-vers');if(!s)return;
    const {data,error}=await sb.from('bg_escala_versoes').select('id,valida_desde,valida_ate,n_preenchidos').eq('mes',x.mes).order('valida_ate',{ascending:false});
    if(error||!data||!data.length)return;
    const dt=q=>q?new Date(q).toLocaleDateString('pt-BR'):'—';
    s.querySelector('.e-vl').innerHTML=data.map(v=>'<div class="vlin" data-v="'+v.id+'" style="display:flex;align-items:center;gap:14px;padding:9px 6px;border-bottom:1px solid #eee;cursor:pointer"><b style="min-width:92px">'+dt(v.valida_desde)+'</b><span style="flex:1;font-size:13px;color:#555">válida até '+dt(v.valida_ate)+' · '+plant(v.n_preenchidos||0)+'</span><button type="button" class="ebt sec mini">Abrir</button></div>').join('');
    s.hidden=false;
    s.onclick=async ev=>{const l=ev.target.closest('.vlin');if(!l)return;const v=data.find(z=>String(z.id)===l.dataset.v);if(!v)return;
      $('eJanTit').textContent='Escala de '+nomeMes(x.mes)+' · versão de '+dt(v.valida_desde);$('eJan').hidden=false;$('eJanCorpo').innerHTML='<p class="vazio">Carregando…</p>';
      const r=await sb.from('bg_escala_versoes').select('postos').eq('id',v.id).single();
      if(r.error){$('eJanCorpo').innerHTML='<p class="emsg erro">'+esc(r.error.message)+'</p>';return}
      grade($('eJanCorpo'),{id:x.id,mes:x.mes,atualizado_em:v.valida_desde,ferias_ok:true,_postos:r.data.postos||[]},false,'versao')};
  }
  // Antes da 1ª mudança do dia feita aqui, o banco guarda uma cópia da escala (vira uma versão anterior).
  const GV={};
  async function gv(box){const x=box&&box._st&&box._st.x;if(!x||x._postos)return;const d=new Date().toLocaleDateString('pt-BR');if(GV[x.id]===d)return;GV[x.id]=d;try{await sb.rpc('bg_escala_guarda_versao',{p_escala_id:x.id})}catch(e){}}
  async function grava(box,p,valor){
    salvo(box,'Salvando…');const r=await (await gv(box),sb).from('bg_escala_postos').update({bombeiro_id:valor}).eq('id',p.id);
    if(r.error){salvo(box,'Não salvou: '+r.error.message,true);return false}
    p.bombeiro_id=valor;salvo(box,'Salvo ✓');marcaAtu(box);return true;
  }
  async function aplica(box,g){
    if(!g)return;const st=box._st,p=g.slot,velho=p.bombeiro_id;
    if(!confirm('Salvar esta mudança?\n\n'+nomeB(velho)+' → '+nomeB(g.cand)+' no '+ondeP(p)))return;
    if(!await grava(box,p,g.cand))return;
    (UNDO[st.x.id]=UNDO[st.x.id]||[]).push({id:p.id,de:velho,para:g.cand});REDO[st.x.id]=[];
    const s=box.querySelector('select[data-id="'+p.id+'"]');if(s)s.value=g.cand;
    registra(box,'sugestão','Sugestão aplicada: '+nomeB(velho)+' → '+nomeB(g.cand)+' no '+ondeP(p));
  }
  async function troca(s,box){
    const st=box._st,p=st.ID[s.dataset.id],novo=s.value?+s.value:null,velho=p.bombeiro_id;
    if(!confirm('Salvar esta mudança?\n\n'+(novo&&velho?nomeB(velho)+' → '+nomeB(novo):novo?'Entra '+nomeB(novo):'Sai '+nomeB(velho))+' no '+ondeP(p))){s.value=velho||'';return}
    if(!await grava(box,p,novo)){s.value=velho||'';return}
    (UNDO[st.x.id]=UNDO[st.x.id]||[]).push({id:p.id,de:velho,para:novo});REDO[st.x.id]=[];
    const det=novo&&velho?'Trocado '+nomeB(velho)+' por '+nomeB(novo)+' no '+ondeP(p):novo?'Inserido '+nomeB(novo)+' no '+ondeP(p):'Retirado '+nomeB(velho)+' do '+ondeP(p);
    registra(box,'trocou',det,novo&&conflitos(st.P,FA(st)).cf[p.id]);
  }
  async function volta(dir,box){
    const st=box._st,x=st.x,de=dir==='undo'?UNDO[x.id]:REDO[x.id],para=dir==='undo'?(REDO[x.id]=REDO[x.id]||[]):(UNDO[x.id]=UNDO[x.id]||[]);
    if(!de||!de.length)return;const it=de.pop(),p=st.ID[it.id];if(!p)return;
    const alvo=dir==='undo'?it.de:it.para,atual=dir==='undo'?it.para:it.de;
    if(!await grava(box,p,alvo)){de.push(it);return}
    para.push(it);const s=box.querySelector('select[data-id="'+p.id+'"]');if(s)s.value=alvo||'';
    registra(box,dir==='undo'?'desfez':'refez',(dir==='undo'?'Desfeito: ':'Refeito: ')+(alvo?(atual?nomeB(atual)+' → ':'')+nomeB(alvo):'retirado '+nomeB(atual))+' no '+ondeP(p));
  }
  // Tira da escala quem está de férias (deixa o posto vazio) e registra no logbook.
  async function tiraFerias(box){
    const st=box._st,ids=st.P.filter(p=>p.bombeiro_id&&deFerias(st.F,p.bombeiro_id,p.data));
    if(!ids.length)return 0;
    const r=await (await gv(box),sb).from('bg_escala_postos').update({bombeiro_id:null}).in('id',ids.map(p=>p.id));if(r.error)throw r.error;
    const por={};ids.forEach(p=>{(por[p.bombeiro_id]=por[p.bombeiro_id]||[]).push(dm(p.data));p.bombeiro_id=null;const s=box.querySelector('select[data-id="'+p.id+'"]');if(s)s.value=''});
    for(const id in por)await sb.from('bg_logbook').insert({escala_id:st.x.id,quem,acao:'ferias',detalhe:'Retirado '+nomeB(+id)+' por férias ('+por[id].length+' plantão'+(por[id].length>1?'ões':'')+': '+por[id].join(', ')+')',conflito:false});
    return ids.length;
  }
  async function emMassa(o,box){
    const st=box._st,x=st.x,tem=st.P.some(p=>p.bombeiro_id),ant=ESC.find(e=>e.mes===antes(x.mes));
    if(tem&&!confirm(o==='copia'?'Preencher com a escala de '+nomeMes(ant.mes)+'? Os nomes que já estão na grade serão substituídos.':'Começar do zero? Todos os nomes da escala de '+nomeMes(x.mes)+' serão apagados.'))return;
    box.querySelectorAll('[data-b]').forEach(b=>b.disabled=true);salvo(box,'Salvando…');
    try{
      if(o==='copia'){const lin=await copia(ant,x.mes),M={};lin.forEach(l=>{if(l.bombeiro_id&&deFerias(FA(st),l.bombeiro_id,l.data))l.bombeiro_id=null;M[l.data+'|'+l.turno+'|'+l.posto]=l});
        const up=st.P.map(p=>{const l=M[p.data+'|'+p.turno+'|'+p.posto];return {id:p.id,escala_id:x.id,data:p.data,equipe:l?l.equipe:p.equipe,turno:p.turno,posto:p.posto,bombeiro_id:l?l.bombeiro_id:null,obs:p.obs}});
        const r=await (await gv(box),sb).from('bg_escala_postos').upsert(up);if(r.error)throw r.error;
        await sb.from('bg_escalas').update({origem:'baseada em '+ant.mes}).eq('id',x.id);x.origem='baseada em '+ant.mes;}
      else{const r=await (await gv(box),sb).from('bg_escala_postos').update({bombeiro_id:null}).eq('escala_id',x.id);if(r.error)throw r.error;
        await sb.from('bg_escalas').update({origem:'do zero'}).eq('id',x.id);x.origem='do zero';}
      UNDO[x.id]=[];REDO[x.id]=[];
      x.atualizado_em=new Date().toISOString();await sb.from('bg_escalas').update({atualizado_em:x.atualizado_em,atualizado_por:quem,atualizado_via:'site'}).eq('id',x.id);
      await sb.from('bg_logbook').insert({escala_id:x.id,quem,acao:o==='copia'?'aproveitou':'zerou',detalhe:o==='copia'?'Escala preenchida com base em '+nomeMes(ant.mes)+(st.F.length?' (sem quem está de férias)':''):'Escala zerada (começar do zero)',conflito:false});
      grade(box,x,true,st.tipo);
    }catch(err){salvo(box,'Não salvou: '+(err.message||err),true);box.querySelectorAll('[data-b]').forEach(b=>b.disabled=false)}
  }
  // Quem estaria em cada posto sem as férias (cópia do mês anterior): diz quais plantões a pessoa de férias deixa.
  async function esperado(x){if(x._esp)return x._esp;const ant=ESC.find(e=>e.mes===antes(x.mes)),M={};if(ant){try{(await copia(ant,x.mes)).forEach(l=>M[l.data+'|'+l.turno+'|'+l.posto]=l.bombeiro_id)}catch(e){}}return x._esp=M}
  // Plantões de quem sai de férias entre a e b: os que ainda estão com ele, os vazios que eram dele e os que já estão com o substituto antigo.
  function deixados(st,M,bid,a,b,sub){return st.P.filter(p=>{if(p.data<a||p.data>b)return false;const e=M[p.data+'|'+p.turno+'|'+p.posto];return p.bombeiro_id===bid||(e===bid&&(!p.bombeiro_id||(sub&&p.bombeiro_id===sub)))})}
  // Sugeridos: quem pode pegar todos esses plantões sem criar conflito (menos plantões no mês primeiro).
  function sugeridos(st,slots,bid,Fx){
    const tot={};st.P.forEach(p=>{if(p.bombeiro_id)tot[p.bombeiro_id]=(tot[p.bombeiro_id]||0)+1});const ok=[];
    BOMB.filter(b=>b.ativo!==false&&b.id!==bid).forEach(b=>{
      if(slots.some(s=>deFerias(Fx,b.id,s.data)))return;
      const ant=conflitosDe(st.P,b.id,Fx).length,old=slots.map(s=>s.bombeiro_id);slots.forEach(s=>s.bombeiro_id=b.id);
      const dep=conflitosDe(st.P,b.id,Fx).length;slots.forEach((s,i)=>s.bombeiro_id=old[i]);
      if(dep<=ant)ok.push({b,n:(tot[b.id]||0)-slots.filter((s,i)=>old[i]===b.id).length})});
    return ok.sort((p,q)=>p.n-q.n);
  }
  // Férias do mês: "Sem férias neste mês" em primeiro; cada bombeiro com quadradinho, De/Até e quem cobre.
  function ferias(box){
    const st=box._st,x=st.x,el=box.querySelector('.efer'),ini=x.mes+'-01',fim=x.mes+'-'+String(diasMes(x.mes)).padStart(2,'0');
    if(st.semTabela){el.innerHTML='<div class="fer-res fer-pend">⚠ A tabela de férias ainda não existe no banco. Rode o comando no Supabase.</div>';return}
    const res=()=>st.F.length?'<b>Férias:</b> '+st.F.map(f=>esc(nomeB(f.bombeiro_id))+' ('+dm(f.inicio)+' a '+dm(f.fim)+(f.substituto_id?', cobre '+esc(nomeB(f.substituto_id)):'')+')').join(' · '):(x.ferias_ok?'<b>Sem férias neste mês</b>':'<b>Férias do mês:</b> ainda não informado');
    const ativos=BOMB.filter(b=>b.ativo!==false).sort((a,b)=>String(a.primeiro_nome).localeCompare(String(b.primeiro_nome),'pt'));
    const semOk=x.ferias_ok&&!st.F.length;
    el.innerHTML='<div class="fer-res '+(x.ferias_ok?'fer-ok':'fer-pend')+'"><span>'+(x.ferias_ok?'✓ ':'🔒 ')+res()+'</span><button type="button" class="ebt mini sec" data-f="abre">Férias ▾</button>'+(x.ferias_ok?'':'<button type="button" class="ebt mini" data-f="sem">Sem férias neste mês</button>')+'</div>'+
      '<div class="fer-pop" hidden><div class="fp-h"><div><b>Férias de '+esc(nomeMes(x.mes))+'</b><br><small>Marque quem sai de férias, as datas e quem cobre.</small></div></div>'+
      '<table><thead><tr><th></th><th>Bombeiro</th><th>Time</th><th>De</th><th>Até</th><th>Quem cobre</th></tr></thead><tbody>'+
      '<tr class="fp-sem'+(semOk?' on':'')+'"><td><input type="checkbox" class="sem"'+(semOk?' checked':'')+' aria-label="Sem férias neste mês"></td><td colspan="5">Sem férias neste mês</td></tr>'+
      ativos.map(b=>{const f=st.F.find(q=>q.bombeiro_id===b.id);return '<tr data-bid="'+b.id+'"'+(f?' class="on" data-sub="'+(f.substituto_id||'')+'"':'')+'><td><input type="checkbox" class="pb"'+(f?' checked':'')+' aria-label="'+esc(b.primeiro_nome)+' de férias"></td><td class="nm">'+esc(b.primeiro_nome||b.nome)+'</td><td class="tm2">'+esc(eqNome(String(b.equipe||'').toUpperCase())||'')+'</td><td><input type="date" class="fi" min="'+ini+'" max="'+fim+'" value="'+(f?f.inicio:ini)+'"'+(f?'':' hidden')+'></td><td><input type="date" class="ff" min="'+ini+'" max="'+fim+'" value="'+(f?f.fim:fim)+'"'+(f?'':' hidden')+'></td><td class="cb"><select class="fs"'+(f?'':' hidden')+'><option value="">Carregando…</option></select><small></small></td></tr>'}).join('')+
      '</tbody></table><div class="fer-bt"><button type="button" class="ebt mini" data-f="salva">Salvar</button><button type="button" class="ebt mini sec" data-f="fecha">Cancelar</button><span class="fer-msg"></span></div></div>';
    const pop=el.querySelector('.fer-pop'),semC=pop.querySelector('.sem');let M=null;
    const linhas=()=>[...pop.querySelectorAll('tr[data-bid]')];
    const Fx=()=>linhas().filter(tr=>tr.querySelector('.pb').checked).map(tr=>({bombeiro_id:+tr.dataset.bid,inicio:tr.querySelector('.fi').value,fim:tr.querySelector('.ff').value}));
    function opcoes(tr){
      const sel=tr.querySelector('.fs'),sm=tr.querySelector('.cb small');if(!tr.querySelector('.pb').checked){sel.hidden=true;sm.textContent='';return}
      sel.hidden=false;if(!M){sel.innerHTML='<option value="">Carregando…</option>';return}
      const bid=+tr.dataset.bid,a=tr.querySelector('.fi').value,b=tr.querySelector('.ff').value,cur=sel.value||tr.dataset.sub||'';
      const ant=st.F.find(f=>f.bombeiro_id===bid),slots=a&&b?deixados(st,M,bid,a,b,ant&&ant.substituto_id):[];
      const sug=slots.length?sugeridos(st,slots,bid,Fx().concat(st.A||[])):[],ids=new Set(sug.map(o=>o.b.id));
      let h='<option value="">Ninguém (deixar vazio)</option>';
      if(sug.length)h+='<optgroup label="Sugeridos: livres, sem conflito">'+sug.map(o=>'<option value="'+o.b.id+'">'+esc(o.b.primeiro_nome||o.b.nome)+' · '+plant(o.n)+' no mês</option>').join('')+'</optgroup>';
      h+='<optgroup label="Todos os bombeiros">'+ativos.filter(o=>o.id!==bid&&!ids.has(o.id)).map(o=>'<option value="'+o.id+'">'+esc(o.primeiro_nome||o.nome)+'</option>').join('')+'</optgroup>';
      sel.innerHTML=h;sel.value=cur;if(sel.value!==String(cur))sel.value='';
      sm.textContent=slots.length?'Cobre '+plant(slots.length)+': '+slots.map(p=>dm(p.data).slice(0,2)+(p.turno==='noite'?'n':'')).join(', '):'Nenhum plantão dele nessas datas';
    }
    const todas=()=>linhas().forEach(opcoes);
    esperado(x).then(m=>{M=m;todas()});
    semC.onchange=()=>{semC.closest('tr').classList.toggle('on',semC.checked);if(semC.checked)linhas().forEach(tr=>{const c=tr.querySelector('.pb');if(c.checked){c.checked=false;c.onchange()}})};
    linhas().forEach(tr=>{const c=tr.querySelector('.pb');c.onchange=()=>{tr.classList.toggle('on',c.checked);tr.querySelectorAll('input[type=date]').forEach(i=>i.hidden=!c.checked);if(c.checked&&semC.checked){semC.checked=false;semC.closest('tr').classList.remove('on')}todas()};
      tr.querySelectorAll('input[type=date]').forEach(i=>i.onchange=todas);tr.querySelector('.fs').onchange=e=>{tr.dataset.sub=e.target.value;todas()}});
    el.querySelector('[data-f=abre]').onclick=()=>pop.hidden=!pop.hidden;
    el.querySelector('[data-f=fecha]').onclick=()=>{pop.hidden=true};
    const semSalva=async()=>{let r=await sb.from('bg_ferias').delete().eq('escala_id',x.id);if(r.error)throw r.error;st.F=[];
      r=await sb.from('bg_escalas').update({ferias_ok:true}).eq('id',x.id);if(r.error)throw r.error;
      x.ferias_ok=true;await sb.from('bg_logbook').insert({escala_id:x.id,quem,acao:'ferias',detalhe:'Informado: sem férias em '+nomeMes(x.mes),conflito:false});grade(box,x,true,st.tipo)};
    const sem=el.querySelector('[data-f=sem]');
    if(sem)sem.onclick=()=>semSalva().catch(err=>alert('Não salvou: '+(err.message||err)));
    el.querySelector('[data-f=salva]').onclick=async()=>{
      const m=el.querySelector('.fer-msg'),novas=[];let erro='';
      if(semC.checked){m.textContent='Salvando…';try{await semSalva()}catch(err){m.textContent='Não salvou: '+(err.message||err);m.style.color='#C62828'}return}
      linhas().forEach(tr=>{if(!tr.querySelector('.pb').checked)return;const a=tr.querySelector('.fi').value,b=tr.querySelector('.ff').value,sub=tr.querySelector('.fs').value;
        if(!a||!b||b<a)erro='Confira as datas de '+tr.children[1].textContent+'.';const o={escala_id:x.id,bombeiro_id:+tr.dataset.bid,inicio:a,fim:b,criado_por:quem};if(sub)o.substituto_id=+sub;novas.push(o)});
      if(erro){m.textContent=erro;m.style.color='#C62828';return}
      if(!novas.length){m.textContent='Marque quem está de férias ou "Sem férias neste mês".';m.style.color='#C62828';return}
      m.textContent='Salvando…';m.style.color='';
      try{
        if(!M)M=await esperado(x);
        const cob=novas.filter(f=>f.substituto_id).map(f=>{const ant=st.F.find(q=>q.bombeiro_id===f.bombeiro_id);return {f,slots:deixados(st,M,f.bombeiro_id,f.inicio,f.fim,ant&&ant.substituto_id)}});
        let r=await sb.from('bg_ferias').delete().eq('escala_id',x.id);if(r.error)throw r.error;
        r=await sb.from('bg_ferias').insert(novas).select();
        if(r.error&&/substituto/.test(r.error.message)){alert('Falta criar a coluna "quem cobre" no banco. As férias foram salvas sem a cobertura. Peça ao Claude o comando do Supabase.');novas.forEach(f=>delete f.substituto_id);cob.length=0;r=await sb.from('bg_ferias').insert(novas).select()}
        if(r.error)throw r.error;st.F=r.data;
        r=await sb.from('bg_escalas').update({ferias_ok:true}).eq('id',x.id);if(r.error)throw r.error;x.ferias_ok=true;
        await sb.from('bg_logbook').insert({escala_id:x.id,quem,acao:'ferias',detalhe:'Férias de '+nomeMes(x.mes)+': '+novas.map(f=>nomeB(f.bombeiro_id)+' ('+dm(f.inicio)+' a '+dm(f.fim)+')').join(', '),conflito:false});
        await tiraFerias(box);
        for(const c of cob){const sub=c.f.substituto_id,ids=c.slots.filter(p=>p.bombeiro_id!==sub).map(p=>p.id);if(!ids.length)continue;
          const u=await (await gv(box),sb).from('bg_escala_postos').update({bombeiro_id:sub}).in('id',ids);if(u.error)throw u.error;c.slots.forEach(p=>p.bombeiro_id=sub);
          await sb.from('bg_logbook').insert({escala_id:x.id,quem,acao:'ferias',detalhe:'Cobertura de férias: '+nomeB(sub)+' cobre '+nomeB(c.f.bombeiro_id)+' em '+plant(c.slots.length)+' ('+c.slots.map(p=>dm(p.data)).join(', ')+')',conflito:false})}
        grade(box,x,true,st.tipo);
      }catch(err){m.textContent='Não salvou: '+(err.message||err);m.style.color='#C62828'}
    };
  }
  // Ausências no meio do mês (atestado, falta, licença, troca, outro): a pessoa sai dos plantões daqueles dias e alguém cobre (ou fica vazio).
  // Guarda os postos mexidos (postos) para poder desfazer ao remover.
  function ausencias(box){
    const st=box._st,x=st.x,el=box.querySelector('.eaus'),pode=st.editavel&&!st.trava;
    if(!el)return;
    if(st.semAus){el.innerHTML=st.editavel?'<div class="aus-res">⚠ A tabela de ausências ainda não existe no banco. Rode o comando no Supabase.</div>':'';return}
    if(!pode&&!st.A.length){el.innerHTML='';return}
    const ini=x.mes+'-01',fim=x.mes+'-'+String(diasMes(x.mes)).padStart(2,'0'),hj=new Date().toLocaleDateString('sv-SE'),d0=hj>=ini&&hj<=fim?hj:ini;
    const per=a=>dm(a.inicio)+(a.fim!==a.inicio?' a '+dm(a.fim):'');
    let h='<div class="aus-res"><b>Ausências:</b>'+(st.A.length?st.A.map(a=>'<span class="ai"><span class="tp tp-'+esc(a.tipo)+'">'+esc(TIPO[a.tipo]||a.tipo)+'</span>'+esc(nomeB(a.bombeiro_id))+' · '+per(a)+(a.substituto_id?' · cobre '+esc(nomeB(a.substituto_id)):'')+(pode?'<button type="button" data-ar="'+a.id+'" title="Remover esta ausência">×</button>':'')+'</span>').join(''):'<span>nenhuma neste mês</span>')+'<span class="sp1"></span>'+(pode?'<button type="button" class="ebt mini" data-a="abre">＋ Ausência</button>':'')+'</div>';
    if(pode){
      const ativos=BOMB.filter(b=>b.ativo!==false).sort((a,b)=>String(a.primeiro_nome).localeCompare(String(b.primeiro_nome),'pt'));
      h+='<div class="fer-pop aus-pop" hidden><div class="fp-h"><div><b>Nova ausência · '+esc(nomeMes(x.mes))+'</b><br><small>Atestado, falta, licença ou troca. A pessoa sai dos plantões desses dias.</small></div></div>'+
        '<div class="aus-f"><label>Bombeiro<select class="ab"><option value="">Escolha…</option>'+ativos.map(b=>'<option value="'+b.id+'">'+esc(b.primeiro_nome||b.nome)+'</option>').join('')+'</select></label>'+
        '<label>Tipo<select class="at">'+Object.keys(TIPO).map(k=>'<option value="'+k+'">'+TIPO[k]+'</option>').join('')+'</select></label>'+
        '<label>De<input type="date" class="ai1" min="'+ini+'" max="'+fim+'" value="'+d0+'"></label><label>Até<input type="date" class="ai2" min="'+ini+'" max="'+fim+'" value="'+d0+'"></label>'+
        '<label class="l2">Quem cobre<select class="as"><option value="">Ninguém (deixar vazio)</option></select></label>'+
        '<label class="l2">Observação (opcional)<input type="text" class="ao" maxlength="200" placeholder="Ex.: trocou com o Yago. Não anote doença nem CID."></label></div>'+
        '<div class="aus-sl nada">Escolha o bombeiro e as datas.</div>'+
        '<div class="fer-bt"><button type="button" class="ebt mini" data-a="salva">Salvar</button><button type="button" class="ebt mini sec" data-a="fecha">Cancelar</button><span class="fer-msg"></span></div></div>';
    }
    el.innerHTML=h;
    el.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>removeAus(box,+b.dataset.ar));
    if(!pode)return;
    const pop=el.querySelector('.aus-pop'),$a=c=>pop.querySelector(c),ativos=BOMB.filter(b=>b.ativo!==false).sort((a,b)=>String(a.primeiro_nome).localeCompare(String(b.primeiro_nome),'pt'));
    const slotsDe=()=>{const bid=+$a('.ab').value,a=$a('.ai1').value,b=$a('.ai2').value;if(!bid||!a||!b||b<a)return [];return st.P.filter(p=>p.bombeiro_id===bid&&p.data>=a&&p.data<=b).sort((p,q)=>(p.data+p.turno+p.posto).localeCompare(q.data+q.turno+q.posto))};
    function atualiza(){
      const bid=+$a('.ab').value,a=$a('.ai1').value,b=$a('.ai2').value,sel=$a('.as'),cur=sel.value,sl=slotsDe(),box2=$a('.aus-sl');
      if(a&&b&&b<a){box2.className='aus-sl';box2.textContent='A data "Até" está antes da data "De".';}
      else if(!bid){box2.className='aus-sl nada';box2.textContent='Escolha o bombeiro e as datas.';}
      else if(!sl.length){box2.className='aus-sl nada';box2.textContent=nomeB(bid)+' não tem plantão nesses dias. A ausência fica só registrada.';}
      else{box2.className='aus-sl';box2.innerHTML='<b>'+esc(nomeB(bid))+' sai de '+plant(sl.length)+':</b> '+sl.map(p=>esc(ondeP(p))).join('; ')+'.';}
      const Fx=FA(st).concat(bid&&a&&b?[{bombeiro_id:bid,inicio:a,fim:b}]:[]),sug=sl.length?sugeridos(st,sl,bid,Fx):[],ids=new Set(sug.map(o=>o.b.id));
      let o='<option value="">Ninguém (deixar vazio)</option>';
      if(sug.length)o+='<optgroup label="Sugeridos: livres, sem conflito">'+sug.map(s=>'<option value="'+s.b.id+'">'+esc(s.b.primeiro_nome||s.b.nome)+' · '+plant(s.n)+' no mês</option>').join('')+'</optgroup>';
      o+='<optgroup label="Todos os bombeiros">'+ativos.filter(s=>s.id!==bid&&!ids.has(s.id)).map(s=>'<option value="'+s.id+'">'+esc(s.primeiro_nome||s.nome)+'</option>').join('')+'</optgroup>';
      sel.innerHTML=o;sel.value=cur;if(sel.value!==cur)sel.value='';sel.disabled=!sl.length;
    }
    ['.ab','.ai1','.ai2'].forEach(c=>$a(c).onchange=()=>{if(c==='.ai1'&&$a('.ai2').value<$a('.ai1').value)$a('.ai2').value=$a('.ai1').value;atualiza()});
    el.querySelector('[data-a=abre]').onclick=()=>{pop.hidden=!pop.hidden;if(!pop.hidden)atualiza()};
    el.querySelector('[data-a=fecha]').onclick=()=>pop.hidden=true;
    el.querySelector('[data-a=salva]').onclick=async()=>{
      const m=pop.querySelector('.fer-msg'),bid=+$a('.ab').value,a=$a('.ai1').value,b=$a('.ai2').value,tipo=$a('.at').value,sub=$a('.as').value?+$a('.as').value:null,obs=$a('.ao').value.trim();
      const er=t=>{m.textContent=t;m.style.color='#C62828'};
      if(!bid)return er('Escolha o bombeiro.');if(!a||!b||b<a)return er('Confira as datas.');
      const sl=slotsDe();m.textContent='Salvando…';m.style.color='';
      try{
        let r=await sb.from('bg_ausencias').insert({escala_id:x.id,bombeiro_id:bid,tipo,inicio:a,fim:b,substituto_id:sl.length?sub:null,obs:obs||null,postos:sl.map(p=>p.id),criado_por:quem}).select();
        if(r.error)throw r.error;st.A.push(r.data[0]);
        if(sl.length){r=await (await gv(box),sb).from('bg_escala_postos').update({bombeiro_id:sl.length?sub:null}).in('id',sl.map(p=>p.id));if(r.error)throw r.error;sl.forEach(p=>p.bombeiro_id=sub)}
        const det=TIPO[tipo]+': '+nomeB(bid)+' de '+dm(a)+(b!==a?' a '+dm(b):'')+(sl.length?' ('+plant(sl.length)+': '+plantoesTxt(sl)+'). '+(sub?nomeB(sub)+' cobre.':'Posto'+(sl.length>1?'s ficam vazios':' fica vazio')+'.'):' (sem plantão nesses dias).')+(obs?' Obs.: '+obs:'');
        await sb.from('bg_logbook').insert({escala_id:x.id,quem,acao:'ausencia',detalhe:det,conflito:false});
        grade(box,x,true,st.tipo);
      }catch(err){er('Não salvou: '+(err.message||err))}
    };
  }
  // Remover ausência: quem estava ausente volta para os plantões que ainda estão com quem cobriu (ou vazios).
  async function removeAus(box,id){
    const st=box._st,a=st.A.find(q=>q.id===id);if(!a)return;
    if(!confirm('Remover a ausência de '+nomeB(a.bombeiro_id)+' ('+(TIPO[a.tipo]||a.tipo)+')? Ele(a) volta para os plantões desses dias que ainda estão '+(a.substituto_id?'com '+nomeB(a.substituto_id):'vazios')+'.'))return;
    try{
      const ids=(a.postos||[]).map(Number),volta=st.P.filter(p=>ids.includes(p.id)&&(p.bombeiro_id||null)===(a.substituto_id||null));
      if(volta.length){const r=await (await gv(box),sb).from('bg_escala_postos').update({bombeiro_id:a.bombeiro_id}).in('id',volta.map(p=>p.id));if(r.error)throw r.error}
      const r=await sb.from('bg_ausencias').delete().eq('id',id);if(r.error)throw r.error;
      await sb.from('bg_logbook').insert({escala_id:st.x.id,quem,acao:'ausencia',detalhe:'Ausência removida: '+(TIPO[a.tipo]||a.tipo)+' de '+nomeB(a.bombeiro_id)+' ('+dm(a.inicio)+(a.fim!==a.inicio?' a '+dm(a.fim):'')+').'+(volta.length?' Voltou para '+plant(volta.length)+'.':''),conflito:false});
      grade(box,st.x,true,st.tipo);
    }catch(err){alert('Não removeu: '+(err.message||err))}
  }
  // Exportar PDF: abre uma página pronta para imprimir (Salvar como PDF). e = só escala; er = escala e relatório; elr = escala, logbook e relatório.
  function exporta(box,modo){
    const st=box._st,{x,P,L,F}=st,A=st.A||[],K={};P.forEach(p=>K[p.data+'|'+p.turno+'|'+p.posto]=p);
    const nm=p=>p&&p.bombeiro_id?esc(nomeB(p.bombeiro_id)):'<span class="vz">—</span>';
    let g='<table class="gr"><thead><tr><th rowspan="2" class="cd">Dia</th><th colspan="6" class="hd">☀ Diurno</th><th colspan="4" class="hn">☾ Noturno</th></tr><tr class="sb"><th>Time</th><th>Posto 01<small>07h–19h</small></th><th>Posto 02<small>07h–19h</small></th><th>Posto 03<small>07h–19h</small></th><th>Posto 04<small>10h–22h</small></th><th>Posto 05<small>10h–22h</small></th><th class="sp">Time</th><th>Posto 01<small>19h–07h</small></th><th>Posto 02<small>19h–07h</small></th><th>Posto 03<small>19h–07h</small></th></tr></thead><tbody>';
    for(let i=1;i<=diasMes(x.mes);i++){const d=x.mes+'-'+String(i).padStart(2,'0'),w=new Date(d+'T12:00:00').getDay(),pd=K[d+'|dia|1'],pn=K[d+'|noite|1'];
      g+='<tr class="'+(FER[d]?'fe':w===0||w===6?'fs':'')+'"><td class="cd"><b>'+d.slice(8)+'</b><small>'+SEM[w]+(FER[d]?' · feriado':'')+'</small></td><td><span class="tm t-'+(pd?pd.equipe.toLowerCase():'')+'">'+eqNome(pd&&pd.equipe)+'</span></td>';
      [1,2,3,4,5].forEach(po=>{const p=K[d+'|dia|'+po];g+='<td'+(p&&!p.bombeiro_id?' class="v"':'')+'>'+nm(p)+'</td>'});
      g+='<td class="sp"><span class="tm t-'+(pn?pn.equipe.toLowerCase():'')+'">'+eqNome(pn&&pn.equipe)+'</span></td>';
      [1,2,3].forEach(po=>{const p=K[d+'|noite|'+po];g+='<td'+(p&&!p.bombeiro_id?' class="v"':'')+'>'+nm(p)+'</td>'});g+='</tr>'}
    g+='</tbody></table>';
    const fer=F.length?'<p class="fer"><b>Férias:</b> '+F.map(f=>esc(nomeB(f.bombeiro_id))+' ('+dm(f.inicio)+' a '+dm(f.fim)+(f.substituto_id?', cobre '+esc(nomeB(f.substituto_id)):'')+')').join(' · ')+'</p>':'';
    const aus=A.length?'<p class="fer"><b>Ausências:</b> '+A.map(a=>esc(nomeB(a.bombeiro_id))+' – '+esc(TIPO[a.tipo]||a.tipo)+' ('+dm(a.inicio)+(a.fim!==a.inicio?' a '+dm(a.fim):'')+(a.substituto_id?', cobre '+esc(nomeB(a.substituto_id)):'')+')').join(' · ')+'</p>':'';
    let corpo='<section class="pg">'+g+fer+aus+'<p class="lg"><i class="l1"></i>fim de semana <i class="l2"></i>feriado <i class="l3"></i>posto vazio</p></section>';
    if(modo==='elr')corpo+='<section class="pg quebra"><h2>Logbook</h2>'+(L.length?'<table class="lb"><thead><tr><th>Quando</th><th>Quem</th><th>O que foi feito</th></tr></thead><tbody>'+L.map(l=>'<tr><td>'+hora(l.quando)+'</td><td>'+esc(String(l.quem||'').split('@')[0])+'</td><td>'+esc((window.snierNeutro||String)(l.detalhe))+'</td></tr>').join('')+'</tbody></table>':'<p>Nenhum registro.</p>')+'</section>';
    if(modo!=='e')corpo+='<section class="pg quebra"><h2>Relatório por bombeiro <small>prévia do planejado</small></h2>'+relatorio(x,P,F,A)+'</section>';
    const css='@page{size:A4 landscape;margin:9mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font:10.5px Inter,Arial,sans-serif;color:#1F273F}'+
      '.cab{display:flex;align-items:center;gap:14px;background:#1F273F;color:#fff;padding:10px 16px;border-bottom:4px solid #FCE61A;border-radius:8px 8px 0 0}.cab img{height:34px}.cab h1{margin:0;font:700 19px "Space Grotesk",Arial,sans-serif}.cab span{margin-left:auto;font-size:11px;color:#C9D3E3;text-align:right}'+
      'table{border-collapse:collapse;width:100%}.gr th,.gr td{border:1px solid #DDE2EA;text-align:center;padding:2px 3px;height:17px;white-space:nowrap}.gr thead th{background:#1F273F;color:#fff;font:700 10px Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase}.gr th.hd{border-bottom:3px solid #FCE61A}.gr th.hn{background:#141A2B}'+
      '.gr tr.sb th{background:#F4F6FA;color:#1F273F;text-transform:none;letter-spacing:0;font:700 9.5px Arial,sans-serif}.gr th small{display:block;font-weight:400;color:#5B6B80;font-size:8.5px}.gr td.cd{background:#FAFBFC;width:42px}.gr td.cd b{font:700 12px Arial,sans-serif}.gr td.cd small{display:block;font-size:7.5px;text-transform:uppercase;color:#5B6B80}'+
      '.gr .sp{border-left:2px solid #9AA6B8}.gr tr.fs td{background:#F1F3F8}.gr tr.fe td{background:#FFF7CC}.gr td.v{background:#FFE9E9!important}.vz{color:#D32F2F;font-weight:700}'+
      '.tp{display:inline-block;padding:0 6px;border-radius:99px;font-weight:700;font-size:9px}.tp-atestado{background:#FDECEC;color:#9B1C1C}.tp-falta{background:#FFF1E0;color:#8A4B00}.tp-licenca{background:#E3EDFB;color:#1F4E9A}.tp-troca{background:#EFE6FB;color:#5B2A9A}.tp-outro{background:#EEF1F5}'+
      '.tm{display:inline-block;padding:1px 7px;border-radius:99px;font-weight:700;font-size:9px}.t-alfa{background:#FCE61A;color:#3D3500}.t-charlie{background:#D8F5DC;color:#1E6B2C}.t-bravo{background:#E1E5F2;color:#1F273F}.t-delta{background:#EBE3F7;color:#4A2C7A}'+
      '.fer{margin:6px 0 0;font-size:10.5px}.lg{margin:4px 0 0;color:#5B6B80;font-size:9.5px}.lg i{display:inline-block;width:10px;height:10px;border:1px solid #DDE2EA;border-radius:2px;vertical-align:-1px;margin:0 3px 0 10px}.lg .l1{background:#F1F3F8}.lg .l2{background:#FFF7CC}.lg .l3{background:#FFE9E9}'+
      'h2{font:700 15px "Space Grotesk",Arial,sans-serif;margin:4px 0 8px;padding-bottom:4px;border-bottom:3px solid #FCE61A;display:inline-block}h2 small{font:500 10px Arial;color:#5B6B80}.quebra{break-before:page}'+
      '.lb th,.rel th{background:#F4F6FA;color:#1F273F;font:700 9.5px Arial,sans-serif;text-transform:uppercase;text-align:left;padding:5px 8px;border-bottom:1px solid #DDE2EA}.lb td,.rel td{padding:4px 8px;border-bottom:1px solid #EEF1F5}.lb tr{break-inside:avoid}'+
      '.rel td:nth-child(2){display:flex;align-items:center;gap:6px}.bar{flex:1;height:5px;border-radius:9px;background:#EEF1F6;overflow:hidden;min-width:50px}.bar span{display:block;height:100%;background:linear-gradient(90deg,#1F273F,#3DD84B)}'+
      '.dchip{display:inline-block;min-width:22px;text-align:center;padding:1px 6px;border-radius:99px;font-weight:700}.d-sab{background:#E3EDFB;color:#1F4E9A}.d-dom{background:#EFE6FB;color:#5B2A9A}.d-fer{background:#FFF4C2;color:#7A5B00}.d-no{background:#E4E7F0}.nota{color:#5B6B80;font-size:9.5px}.rod{margin-top:6px;color:#8A96A8;font-size:8.5px;text-align:right}';
    const tit='Escala '+Nome(x.mes);
    const w=window.open('','_blank');if(!w){alert('O navegador bloqueou a janela. Permita pop-ups para snier.com.br e tente de novo.');return}
    w.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>'+esc(tit)+' · Brasil Gestão</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet"><style>'+css+'</style></head><body><div class="cab"><img src="'+location.origin+'/img/bg-logo-branco.png" onerror="this.remove()" alt=""><h1>'+esc(tit)+'</h1><span>Brasil Gestão · Escala 12x36<br>Gerado em '+new Date().toLocaleString('pt-BR')+'</span></div>'+corpo+'<p class="rod">SNIER · snier.com.br</p>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>');
    w.document.close();
  }
})();
