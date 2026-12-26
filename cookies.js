/* 24AGÁ · aviso de cookies (LGPD): Aceitar ou Recusar. Recusar desliga a medição de anúncios (Pixel da Meta) neste aparelho. */
(function () {
  var ch = null; try { ch = localStorage.getItem('24h.cookies'); } catch (e) {}
  if (ch === 'nao') { try { window.fbq && fbq('consent', 'revoke'); } catch (e) {} }
  if (ch === 'ok' || ch === 'nao') return;
  function show() {
    if (document.getElementById('ck24')) return;
    var st = document.createElement('style');
    st.textContent = '#ck24{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:75;max-width:460px;background:#05070D;color:#EEF2FA;border:1px solid #1C2438;border-radius:14px;padding:14px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;box-shadow:0 16px 40px rgba(0,0,0,.35);font:14px/1.45 Inter,system-ui,sans-serif}#ck24 span{flex:1 1 220px}#ck24 a{color:#4ADE80}#ck24 .b{display:flex;gap:8px}#ck24 button{border:0;border-radius:10px;padding:10px 16px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}#ck24 .ok{background:#22C55E;color:#fff}#ck24 .no{background:transparent;color:#EEF2FA;border:1px solid #2A3550}';
    document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'ck24'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<span>Usamos cookies para melhorar sua experiência e medir nossos anúncios. Saiba mais na <a href="/privacidade.html">Política de Privacidade</a>.</span><div class="b"><button type="button" class="no">Recusar</button><button type="button" class="ok">Aceitar</button></div>';
    /* versão curta: só na página que define window.CK24_CURTO (hoje, a Partners) */
    if (window.CK24_CURTO) { d.className = 'curto'; d.querySelector('span').innerHTML = 'Usamos cookies para medir anúncios. <a href="/privacidade.html">Privacidade</a>'; }
    d.querySelector('.ok').onclick = function () { try { localStorage.setItem('24h.cookies', 'ok'); } catch (e) {} try { window.fbq && fbq('consent', 'grant'); } catch (e) {} d.remove(); };
    d.querySelector('.no').onclick = function () { try { localStorage.setItem('24h.cookies', 'nao'); } catch (e) {} try { window.fbq && fbq('consent', 'revoke'); } catch (e) {} d.remove(); };
    document.body.appendChild(d);
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
