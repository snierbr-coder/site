// SNIER – documento do Livro de passagem de plantão (PDF, página do QR Code e e-mail automático).
// Usado por /times-de-resgate/previa/, /times-de-resgate/livro/ e pelo programa de envio por e-mail (Apps Script da conta SNIER).
// Só tabelas (sem flex/grid) para o conversor de PDF do Google também desenhar certo.
// 17/12/2026 (Magno): tabelas 7.1 e 7.2 (agenda) com larguras fixas, sem quebrar letra por letra.
// 16/12/2026 (Magno): quadro vermelho "LOGIN DE FORA DO PLANTÃO" (alertas calculados no banco: bg_livro_alertas).
// 16/12/2026 (Magno): quem passou e quem assumiu o plantão em destaque no topo, logo abaixo de Data/Turno/Time.
// 16/12/2026 (Magno): tabela 2.1 igual à grade da tela (Adicionado, data curta, Horário numa linha só, Local mais estreito, Observações).
// 10/12/2026: item sem registro sai com frase neutra ("Não houve…"); vermelho com traço só para falha real (sem assinatura, sem nome, sem bombeiros, sem motivo, agenda sem resposta). Seção 7 com a Agenda do turno.
(function(G){
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nmT=e=>e?e[0]+e.slice(1).toLowerCase():'';
  const dBR=d=>d?String(d).split('-').reverse().join('/'):'';
  const dBR2=d=>{const t=dBR(d);return t.length===10?t.slice(0,6)+t.slice(8):t};// 16/12/2026: data curta 16/12/26, igual à grade da tela
  const mins=x=>{if(!x.hi||!x.hf)return 0;const [a,b]=x.hi.split(':').map(Number),[c,d]=x.hf.split(':').map(Number);let m=(c*60+d)-(a*60+b);if(m<0)m+=1440;return m};
  const fmt=m=>Math.floor(m/60)+'h'+String(m%60).padStart(2,'0');
  const dh=q=>{if(!q)return '';const d=new Date(q);return d.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})+' às '+d.toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'})};
  const z2=n=>String(n).padStart(2,'0');
  // Vazio: vermelho, negrito, com traço vermelho
  const VZ=t=>'<span class="vz">'+(t||'NÃO PREENCHIDO')+'</span>';
  const NH=t=>'<span class="nh">'+t+'</span>';
  const ok=v=>v!=null&&String(v).trim()!==''&&String(v).trim()!=='—';
  const cel=(tt,linhas,vazio)=>'<td><b>'+tt+':</b><br>'+(linhas.length?linhas.join('<br>'):NH(vazio))+'</td>';
  const as=(tt,a)=>'<td class="'+(a?'':'tdvz')+'" style="width:50%;border-left:4px solid '+(a?'#FCE61A':'#C62828')+'"><b>'+tt+'</b><br>'+(a?'✔ '+esc(a.nome)+' · matrícula '+esc(a.matricula)+'<br><small>Assinado com a senha do app em '+dh(a.quando)+(a.ip||a.aparelho?' · endereço de internet (IP) e aparelho registrados no banco':'')+'</small>':VZ('NÃO ASSINADO'))+'</td>';
  const agPdf=(tt,L,c,nada)=>'<h2>'+tt+'</h2><table><tr><th style="width:8mm">Nº</th><th>Data</th><th>Horário</th><th>Local</th><th>'+c+'</th><th>Adicionado por</th></tr>'+(L.length?L.map((x,i)=>'<tr><td><b>'+z2(i+1)+'</b></td><td>'+(ok(x.d)?dBR(x.d):VZ('sem data'))+'</td><td>'+(ok(x.hi)?esc(x.hi):VZ('?'))+' – '+(ok(x.hf)?esc(x.hf):VZ('?'))+'</td><td>'+(ok(x.l)?esc(x.l):VZ('sem local'))+'</td><td>'+(ok(x.m)?esc(x.m):VZ())+'</td><td>'+esc(x.por)+(x.mat&&x.mat!=='—'?' ('+esc(x.mat)+')':'')+'<br><small>'+esc(x.em)+'</small></td></tr>').join(''):'<tr><td colspan="6">'+NH(nada)+'</td></tr>')+'</table>';
  // Item 4 e item 5: texto simples (antigo) ou {t, para, data, turno, equipe} com o destino na troca de turno
  const destTx=r=>typeof r==='string'?r:(r.para==='todos'?'[Para todos os turnos]\n':r.data?'['+(r.para==='outro'?'Outro turno':'Próximo turno')+': Time '+nmT(r.equipe)+' · '+dBR(r.data)+' · '+(r.turno==='diurno'?'Diurno':'Noturno')+']\n':'')+r.t;
  const lista=(L,vazio)=>L.length?'<table>'+L.map((t,i)=>'<tr><td style="width:9mm;text-align:center"><b>'+z2(i+1)+'</b></td><td style="white-space:pre-wrap">'+esc(t)+'</td></tr>').join('')+'</table>':'<table><tr><td>'+NH(vazio)+'</td></tr></table>';
  const CSS='@page{size:A4;margin:10mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:12px/1.5 Inter,Arial,sans-serif;color:#1F273F;margin:0}'+
    '.cab{width:100%;border-collapse:collapse;background:#1F273F;color:#fff;border-bottom:4px solid #FCE61A}.cab td{border:0;padding:14px 16px;vertical-align:middle;color:#fff}.cab img{height:34px}.cab h1{margin:0;font:700 19px Arial;text-transform:uppercase;color:#fff}.cab .dir{text-align:right;font-size:11px;color:#C9D3E3}'+
    'h2{font:700 13px Arial;background:#F4F6FA;border-left:5px solid #FCE61A;padding:8px 10px;margin:20px 0 8px;page-break-after:avoid}h3{font:700 12px Arial;margin:12px 0 6px;color:#1F273F;page-break-after:avoid}'+
    'table{width:100%;border-collapse:collapse}td,th{border:1px solid #DDE2EA;padding:8px 9px;vertical-align:top;text-align:left;word-break:break-word;overflow-wrap:anywhere}tr{page-break-inside:avoid}th{background:#1F273F;color:#fff;font-size:10.5px;text-transform:uppercase;padding:7px 9px}'+
    '.vz{color:#C62828;font-weight:700;border-bottom:2px solid #C62828;padding:0 2px}.tdvz{background:#FFF1F1;border-left:4px solid #C62828}.nh{color:#4B5B6E;font-style:italic}.vfx td{background:#FFFBE0;border:1px solid #E6D36A;border-left:5px solid #1F273F;font-size:12px;padding:10px 12px}'+
    '.t21 td,.t21 th{padding-left:5px;padding-right:5px}.t21 td{font-size:11px}.t21 th{font-size:9.5px}.st{font-weight:700}.st.sim{color:#1E6B3A}.st.nao{color:#B45309}.st.can{color:#4B5B6E}.st.sem{color:#C62828;border-bottom:2px solid #C62828}'+
    '.qr{width:100%;border-collapse:collapse;margin-top:14px}.qr td{border:1px solid #DDE2EA;vertical-align:middle}.qr svg,.qr img{width:30mm;height:30mm}.qr small{color:#5B6B80;word-break:break-all}'+
    '.rod{text-align:center;color:#8A96A8;font-size:9px;margin-top:22px;border-top:1px solid #EEF1F5;padding-top:5px}';

  // p: livro já normalizado; o: {qr:svg, url, gerado, imprimir, agenda:html da seção 7, logo:src}
  G.livroDoc=function(p,o){o=o||{};const V=o.verif||null;
    const atest=p.atest||[];
    const nomes=(p.nomes||[]);
    const efet='<td colspan="4" class="'+(nomes.filter(ok).length?'':'tdvz')+'"><b>Efetivo total no plantão:</b> '+(+p.efetivo||0)+'<br>'+(nomes.length?nomes.map((n,k)=>(k+1)+'. '+(ok(n)?esc(n):VZ('sem nome'))).join(' · '):VZ('SEM BOMBEIROS'))+'</td>';
    const h='<table class="cab"><tr><td style="width:1%"><img src="'+(o.logo||'https://snier.com.br/img/bg-logo-branco.png')+'" alt=""></td><td><h1>Livro de passagem de plantão</h1></td><td class="dir">Brasil Gestão · Shopping Vila Velha'+(o.gerado?'<br>Gerado em '+dh(o.gerado):'')+'</td></tr></table>'+
      '<table style="margin-top:8px"><tr><td><b>DATA:</b> '+p.data+'</td><td><b>TURNO:</b> '+p.turno+'</td><td><b>TIME:</b> '+p.time+'</td></tr></table>'+
      '<table style="margin-top:6px"><tr>'+[['PASSOU O PLANTÃO',p.assP],['ASSUMIU O PLANTÃO',p.assA]].map(([t,x])=>'<td style="width:50%;font-size:13px;background:'+(x?'#FFFBE0':'#FFF1F1')+';border-left:5px solid '+(x?'#FCE61A':'#C62828')+'"><b>'+t+':</b><br>'+(x?'✍ <b>'+esc(x.nome)+'</b> · matrícula '+esc(x.matricula):VZ('NÃO ASSINADO'))+'</td>').join('')+'</tr></table>'+
      ((p.alertas||[]).length?'<div style="margin-top:6px;padding:8px 12px;border:2px solid #C62828;background:#FFEBEE;color:#B71C1C;border-radius:6px;font-size:12.5px"><b>⚠ LOGIN DE FORA DO PLANTÃO</b>'+p.alertas.map(x=>'<div style="margin-top:3px">• '+esc(x)+'</div>').join('')+'</div>':'')+
      (V?'<table class="vfx"><tr><td><b>CÓDIGO DE VERIFICAÇÃO: '+esc(V.codigo)+'</b> · versão '+(V.versao||1)+' · emitido em '+dh(V.criado_em)+'<br><small>Confira a autenticidade em snier.com.br/verificar</small></td></tr></table>':'')+
      '<h2>1 · EFETIVO E RECURSOS</h2><table><tr>'+efet+'</tr><tr>'+
        cel('1.1 Trocas',p.trocas.map(x=>esc(x.t)+' ⇄ '+esc(x.x)),'Não houve troca de plantão')+
        cel('1.2 Bombeiro extra',p.extras.map(e=>esc(e.n)+' – '+(ok(e.m)?esc(e.m):VZ('sem motivo'))),'Não há bombeiro extra')+
        cel('1.3 Folga programada',p.folgas.map(x=>esc(x.t)+' (cobre: '+esc(x.x)+')'),'Não há ninguém de folga')+
        cel('1.4 Bombeiros de atestado',atest.map(x=>esc(x.t)+' (substituto: '+esc(x.x)+')'),'Não há bombeiro de atestado')+
      '</tr><tr><td colspan="4"><b>1.5 Observações sobre efetivo, extra, folga programada, atestado ou trocas de plantão:</b>'+(p.obs.length?p.obs.map((t,i)=>'<br><b>'+z2(i+1)+'.</b> '+esc(t)).join(''):' '+NH('Sem observações'))+'</td></tr></table>'+
      (p.postos||!(p.prog&&p.prog.length)?(()=>{const g=G.postosGrade(p.postos);return '<h2>2 · PROGRAMAÇÃO DE ATIVIDADES</h2>'+(g||'<table><tr><td>'+NH('Programação de atividades não preenchida')+'</td></tr></table>')})():'<h2>2 · ATIVIDADES PROGRAMADAS</h2><table>'+(p.prog&&p.prog.length?p.prog.map((x,i)=>'<tr><td style="width:35%"><b>Atividade '+(i+1)+':</b> '+esc(x.a)+'</td><td class="'+(x.b.length?'':'tdvz')+'">'+(x.b.length?esc(x.b.join(', ')):VZ('sem bombeiros'))+'</td></tr>').join(''):'<tr><td>'+NH('Não há atividade programada')+'</td></tr>')+'</table>')+
      '<h2>2.1 · ATIVIDADES REALIZADAS</h2><table class="t21" style="table-layout:fixed"><tr><th style="width:8mm">Nº</th><th style="width:18mm">Adicionado</th><th style="width:15mm">Data</th><th style="width:24mm">Horário</th><th style="width:20mm">Local</th><th>Atividade</th><th style="width:26mm">Observações</th><th style="width:11mm">Bomb.</th><th style="width:13mm">Tempo</th></tr>'+(p.real.length?p.real.map((x,i)=>'<tr><td><b>'+z2(i+1)+'</b></td><td>'+esc(((x.por||'—').split(' ')[0]||'—').toUpperCase())+'</td><td style="white-space:nowrap">'+(ok(x.d)?dBR2(x.d):VZ('sem data'))+'</td><td style="white-space:nowrap">'+(ok(x.hi)?esc(x.hi):VZ('?'))+' às '+(ok(x.hf)?esc(x.hf):VZ('?'))+'</td><td>'+(ok(x.l)?esc(x.l):VZ('sem local'))+'</td><td>'+(ok(x.m)?esc(x.m):VZ())+'</td><td>'+(ok(x.o)?esc(x.o):'')+'</td><td style="text-align:center">'+(+x.n||1)+'</td><td style="white-space:nowrap">'+fmt(mins(x)*(+x.n||1))+'</td></tr>').join('')+'<tr><td colspan="8" style="text-align:right"><b>Total</b></td><td style="white-space:nowrap"><b>'+fmt(p.real.reduce((s,x)=>s+mins(x)*(+x.n||1),0))+'</b></td></tr>':'<tr><td colspan="9">'+NH('Não foi realizada nenhuma atividade no plantão')+'</td></tr>')+'</table>'+
      agPdf('3 · TREINAMENTOS REALIZADOS',p.treinReal||[],'Matéria','Não foi realizado nenhum treinamento no plantão')+
      '<h2>4 · INTERCORRÊNCIAS DURANTE O PLANTÃO</h2>'+lista(p.inter.map(destTx),'Não houve intercorrência durante o plantão')+
      '<h2>5 · ASSUNTOS E ORIENTAÇÕES PARA A TROCA DE TURNO</h2>'+lista(p.recados.map(destTx),'Não há assuntos ou orientações para a troca de turno')+
      '<h2>6 · ASSINATURA ELETRÔNICA (SENHA DO APP)</h2><table><tr>'+as('PLANTÃO PASSADO POR',p.assP)+as('PLANTÃO ASSUMIDO POR',p.assA)+'</tr></table>'+
      (o.agenda||'')+
      (V?'<h2>DOCUMENTO OFICIAL · VERIFICAÇÃO DE AUTENTICIDADE</h2><table class="qr"><tr>'+(V.qr?'<td style="width:34mm">'+V.qr+'</td>':'')+'<td><b>Código de verificação:</b> '+esc(V.codigo)+' (versão '+(V.versao||1)+')<br><b>Emitido em:</b> '+dh(V.criado_em)+'<br><b>Impressão digital do conteúdo (SHA-256):</b><br><small style="font-family:monospace">'+esc(V.hash)+'</small><br><br>Para conferir: acesse <b>snier.com.br/verificar</b>, digite o código ou leia o QR Code. A página mostra este livro como está gravado no banco de dados do SNIER e confere se o arquivo PDF é o original. Qualquer alteração no arquivo faz a conferência falhar.</td></tr></table>':'')+
      (o.qr?'<table class="qr"><tr><td style="width:34mm">'+o.qr+'</td><td><b>Confira este livro no celular</b><br>Aponte a câmera para o QR Code: abre esta mesma cópia, como foi exportada.<br><small>'+esc(o.url||'')+'</small></td></tr></table>':'')+
      '<p class="rod">SNIER · snier.com.br · Gestão dos Times de Resgate'+(V?' · Código de verificação '+esc(V.codigo):'')+'</p>';
    const cq=t=>String(t).replace(/[\\"]/g,'').replace(/\n/g,' ');
    // Rodapé de TODAS as páginas (margem da página): plantão, código de verificação e "página X de Y" — liga uma página à outra
    const PG='@page{size:A4;margin:10mm 10mm 14mm 10mm;@bottom-center{content:"'+cq('Livro de passagem de plantão · '+p.data+' · '+p.turno+' · Time '+p.time+(V?' · Código de verificação '+V.codigo:''))+' · página " counter(page) " de " counter(pages);font:8px Arial,sans-serif;color:#1F273F}}';
    return '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Livro '+esc(p.data)+' '+esc(p.turno)+' '+esc(p.time)+'</title><style>'+CSS+PG+'@media screen{body{max-width:900px;margin:0 auto;padding:8px}}</style></head><body>'+h+(o.imprimir?'<script>onload=()=>setTimeout(()=>print(),400)<\/script>':'')+'</body></html>';
  };

  // Converte o registro do banco no formato do livro
  G.livroNormaliza=function(r){const c=r.conteudo||{},nm=e=>e?e[0]+e.slice(1).toLowerCase():'';
    const p={data:dBR(r.data),dataISO:r.data,turno:r.turno==='diurno'?'Diurno':'Noturno',time:nm(r.equipe||''),assP:r.ass_passa||null,assA:r.ass_assume||null,alertas:Array.isArray(r.alertas)?r.alertas:[]};
    ['trocas','extras','folgas','atest','obs','prog','recados','trein','agAt','real','inter','nomes','treinReal'].forEach(k=>p[k]=Array.isArray(c[k])?c[k]:[]);
    p.postos=c.postos&&typeof c.postos==='object'&&!Array.isArray(c.postos)?c.postos:null;p.efetivo=+c.efetivo||p.nomes.length;return p};
  // Item 2 · Programação de atividades (10/12/2026): resumo por posto, em linha, com o horário de cada bombeiro
  G.postosLinhas=function(ps){if(!ps||!ps.postos)return null;const H0=+ps.h0||(ps.turno==='noturno'?19:8),hh=h=>String(h%24).padStart(2,'0')+'h',nm=ps.nm||{},quem=b=>String(nm[b]||'').trim()||('Bombeiro '+b);
    const post=ps.postos.filter(p=>!(ps.off||{})[p]).map(p=>{const L=(ps.g||{})[p]||[],partes=[];let i=0;while(i<L.length){const v=L[i];let j=i;while(j+1<L.length&&L[j+1]===v)j++;
      if(typeof v==='number')partes.push(quem(v)+' '+hh(H0+i)+'–'+hh(H0+j+1));else if(v==='N')partes.push('Noturno '+hh(H0+i)+'–'+hh(H0+j+1));i=j+1}return {p,partes}}).filter(x=>x.partes.length);
    const alm=Object.keys(ps.alm||{}).map(Number).sort((a,b)=>a-b).flatMap(h=>(ps.alm[h]||[]).map(b=>quem(b)+' '+hh(h)+'–'+hh(h+1)));
    const at=Object.keys(ps.at||{}).filter(b=>String(ps.at[b]||'').trim()).map(b=>quem(+b)+': '+String(ps.at[b]).trim());
    const F=ps.fun||{},fn=[];if(+F.op)fn.push('Operador: '+quem(+F.op));if(+F.base&&+F.base!==+F.op)fn.push('Base: '+quem(+F.base));
    return {post,alm,at,fun:fn,noite:String(ps.noite||'').trim()}};
  // Grade horizontal compacta (livro e PDF, 10/12/2026): linhas = postos + almoço; colunas = horas em que algo acontece; legenda dos números em uma linha
  G.postosGrade=function(ps,opt){opt=opt||{};if(!ps||!ps.postos)return '';const H0=+ps.h0||(ps.turno==='noturno'?19:8),nm=ps.nm||{},F=ps.fun||{},e=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const COR={1:'#D97C8C',2:'#0070C0',3:'#00A040',4:'#E00000',5:'#8C8C8C',6:'#7030A0',7:'#C76A00',8:'#0F8A8A',9:'#B0287A',10:'#4A5A8A'};
    const P=ps.postos.filter(p=>!(ps.off||{})[p]),G=ps.g||{},alm=ps.alm||{};let n=0;P.forEach(p=>n=Math.max(n,(G[p]||[]).length));
    const usa=i=>P.some(p=>{const v=(G[p]||[])[i];return typeof v==='number'||v==='N'})||((alm[H0+i]||[]).length>0);
    let a=-1,b=-1;for(let i=0;i<n;i++)if(usa(i)){if(a<0)a=i;b=i}if(a<0)return '';
    const hh=h=>String(h%24).padStart(2,'0');const cols=[];for(let i=a;i<=b;i++)cols.push(i);
    const td='border:1px solid #9AA3B2;padding:6px 0;text-align:center;font:700 12px/1.3 Arial,sans-serif;',th=td+'background:#1F273F;color:#fff;';
    let h='<table style="border-collapse:collapse;width:100%;table-layout:fixed;margin:4px 0"><tr><th style="'+th+'width:22mm;text-align:left;padding-left:6px">Posto</th>'+cols.map(i=>'<th style="'+th+'">'+hh(H0+i)+'h</th>').join('')+'</tr>';
    P.forEach(p=>{h+='<tr><td style="'+td+'text-align:left;padding-left:6px">'+e(p)+'</td>'+cols.map(i=>{const v=(G[p]||[])[i];return typeof v==='number'?'<td style="'+td+'background:'+(COR[v]||'#555')+';color:#fff">'+v+'</td>':v==='N'?'<td style="'+td+'background:#2C2346;color:#fff;font-weight:400">noite</td>':'<td style="'+td+'background:#EEF0F4"></td>'}).join('')+'</tr>'});
    h+='<tr><td style="'+td+'text-align:left;padding-left:6px;background:#F3ECFA">'+(ps.turno==='noturno'?'Janta':'Almoço')+'</td>'+cols.map(i=>'<td style="'+td+'background:#F3ECFA">'+((alm[H0+i]||[]).join(','))+'</td>').join('')+'</tr></table>';
    const num=[...new Set([].concat(...P.map(p=>(G[p]||[]).filter(v=>typeof v==='number')),...Object.values(alm),Object.keys(ps.at||{}).filter(k=>String(ps.at[k]||'').trim()).map(Number)))].sort((x,y)=>x-y);
    const rot=b=>+F.op===b?' (Operador)':+F.base===b?' (Base)':'';
    // 12/12/2026 (Magno): na tela do livro, Bombeiros à esquerda e Atividades à direita na mesma linha (opt.linha); o PDF continua igual
    if(opt.linha)h+='<div style="display:flex;flex-wrap:wrap;gap:0 18px;align-items:baseline">';
    if(num.length)h+='<div style="font:12px/1.5 Arial,sans-serif;margin:4px 0"><b>Bombeiros:</b> '+num.map(b=>'<b>'+b+'</b> '+e(String(nm[b]||'').trim()||'—')+rot(b)).join(' · ')+'</div>';
    const at=num.filter(b=>String((ps.at||{})[b]||'').trim());
    if(at.length)h+='<div style="font:12px/1.5 Arial,sans-serif;margin:4px 0'+(opt.linha?';margin-left:auto;text-align:right':'')+'"><b>Atividades:</b> '+at.map(b=>'<b>'+b+'</b> '+e(String(ps.at[b]).trim())).join(' · ')+'</div>';
    if(opt.linha)h+='</div>';
    if(String(ps.noite||'').trim())h+='<div style="font:12px/1.5 Arial,sans-serif;margin:4px 0"><b>Noite:</b> '+e(String(ps.noite).trim())+'</div>';
    return h};

  // ---------- Seção 7: Agenda do turno (para o PDF do e-mail) ----------
  // ctx: {agenda: linhas de bg_turno_agenda, resps: linhas de bg_agenda_resp {livro,item,resp,reag,por,mat,em}, livros: registros dos livros (com conteudo)}
  const kPl=(d,t)=>d+'|'+(String(t).toLowerCase()==='diurno'?'0':'1');
  const turnoDe=(d,h)=>{if(!d||!h)return null;const hh=+h.slice(0,2);if(hh>=7&&hh<19)return {d,t:'diurno'};if(hh>=19)return {d,t:'noturno'};const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()-1);return {d:x.toISOString().slice(0,10),t:'noturno'}};
  const proxPl=(d,t)=>{if(t==='diurno')return {d,t:'noturno'};const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+1);return {d:x.toISOString().slice(0,10),t:'diurno'}};
  const TT={diurno:'Diurno',noturno:'Noturno'};
  function recados(ctx){const L=[];(ctx.livros||[]).forEach(l=>[['recados','recado'],['inter','inter']].forEach(([K,TP])=>{const rc=((l.conteudo||{})[K])||[];rc.forEach((r0,i)=>{let r=r0;if(typeof r==='string'){if(K==='inter')return;const n=proxPl(l.data,l.turno);r={t:r,para:'proximo',data:n.d,turno:n.t}}
      if(!r||!r.t)return;L.push({key:r.id||('r:'+l.id+':'+i),r,l,tipo:TP})})}));return L}
  // Itens da agenda de um plantão (mesma regra da tela)
  const CORTE=+new Date('2026-12-10T20:00:00-03:00'),trocaNova=l=>+new Date(l.trava)>CORTE&&(!l.finalizado_em||+new Date(l.finalizado_em)>CORTE);
  function itensDo(livro,ctx){const k=kPl(livro.data,livro.turno),eq=String(livro.equipe||'').toUpperCase(),L=[];
    (ctx.agenda||[]).forEach(x=>{const tu=turnoDe(x.d,x.hi);if(tu&&kPl(tu.d,tu.t)===k)L.push({key:'a'+x.id,tipo:x.tipo,titulo:x.m||'—',a:x})});
    recados(ctx).forEach(({key,r,l,tipo})=>{
      if(trocaNova(l)&&r.para!=='outro'&&r.para!=='todos'){if(l.id===livro.id)L.push({key,tipo,titulo:r.t,de:l,para:'troca'});return}
      if(r.para==='todos'){let x={d:l.data,t:String(l.turno).toLowerCase()};if(kPl(x.d,x.t)===k){L.push({key,tipo,titulo:r.t,de:l,para:'todos'});return}for(let n=0;n<3;n++){x=proxPl(x.d,x.t);if(kPl(x.d,x.t)===k){L.push({key,tipo,titulo:r.t,de:l,para:'todos'});break}}}
      else if(r.data&&kPl(r.data,r.turno)===k)L.push({key,tipo,titulo:r.t,de:l,para:r.para})});
    return L.sort((a,b)=>((a.a&&a.a.hi)||'00:00').localeCompare((b.a&&b.a.hi)||'00:00'))}
  const TIPO={treinamento:'Treinamento',atividade:'Atividade',recado:'Assunto / orientação',inter:'Intercorrência'};
  G.livroAgendaHtml=function(livro,ctx){ctx=ctx||{};
    // 17/12/2026 (Magno): o e-mail do livro fechado sai SEM a seção 7 (agenda), igual ao PDF exportado no site. A montagem da agenda fica guardada abaixo (livroAgendaHtmlCompleto) caso volte a ser usada.
    return '';};
  G.livroAgendaHtmlCompleto=function(livro,ctx){ctx=ctx||{};
    const L=itensDo(livro,ctx);
    const sit=(r,tr)=>!r?'<span class="st sem">SEM RESPOSTA</span>':r.resp==='sim'?'<span class="st sim">✔ '+(tr?'Passado':'Feito')+'</span>':r.resp==='cancelado'?'<span class="st can">⊘ Cancelado</span>':'<span class="st nao">✖ Não feito'+(r.reag?' · reagendado '+esc(r.reag):'')+'</span>'+(r.reag?'':'<br>'+VZ('SEM REAGENDAR'));
    let h='<h2>7 · AGENDA DO TURNO</h2><h3>7.1 O que estava na agenda deste plantão</h3><table class="t21" style="table-layout:fixed"><tr><th style="width:8mm">Nº</th><th style="width:22mm">Tipo</th><th>Item</th><th style="width:40mm">Quando / origem</th><th style="width:24mm">Situação</th><th style="width:36mm">Respondido por</th></tr>'+
      (L.length?L.map((it,i)=>{const r=(ctx.resps||[]).find(z=>z.livro===livro.id&&z.item===it.key);
        const q=it.a?esc((it.a.hi||'?')+' – '+(it.a.hf||'?'))+(it.a.l?' · '+esc(it.a.l):'')+'<br><small>agendado por '+esc(it.a.por||'—')+'</small>':(it.para==='troca'?'Passado na troca de turno (item '+(it.tipo==='inter'?'4':'5')+' deste livro)':'de: Time '+esc(nmT(it.de.equipe))+' · livro de '+dBR(it.de.data).slice(0,5)+' '+it.de.turno+(it.para==='todos'?'<br><small>para todos os turnos</small>':''));
        return '<tr><td><b>'+z2(i+1)+'</b></td><td>'+TIPO[it.tipo]+'</td><td>'+esc(it.titulo)+'</td><td>'+q+'</td><td class="'+(r?'':'tdvz')+'">'+sit(r,it.para==='troca')+'</td><td>'+(r?esc(r.por||'')+(r.mat?' · mat. '+esc(r.mat):'')+'<br><small>'+dh(r.em)+'</small>':VZ('—'))+'</td></tr>'}).join(''):'<tr><td colspan="6">Nada agendado para este plantão.</td></tr>')+'</table>';
    // 7.2 O que este plantão agendou para outros plantões: treinamentos/atividades criados enquanto o livro estava aberto + recados do item 5
    const ini=+new Date(livro.abre),fim=+new Date(livro.finalizado_em||livro.trava);
    const ag=(ctx.agenda||[]).filter(x=>{const t=+new Date(x.em);return t>=ini&&t<=fim});
    const rc=recados(ctx).filter(o=>o.l.id===livro.id&&!(trocaNova(o.l)&&o.r.para!=='outro'&&o.r.para!=='todos'));
    const E=[];
    ag.forEach(x=>{const tu=turnoDe(x.d,x.hi);E.push([TIPO[x.tipo]||x.tipo,esc(x.m||'—'),(tu?TT[tu.t]+' de '+dBR(tu.d):dBR(x.d))+' · '+esc((x.hi||'?')+' – '+(x.hf||'?'))+(x.l?' · '+esc(x.l):''),esc(x.por||'—')])});
    rc.forEach(({r,tipo})=>E.push([TIPO[tipo],esc(r.t),r.para==='todos'?'Todos os turnos':(r.equipe?'Time '+esc(nmT(r.equipe))+' · ':'')+(r.data?dBR(r.data)+' · '+(TT[r.turno]||''):'Próximo turno'),tipo==='inter'?'item 4 do livro':'item 5 do livro']));
    h+='<h3>7.2 O que este plantão agendou para outros plantões</h3><table class="t21" style="table-layout:fixed"><tr><th style="width:8mm">Nº</th><th style="width:22mm">Tipo</th><th>Item</th><th style="width:44mm">Para</th><th style="width:32mm">Agendado por</th></tr>'+(E.length?E.map((e,i)=>'<tr><td><b>'+z2(i+1)+'</b></td><td>'+e[0]+'</td><td>'+e[1]+'</td><td>'+e[2]+'</td><td>'+e[3]+'</td></tr>').join(''):'<tr><td colspan="5">Nada agendado para outros plantões.</td></tr>')+'</table>';
    return h};
})(typeof window!=='undefined'?window:this);
