/* Conteúdo do balão de ajuda · Protocolo Nacional (PNER) (12/12/2026). Envio vai só para o Magno (snier_ajuda_envia). */
window.SNIER_AJUDA={
  titulo:'Protocolo Nacional',
  ancora:'#pn-umenu',
  soAdm:false,
  envia:async function(texto){const s=await window.sb.auth.getSession();if(!s.data||!s.data.session)throw new Error('Entre com o seu e-mail e senha (o cadastro é gratuito) para enviar a sua dúvida.');
    const r=await window.sb.rpc('snier_ajuda_envia',{p_texto:texto,p_pagina:'Protocolo Nacional (PNER)'});if(r.error)throw new Error(r.error.message);return r.data},
  assuntos:[
  {id:'pner',t:'📘 O PNER',p:[
    {q:'O que é o PNER?',k:'pner protocolo nacional o que e',r:'<p>O <b>Protocolo Nacional de Emergência e Resgate (PNER)</b> reúne os protocolos do SNIER, escritos no padrão de estrutura da ABNT e feitos a partir das fontes de referência da área e dos manuais dos fabricantes.</p>'},
    {q:'Em quais referências o PNER se baseia?',k:'referencias fontes fundamentos ilcor nhtsa aaos',r:'<p>Veja a parte <b>Fundamentos do PNER</b>, no início da página. Em <b>Quem é quem</b> estão as instituições de referência, como ILCOR, NHTSA, NREMT, NEMSIS, NASEMSO, AAOS, ACS-COT e NAEMT, e o papel de cada uma.</p>'},
    {q:'Onde consigo uma versão impressa?',k:'impressa imprimir livro papel comprar versao impressa',r:'<p>A versão impressa <b>ainda não está disponível</b>. Em breve ela estará à disposição no site, mas <b>haverá custos</b>.</p>'}
  ]},
  {id:'ler',t:'🔐 Acesso e conta',p:[
    {q:'Como leio um protocolo completo?',k:'ler protocolo completo acesso login',r:'<p>Para ler um protocolo completo, é preciso <b>entrar com e-mail e senha</b>. O cadastro é gratuito.</p><p>Na lista de <b>Protocolos publicados</b>, escolha o protocolo. Se você ainda não entrou, a página pede o login.</p>'},
    {q:'Como crio a minha conta?',k:'criar conta cadastro cadastrar',r:'<ol><li>Clique em <b>Entrar / Criar conta</b>, no alto da página, e depois em <b>Criar conta</b>.</li><li>Escolha o tipo de cadastro (<b>Profissional do resgate</b> ou <b>Fabricante / representante</b>) e preencha os dados.</li><li>Abra o e-mail do SNIER e clique no link para confirmar.</li><li>Você volta para a página e cria a sua senha.</li></ol>'},
    {q:'Não recebi o e-mail de confirmação',k:'email confirmacao nao chegou spam',r:'<p>Procure também na pasta de <b>spam</b> (lixo eletrônico). O e-mail vem do SNIER, com o link de confirmação.</p>'},
    {q:'Esqueci a minha senha',k:'senha esqueci recuperar trocar',r:'<p>Em <b>Entrar / Criar conta</b>, clique em <b>Esqueci minha senha</b> e siga o e-mail que você vai receber para criar uma senha nova.</p>'},
    {q:'Como saio da minha conta?',k:'sair logout',r:'<p>Clique no seu nome (<b>Conectado</b>), no alto à direita, e depois em <b>Sair</b>.</p>'}
  ]}
  ]
};
