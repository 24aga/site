/* 24AGÁ — conexão com o Supabase (REST). Sem configuração, o site funciona só como demonstração. */
const CFG = window.CFG || {};
const sbOn = () => !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
async function sbInsert(table, row) {
  const r = await fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + table, {
    method:'POST',
    headers:{ apikey:CFG.SUPABASE_ANON_KEY, Authorization:'Bearer ' + CFG.SUPABASE_ANON_KEY, 'Content-Type':'application/json', Prefer:'return=minimal' },
    body:JSON.stringify(row),
  });
  return { ok:r.ok, status:r.status };
}
async function saveLead(lead) {
  // veio pelo link de um parceiro (24aga.com.br/?parceiro=CODIGO): o contato fica marcado para ele
  let pc = ''; try { pc = localStorage.getItem('24h.parceiro') || ''; } catch (e) {}
  if (sbOn()) {
    // grava pelo servidor (com limite anti-robô), não mais direto na tabela
    try {
      const r = await fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/functions/v1/api/lead', {
        method:'POST', headers:{ 'Content-Type':'application/json' },
        body:JSON.stringify(Object.assign({}, lead, pc ? { partner_code: pc } : {})),
      });
      return { ok:r.ok, status:r.status };
    } catch (e) { return { ok:false }; }
  }
  if (CFG.WHATSAPP) return { ok:true, viaWhats:true };
  return { ok:false, notConfigured:true };
}
