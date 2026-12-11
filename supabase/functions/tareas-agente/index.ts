// Agente de la app de Tareas y Roadmap: reenvía la conversación a la API de Claude.
// La clave vive SOLO aquí, como secreto ANTHROPIC_API_KEY. Solo responde a los socios
// (miembros de plan_miembros), verificado con el JWT de quien llama.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const auth = req.headers.get('Authorization') || '';
  const url = Deno.env.get('SUPABASE_URL')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  // ¿Es socio?
  const m = await fetch(`${url}/rest/v1/rpc/plan_es_miembro`, { method: 'POST', headers: { apikey: anon, Authorization: auth, 'Content-Type': 'application/json' }, body: '{}' });
  if (!m.ok || (await m.json()) !== true) return json({ error: 'Solo los socios pueden usar el agente.' }, 403);
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) return json({ error: 'Falta la clave de Claude: agrégala en Supabase como secreto ANTHROPIC_API_KEY.' }, 503);
  let b: any;
  try { b = await req.json(); } catch { return json({ error: 'Pedido inválido' }, 400); }
  const system = String(b.system || '').slice(0, 12000);
  const messages = Array.isArray(b.messages) ? b.messages.slice(-40) : [];
  const tools = Array.isArray(b.tools) ? b.tools.slice(0, 12) : [];
  if (!messages.length) return json({ error: 'Sin mensajes' }, 400);
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: Deno.env.get('CLAUDE_MODEL') || 'claude-sonnet-5-5', max_tokens: 1500, system, messages, ...(tools.length ? { tools } : {}) }),
  });
  const data = await r.json();
  if (!r.ok) return json({ error: data?.error?.message || 'Error de la API de Claude' }, 502);
  return json({ content: data.content, stop_reason: data.stop_reason });
});
