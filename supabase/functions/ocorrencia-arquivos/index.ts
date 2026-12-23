// SNIER · Edge Function "ocorrencia-arquivos" (23/12/2026, Magno · Bastão nº 8, etapa 2)
// Recebe do receptor do APP (Apps Script) os arquivos da ficha de ocorrência do celular, um por vez:
// áudio, foto, rosto ou assinatura. Guarda na pasta privada bg-ocorrencias e registra em bg_ocorrencia_arquivos.
// Áudio é transcrito na hora pelo Google Speech-to-Text v2 (pt-BR). Se a transcrição falhar, o arquivo fica
// "pendente"/"erro" e pode ser refeito com {"acao":"transcrever"} (até 3 tentativas).
// Segurança: a chave é a mesma da porta bg_ocorrencia_do_app (bg_config 'chave_app'). Sem chave certa = 401.
// Segredo GOOGLE_STT_SA = JSON da conta de serviço snier-transcricao (projeto snier-transcricao). Nunca no código.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const PASTA = "bg-ocorrencias";
const MAX = 10 * 1024 * 1024;
const TIPOS = ["audio", "foto", "rosto", "assinatura"];
const EXT: Record<string, string> = {
  "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac",
  "audio/mpeg": "mp3", "audio/wav": "wav", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
};
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const resp = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CORS });

// ---------- Google: token da conta de serviço (JWT RS256) ----------
let TOKEN: { v: string; ate: number } | null = null;
const b64url = (b: Uint8Array | string) => {
  const s = typeof b === "string" ? btoa(unescape(encodeURIComponent(b))) : btoa(Array.from(b, (c) => String.fromCharCode(c)).join(""));
  return s.replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
};
function paraB64(b: Uint8Array) { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); }
async function googleToken(sa: any) {
  if (TOKEN && TOKEN.ate > Date.now() + 60000) return TOKEN.v;
  const agora = Math.floor(Date.now() / 1000);
  const h = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const c = b64url(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/cloud-platform", aud: "https://oauth2.googleapis.com/token", iat: agora, exp: agora + 3600 }));
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (x) => x.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(h + "." + c)));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: h + "." + c + "." + b64url(sig) }) });
  const j = await r.json();
  if (!j.access_token) throw new Error("google token: " + (j.error_description || j.error || r.status));
  TOKEN = { v: j.access_token, ate: Date.now() + (j.expires_in || 3600) * 1000 };
  return TOKEN.v;
}
async function transcrever(b64: string): Promise<string> {
  const sa = JSON.parse(Deno.env.get("GOOGLE_STT_SA") || "{}");
  if (!sa.client_email) throw new Error("segredo GOOGLE_STT_SA ausente");
  const t = await googleToken(sa);
  const url = `https://speech.googleapis.com/v2/projects/${sa.project_id}/locations/global/recognizers/_:recognize`;
  const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" },
    body: JSON.stringify({ config: { autoDecodingConfig: {}, languageCodes: ["pt-BR"], model: "long", features: { enableAutomaticPunctuation: true } }, content: b64 }) });
  const j = await r.json();
  if (!r.ok) throw new Error("google " + r.status + ": " + (j.error?.message || JSON.stringify(j).slice(0, 300)));
  return (j.results || []).map((x: any) => x.alternatives?.[0]?.transcript || "").join(" ").replace(/\s+/g, " ").trim();
}

async function chaveOk(ch: string) {
  if (!ch) return false;
  const { data } = await sb.from("bg_config").select("valor").eq("chave", "chave_app").maybeSingle();
  return !!data && data.valor === ch;
}

async function transcreveLinha(id: number, b64?: string) {
  const { data: a } = await sb.from("bg_ocorrencia_arquivos").select("*").eq("id", id).single();
  if (!a || a.tipo !== "audio") return a;
  try {
    if (!b64) {
      const { data: f, error } = await sb.storage.from(PASTA).download(a.caminho);
      if (error || !f) throw new Error("arquivo não encontrado na pasta");
      b64 = paraB64(new Uint8Array(await f.arrayBuffer()));
    }
    const txt = await transcrever(b64);
    const { data } = await sb.from("bg_ocorrencia_arquivos").update({ transcricao_status: "ok", texto_original: txt, transcricao_tentativas: (a.transcricao_tentativas || 0) + 1 }).eq("id", id).select().single();
    return data;
  } catch (e) {
    const { data } = await sb.from("bg_ocorrencia_arquivos").update({ transcricao_status: "erro", texto_original: null, transcricao_tentativas: (a.transcricao_tentativas || 0) + 1 }).eq("id", id).select().single();
    console.error("transcricao", id, String(e));
    return { ...data, erro_transcricao: String(e) };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return resp({ ok: false, erro: "use POST" }, 405);
  let b: any;
  try { b = await req.json(); } catch { return resp({ ok: false, erro: "json invalido" }, 400); }
  if (!(await chaveOk(String(b.chave || "")))) return resp({ ok: false, erro: "acesso negado" }, 401);

  // Refazer transcrições pendentes ou com erro (até 3 tentativas cada, 10 por vez).
  if (b.acao === "transcrever") {
    const { data: L } = await sb.from("bg_ocorrencia_arquivos").select("id").eq("tipo", "audio").in("transcricao_status", ["pendente", "erro"]).lt("transcricao_tentativas", 3).order("id").limit(10);
    const out = [];
    for (const x of L || []) { const r = await transcreveLinha(x.id); out.push({ id: x.id, status: r?.transcricao_status }); }
    return resp({ ok: true, feitos: out });
  }

  if (b.acao !== "arquivo") return resp({ ok: false, erro: "acao desconhecida (use arquivo ou transcrever)" }, 400);
  const a = b.arquivo || {};
  const idApp = String(a.id_app || "").trim();
  const tipo = String(a.tipo || "");
  const mime = String(a.mime || "").toLowerCase().split(";")[0];
  if (!idApp) return resp({ ok: false, erro: "arquivo.id_app obrigatorio" }, 400);
  if (!TIPOS.includes(tipo)) return resp({ ok: false, erro: "arquivo.tipo deve ser audio, foto, rosto ou assinatura" }, 400);
  if (!EXT[mime]) return resp({ ok: false, erro: "formato nao aceito: " + mime }, 400);
  if (tipo === "audio" ? !mime.startsWith("audio/") : !mime.startsWith("image/")) return resp({ ok: false, erro: "formato nao combina com o tipo" }, 400);

  // Ficha: pelo id do banco ou pelo id_app da ficha.
  let q = sb.from("bg_ocorrencias").select("id, codigo, status");
  q = b.ocorrencia_id ? q.eq("id", b.ocorrencia_id) : q.eq("id_app", String(b.ficha_id_app || ""));
  const { data: oc } = await q.maybeSingle();
  if (!oc) return resp({ ok: false, erro: "ficha nao encontrada (envie a ficha antes dos arquivos)" }, 404);

  // Repetido: devolve o que já existe (não duplica).
  const { data: ja } = await sb.from("bg_ocorrencia_arquivos").select("id, transcricao_status, texto_original").eq("id_app", idApp).maybeSingle();
  if (ja) return resp({ ok: true, repetido: true, arquivo_id: ja.id, codigo: oc.codigo, transcricao_status: ja.transcricao_status, texto: ja.texto_original });
  if (oc.status === "finalizada") return resp({ ok: false, erro: "ficha ja fechada no site: nao recebe arquivos novos" }, 409);

  const b64 = String(a.base64 || "").replace(/^data:[^,]+,/, "").replace(/\s+/g, "");
  let bytes: Uint8Array;
  try { bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); } catch { return resp({ ok: false, erro: "base64 invalido" }, 400); }
  if (!bytes.length) return resp({ ok: false, erro: "arquivo vazio" }, 400);
  if (bytes.length > MAX) return resp({ ok: false, erro: "arquivo maior que 10 MB" }, 413);

  const nome = idApp.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80);
  const caminho = `${oc.id}/${tipo}/${nome}.${EXT[mime]}`;
  const up = await sb.storage.from(PASTA).upload(caminho, bytes, { contentType: mime, upsert: true });
  if (up.error) return resp({ ok: false, erro: "falha ao guardar: " + up.error.message }, 500);

  const { data: lin, error } = await sb.from("bg_ocorrencia_arquivos").insert({
    ocorrencia_id: oc.id, id_app: idApp, tipo, ref: a.ref ? String(a.ref).slice(0, 120) : null, caminho, mime, bytes: bytes.length,
    duracao_s: a.duracao_s ?? null, transcricao_status: tipo === "audio" ? "pendente" : "nao_se_aplica",
  }).select().single();
  if (error) return resp({ ok: false, erro: "falha ao registrar: " + error.message }, 500);

  let r: any = lin;
  if (tipo === "audio") r = await transcreveLinha(lin.id, b64);
  return resp({ ok: true, repetido: false, arquivo_id: lin.id, codigo: oc.codigo, transcricao_status: r?.transcricao_status, texto: r?.texto_original ?? null });
});
