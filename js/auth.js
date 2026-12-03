// SNIER – conexão com o Supabase (login por pessoa).
// A chave "publishable" é pública por natureza: quem protege os dados são as regras (RLS) do banco.
(function(){
  const SB_URL='https://jesngbkgnrfeppnvtbtz.supabase.co';
  const SB_KEY='sb_publishable_SZCXxZHKd4q7GwytuygGqg_u9dc_5GE';
  window.sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
  window.snierSair=async function(){try{await window.sb.auth.signOut()}catch(e){}location.href='/entrar/'};
})();
