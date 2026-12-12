/* Conteúdo do balão de ajuda · Gestão dos Times de Resgate (12/12/2026)
   adm:true = só o Administrativo vê. Para acrescentar: uma linha {q:'pergunta', r:'resposta em HTML', k:'palavras para a busca'}. */
window.SNIER_AJUDA={
  titulo:'Times de Resgate',
  ancora:'#quemNivel',
  soAdm:false, // 12/12/2026 10h50: liberado aos bombeiros (Magno aprovou os textos)
  envia:async function(texto){const aba=document.querySelector('.tabs.sub button.on, .tabs button.on'),sub=document.querySelector('#subtabs button.on'),pr=document.querySelector('.tabs:not(.sub) button.on');
    const pag='Gestão dos Times de Resgate'+(pr?' › '+pr.textContent.trim():'')+(sub&&pr&&pr.id==='tPass'?' › '+sub.textContent.trim():'');
    const r=await window.sb.rpc('bg_ajuda_envia',{p_texto:texto,p_pagina:pag});if(r.error)throw new Error(r.error.message);return r.data},
  ehAdm:function(){const n=document.getElementById('quemNivel');return !!n&&/administra/i.test(n.textContent)},
  assuntos:[
  {id:'livro',t:'📖 Livro de passagem de plantão',p:[
    {q:'Como abro o livro do meu turno?',k:'abrir novo começar',r:'<p>O livro abre <b>1 hora antes</b> do turno (diurno às 6h, noturno às 18h).</p><ol><li>Entre em <b>Passagem de plantão › Livro</b>.</li><li>No canto esquerdo da barra de cima, clique no botão laranja <b>📖 Abrir o livro</b>.</li></ol><p>O livro já nasce com o time e os nomes da escala. Se ele já estiver aberto, o botão amarelo <b>📖 Time … · Livro aberto</b> leva direto a ele.</p>'},
    {q:'Como acho o livro de outro turno?',k:'procurar outro dia data anterior antigo filtro',r:'<ol><li>Em <b>Passagem de plantão › Livro</b>, use a barra de cima.</li><li>Escolha a <b>Data</b> (só aparecem as datas que têm livro, da mais nova para a mais antiga).</li><li>Se quiser, escolha também o <b>Turno</b> e o <b>Time</b>.</li><li>Na lista comprida ao lado, escolha o livro. Ele aparece embaixo.</li></ol><p>A bolinha mostra a situação: 🟡 aberto, 🟢 fechado e assinado, 🔴 fechado sem assinatura, 🔓 liberado.</p>'},
    {q:'Até quando posso editar o livro?',k:'editar prazo trava horario fechar',r:'<p>Enquanto o livro está <b>aberto</b> (🟡), qualquer bombeiro da BG pode editar tudo.</p><p>Ele <b>trava sozinho</b> quando as duas pessoas assinam, ou 1 hora depois do fim do turno (20h no diurno, 8h no noturno). O retângulo verde no alto do livro mostra até que horas dá para editar.</p>'},
    {q:'Errei num livro fechado. Como corrijo?',k:'corrigir erro fechado liberar edicao travado',r:'<p>Livro fechado <b>ninguém edita</b>. Peça ao administrativo para liberar a edição.</p><p>Ele escolhe por quanto tempo o livro fica liberado. Nesse período dá para corrigir, e depois o livro trava de novo sozinho.</p>'},
    {q:'Como libero a edição de um livro fechado?',adm:true,k:'liberar edicao travar administrativo',r:'<ol><li>Abra o livro fechado.</li><li>No retângulo de status, clique em <b>🔓 Edição</b>.</li><li>Escolha <b>de</b> e <b>até</b> quando fica liberado e clique em <b>Liberar</b>.</li></ol><p>Para trancar antes do fim, use <b>🔒 Travar agora</b>. Tudo fica registrado no logbook.</p>'},
    {q:'Como registro troca, folga ou atestado (1.1 a 1.4)?',k:'troca folga atestado substituto cobertura registrar',r:'<ol><li>Na linha do item, clique em <b>＋ Registrar troca</b> (ou folga, ou atestado).</li><li>Escolha o bombeiro do turno e quem entra no lugar dele.</li><li>Clique em <b>Registrar</b>.</li></ol><p>Se a pessoa é de outro posto e não está na lista, use <b>＋ Novo bombeiro</b> (nome completo, matrícula, e-mail e telefone). Ela fica guardada para as próximas vezes.</p>'},
    {q:'Como marco um bombeiro extra (1.2)?',k:'extra a mais reforco',r:'<ol><li>No item 1.2, clique em <b>＋ Marcar extra</b>.</li><li>Marque os nomes de quem está a mais neste plantão (quem já está no turno aparece riscado).</li><li>Na linha de cada um, escreva o <b>motivo</b> (ex.: extra a pedido do shopping).</li></ol>'},
    {q:'Como insiro uma atividade realizada (2.1)?',k:'atividade inserir adicionar realizada grade',r:'<ol><li>No item 2.1, clique em <b>＋ Adicionar</b>.</li><li>Preencha a data, a hora de início e de fim, o local, a atividade e o nº de bombeiros.</li><li>Se quiser, clique em <b>Observações</b>: abre uma janela grande para escrever. Clique em <b>✔ Fechar</b> quando terminar.</li><li>Clique em <b>＋ Inserir</b>.</li></ol><p>A atividade vai para a grade, em ordem de data e hora, e o total de horas é somado embaixo.</p>'},
    {q:'Como registro um treinamento realizado (3)?',k:'treinamento materia inserir',r:'<p>É igual à atividade: no item 3, clique em <b>＋ Adicionar</b>, preencha a data, as horas, o local, a matéria e, se quiser, as observações. Depois clique em <b>＋ Inserir</b>.</p>'},
    {q:'Como corrijo ou apago linhas da grade?',k:'editar apagar excluir corrigir lapis quadradinho marcar',r:'<ol><li>Marque o <b>quadradinho</b> no fim de cada linha que quer mudar. O quadradinho do cabeçalho marca todas.</li><li>Para corrigir, clique no <b>✏️</b> do título: abre um retângulo para cada linha marcada. Depois, <b>Salvar alterações</b>.</li><li>Para apagar, clique no <b>✕</b> do título e confirme.</li></ol>'},
    {q:'O texto da grade aparece cortado (…). Como leio tudo?',k:'cortado reticencias ler texto inteiro',r:'<p>Pare o mouse em cima do texto: aparece ele inteiro.</p>'},
    {q:'Como mando um recado para outro turno ou para todos?',k:'recado assunto orientacao mensagem todos os turnos outro turno',r:'<ol><li>No item <b>5 · Assuntos e orientações</b>, clique em <b>＋ Adicionar</b>.</li><li>Escreva o assunto.</li><li>Escolha para quem: <b>Para o próximo turno</b>, <b>Para outro turno</b> (escolha o time e o plantão) ou <b>Para todos os turnos</b>.</li><li>Clique em <b>💾 Salvar assunto</b>.</li></ol><p>O recado aparece na <b>Agenda do turno</b> de quem vai receber.</p>'},
    {q:'Como registro uma intercorrência (4)?',k:'intercorrencia ocorrencia problema',r:'<p>No item <b>4 · Intercorrências</b>, clique em <b>＋ Adicionar</b>, descreva o que aconteceu, escolha para quem vai (próximo turno, outro turno ou todos os turnos) e clique em <b>💾 Salvar intercorrência</b>.</p>'},
    {q:'O que é o botão "Passado na troca"?',k:'passado na troca checagem',r:'<p>Nos itens 4 e 5, o que é para a troca de turno tem o botão <b>☐ Passado na troca</b>. Clique nele quando o assunto for passado para quem assume. Ele fica verde e mostra quem marcou e quando.</p>'},
    {q:'Preciso clicar em Salvar?',k:'salvar gravar perdi',r:'<p>Não precisa: o livro grava sozinho a cada mudança. O botão <b>💾 Salvar</b> de cada parte serve para garantir na hora, se você quiser.</p>'},
    {q:'Como assino e fecho o livro?',k:'assinar assinatura fechar senha',r:'<ol><li>No fim do livro, quem <b>passa</b> e quem <b>assume</b> o plantão assinam, cada um no seu quadro.</li><li>Escolha o seu nome e digite a <b>senha do app</b>.</li><li>Clique em <b>✔ Assinar e fechar o livro</b>.</li></ol><p>Com as duas assinaturas, o livro trava. Ele só fecha se a <b>Agenda do turno</b> estiver toda respondida. Depois de 5 senhas erradas, a assinatura fica bloqueada por 15 minutos.</p>'},
    {q:'Como tiro o PDF do livro?',k:'pdf imprimir exportar qr code',r:'<p>Depois das duas assinaturas, aparece no fim do livro o botão <b>⤓ Exportar PDF</b>. O PDF sai com as assinaturas e um QR Code de conferência.</p>'}
  ]},
  {id:'agenda',t:'📋 Agenda do turno',p:[
    {q:'O que aparece na Agenda do turno?',k:'agenda o que e',r:'<p>Só o que é para <b>este plantão</b>: os treinamentos e as atividades agendados para ele, e os assuntos e orientações enviados a ele pelo livro (item 5).</p>'},
    {q:'Como respondo os itens da agenda?',k:'responder sim nao cancelado reagendar',r:'<ol><li>Em cada item, clique em <b>Sim</b>, <b>Não</b> ou <b>Cancelado</b>.</li><li>Se marcar <b>Não</b>, reagende logo abaixo (nova data e horário, ou outro plantão).</li></ol><p>Para trocar uma resposta, use o botão <b>Mudar</b>.</p>'},
    {q:'Como agendo um treinamento ou uma atividade?',k:'agendar marcar futuro treinamento atividade',r:'<ol><li>Na Agenda do turno, clique em <b>＋ Treinamento agendado</b> ou <b>＋ Atividade agendada</b>.</li><li>Preencha a data, a hora de início e de fim, o local e a matéria ou atividade. O turno aparece sozinho.</li><li>Clique em <b>💾 Salvar</b>.</li></ol><p>O agendado aparece no <b>Calendário</b> e na Agenda do turno daquele plantão.</p>'},
    {q:'Por que não consigo fechar o livro?',k:'nao fecha assinar bloqueado pendente',r:'<p>A agenda do plantão ainda tem item <b>sem resposta</b>, ou marcado <b>Não</b> sem reagendar. Responda tudo na aba <b>Agenda do turno</b> e depois assine o livro.</p>'}
  ]},
  {id:'cal',t:'📅 Calendário',p:[
    {q:'Como vejo o que está agendado nos próximos dias?',k:'calendario mes proximos agendados cores',r:'<ol><li>Abra <b>Passagem de plantão › Calendário</b>.</li><li>Use <b>‹</b> e <b>›</b> para mudar de mês.</li><li>Clique num item para ver os detalhes.</li></ol><p>As cores mostram a situação: agendado (aguardando resposta), feito com o livro assinado, não feito e reagendado, sem resposta (o livro fechou) e cancelado.</p>'}
  ]},
  {id:'prog',t:'🗂 Programação de atividades',p:[
    {q:'O que é a Programação de atividades?',k:'programacao postos grade funcao janta almoco',r:'<p>É a grade do plantão: em qual <b>posto</b> cada bombeiro fica em cada hora, a <b>função</b> de cada um (operador, base), o horário da <b>janta ou do almoço</b> e as <b>atividades</b> de cada bombeiro.</p><p>Ela é montada na aba <b>Programação de atividades</b> e aparece no item 2 do livro. No livro, o botão <b>✏️ Abrir a aba Programação de atividades</b> leva até ela.</p>'},
    {q:'Como mando a programação pelo WhatsApp?',k:'whatsapp imagem pdf programacao',r:'<p>Na aba <b>Programação de atividades</b>, use <b>Gerar imagem / WhatsApp</b> para fazer a imagem, ou <b>Gerar PDF</b>.</p>'}
  ]},
  {id:'escala',t:'🗓 Escala',p:[
    {q:'Como vejo a minha escala?',k:'escala plantao mes proximo',r:'<p>Abra a aba <b>Escala</b>. Ali estão a <b>Escala atual</b> (este mês) e a <b>Próxima escala</b>.</p><p>O bombeiro só consulta: quem altera a escala é o administrativo.</p>'},
    {q:'Como tiro a escala em PDF?',k:'pdf imprimir escala',r:'<p>Na aba <b>Escala</b>, use o botão de PDF da escala do mês (para o bombeiro, a opção <b>Só a escala</b>).</p>'},
    {q:'O que mais o administrativo vê na Escala?',adm:true,k:'escalas antigas ferias ausencias relatorio versoes logbook',r:'<p>O administrativo vê também as <b>Escalas antigas</b>, as férias e as ausências, o relatório, as versões e o logbook, e tem os 3 tipos de PDF.</p>'}
  ]},
  {id:'bomb',t:'👥 Bombeiros',adm:true,p:[
    {q:'Como incluo um bombeiro novo?',adm:true,k:'incluir cadastrar novo bombeiro',r:'<p>Na aba <b>Bombeiros</b>, clique em <b>+ Incluir bombeiro</b> e preencha os dados.</p>'},
    {q:'Como tiro a lista de funcionários e os crachás?',adm:true,k:'lista funcionarios cracha pdf',r:'<p>Na aba <b>Bombeiros</b>, clique em <b>⤓ Lista de funcionários (PDF)</b>: sai a lista dos ativos e, em seguida, os crachás.</p>'},
    {q:'Como vejo os bombeiros desativados?',adm:true,k:'desativados inativos',r:'<p>Na aba <b>Bombeiros</b>, marque <b>Mostrar desativados</b>.</p>'}
  ]},
  {id:'cert',t:'🎓 Gestão de certificados',adm:true,p:[
    {q:'O que mostra a Gestão de certificados?',adm:true,k:'certificados vencimento ead curso',r:'<p>Mostra os certificados de cada bombeiro e quando vencem. A sub-aba <b>EAD</b> mostra o andamento dos cursos no EAD da Escola de Heróis, atualizado todo dia às 5h.</p>'}
  ]}
  ]
};
