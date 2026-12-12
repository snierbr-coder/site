/* Conteúdo do balão de ajuda · Gestão de Recursos Materiais (12/12/2026). adm:true = só o Administrativo vê. */
window.SNIER_AJUDA={
  titulo:'Recursos Materiais',
  ancora:'#usr',
  soAdm:false,
  ehAdm:function(){return window.SNIER_NIVEL!=='bombeiro'},
  envia:async function(texto){const ab=document.querySelector('#abas button[aria-selected="true"]');
    const r=await window.sb.rpc('bg_ajuda_envia',{p_texto:texto,p_pagina:'Gestão de Recursos Materiais'+(ab?' › '+ab.textContent.trim():'')});if(r.error)throw new Error(r.error.message);return r.data},
  assuntos:[
  {id:'ck',t:'✅ Checklists',p:[
    {q:'O que esta página mostra?',k:'pagina mostra o que e checklist',r:'<p>Mostra os checklists que os bombeiros enviam pelo aplicativo <b>Checklist BG</b>: data, equipamento, quem fez, o resultado, a duração e as fotos.</p><p>Os checklists são feitos <b>no aplicativo</b>. Aqui você só consulta o que foi enviado. Envios de teste e anulados não aparecem.</p>'},
    {q:'Como vejo os checklists de hoje?',k:'hoje situacao inspecoes de hoje',r:'<p>Clique em <b>Inspeções de hoje</b>, no alto da página: abre a <b>Situação hoje</b> de cada equipamento.</p><p>Na lista, você também pode usar o filtro de período <b>Hoje</b>.</p>'},
    {q:'Como filtro por dia, mês ou equipamento?',k:'filtro filtrar data mes periodo coluna limpar',r:'<ol><li>Na barra de cima, escolha o período: <b>Todos</b>, <b>Hoje</b> ou <b>Ontem</b>, ou preencha <b>de</b> e <b>até</b>, ou escolha o <b>Mês</b> e o <b>Ano</b>. Dá para escolher também o <b>Bombeiro</b> e procurar uma palavra no campo <b>Buscar palavra</b> (ex.: Bunker, Rádio, pendente).</li><li>Para filtrar por uma coluna (equipamento, bombeiro etc.), clique no <b>título da coluna</b> e marque o que quer ver.</li><li>Para voltar a ver tudo, clique em <b>Limpar filtros</b>.</li></ol>'},
    {q:'O que significam 🟡 e 🔴 na lista?',k:'amarelo vermelho problema itens cores',r:'<p>A linha com 🟡 ou 🔴 tem itens com problema no checklist. <b>Clique na linha</b> para ver quais itens.</p>'},
    {q:'Por que a duração aparece em vermelho?',k:'duracao vermelho rapido tempo',r:'<p>Duração em vermelho quer dizer que o checklist foi <b>muito rápido</b>: menos de 3 segundos por item.</p>'},
    {q:'O que é a linha com ✗ (checklist não realizado)?',k:'nao realizado faltou prazo x',r:'<p>Passado o prazo de cada turno (T07 até 9h, T10 até 12h, T19 até 21h), o checklist que <b>não foi feito</b> entra na lista com ✗.</p>'},
    {q:'Como vejo a foto maior?',k:'foto ampliar girar',r:'<p>Clique na foto: ela abre grande. Use <b>↻ Girar</b> se estiver de lado e <b>Fechar ✕</b> para voltar.</p>'},
    {q:'Os dados estão desatualizados. O que faço?',k:'atualizar dados novos recarregar',r:'<p>Clique em <b>Atualizar dados</b>, no alto da página, para buscar os envios mais novos.</p>'},
    {q:'O que são os totais no alto da lista?',k:'total itens tempo gasto',r:'<p>Mostram, para os filtros escolhidos, o <b>total de checklists realizados</b>, o <b>total de itens inspecionados</b> e o <b>tempo gasto</b> com checklists.</p>'}
  ]},
  {id:'graf',t:'📊 Gráficos clientes',p:[
    {q:'O que é a aba Gráficos clientes?',k:'graficos clientes',r:'<p>Reúne os <b>gráficos das inspeções</b> preparados para mostrar aos clientes. Clique na aba <b>Gráficos clientes</b> na barra de cima.</p>'}
  ]},
  {id:'diario',t:'📒 Diário de bordo',adm:true,p:[
    {q:'O que é o Diário de bordo?',adm:true,k:'diario de bordo agente registro mensagens relatorios emails',r:'<p>Mostra tudo o que o agente fez, recebeu e decidiu. Ele tem 4 partes: <b>Registro</b>, <b>Mensagens</b>, <b>Relatórios ao supervisor</b> e <b>E-mails</b>.</p>'}
  ]},
  {id:'conta',t:'👤 Minha conta',p:[
    {q:'Como saio da minha conta?',k:'sair logout trocar conta',r:'<p>Clique no seu nome (<b>Logado como</b>), no alto à direita, e depois em <b>Sair</b>.</p>'}
  ]}
  ]
};
