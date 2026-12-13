/* Conteúdo do balão de ajuda · AVNER (12/12/2026). Envio vai só para o Magno (snier_ajuda_envia), como no Protocolo Nacional. */
window.SNIER_AJUDA={
  titulo:'AVNER',
  ancora:'#av-umenu',
  soAdm:false,
  envia:async function(texto){const s=await window.sb.auth.getSession();if(!s.data||!s.data.session)throw new Error('Entre com o seu e-mail e senha (botão Entrar, no alto da página) para enviar a sua dúvida.');
    const r=await window.sb.rpc('snier_ajuda_envia',{p_texto:texto,p_pagina:'AVNER'});if(r.error)throw new Error(r.error.message);return r.data},
  assuntos:[
  {id:'avner',t:'🎓 A AVNER',p:[
    {q:'O que é a AVNER?',k:'avner o que e avaliacao nacional',r:'<p>A <b>AVNER (Avaliação Nacional de Emergência e Resgate)</b> é a parte do SNIER que confere se um certificado é verdadeiro e, em breve, vai aplicar provas que validam o profissional.</p>'},
    {q:'Quando começam as provas?',k:'provas quando comecam skills pratica teorica',r:'<p>As provas ainda <b>não estão disponíveis</b>. Veja a aba <b>Provas</b> para saber o que vai ter. Quando abrirem, o aviso aparece nesta página.</p>'}
  ]},
  {id:'ver',t:'🔎 Verificação de certificado',p:[
    {q:'Como confiro se um certificado é verdadeiro?',k:'conferir verificar certificado verdadeiro autentico',r:'<ol><li>Aponte a câmera do celular para o <b>QR</b> do certificado. A página abre e confere sozinha.</li><li>Se não tiver QR, digite o <b>código de verificação</b> impresso no certificado e clique em <b>Verificar</b>.</li><li>O resultado aparece na hora.</li></ol>'},
    {q:'Onde fica o código de verificação?',k:'codigo onde fica impresso qr',r:'<p>O código fica impresso no certificado, perto do <b>QR</b>.</p>'},
    {q:'O que quer dizer cada situação?',k:'situacao valido vencido cancelado nao encontrado',r:'<ul><li><b>Válido</b>: o certificado está registrado no SNIER e dentro da validade.</li><li><b>Vencido</b>: está registrado, mas a validade já passou.</li><li><b>Cancelado</b>: foi cancelado pela instituição que o emitiu.</li><li><b>Não encontrado</b>: o código não existe no SNIER. Confira se digitou certo.</li></ul>'},
    {q:'Por que o CPF aparece escondido?',k:'cpf escondido mascarado lgpd privacidade',r:'<p>Para proteger os dados pessoais, como pede a <b>LGPD</b>. Aparecem só alguns números do CPF, o suficiente para conferir com o documento da pessoa.</p>'},
    {q:'A consulta diz que está em implantação',k:'implantacao nao funciona consulta erro',r:'<p>A consulta on-line entra em funcionamento junto com os <b>primeiros certificados com QR</b>. Até lá, em caso de dúvida, fale com a instituição que emitiu o certificado.</p>'}
  ]}
  ]
};
