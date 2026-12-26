/* 24AGÁ · operação comercial (Roity) — Pixel da Meta + Conversions API com deduplicação.
   Só na página comercial da 24AGÁ. Cada evento sai no navegador (fbq) e no servidor (/api/com) com o MESMO eventID,
   assim a Meta conta uma vez só. Purchase NÃO sai daqui: só o servidor manda, depois que o pagamento é confirmado.
   Guarda UTM, fbclid, _fbc e _fbp, e põe um código curto no texto do WhatsApp para ligar a visita à conversa. */
(function () {
  var PIXEL = '1773671088100425';
  var API = 'https://eqfrpmahzvrzzjrcsvbk.supabase.co/functions/v1/api/com';
  var K = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function rnd(n, abc) { var s = '', a = abc || 'abcdefghijklmnopqrstuvwxyz0123456789'; var c = window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint8Array(n)) : null; for (var i = 0; i < n; i++) s += a[(c ? c[i] : Math.floor(Math.random() * 256)) % a.length]; return s; }
  var vid = ls('24h.vid'); if (!vid || vid.length < 8) { vid = 'v' + Date.now().toString(36) + rnd(10); ls('24h.vid', vid); }
  var ref = ls('24h.ref'); if (!/^[A-Z0-9]{6}$/.test(ref || '')) { ref = rnd(6, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); ls('24h.ref', ref); }
  // origem da visita (vale 30 dias; um clique novo de anúncio substitui)
  var q = new URLSearchParams(location.search), o = {};
  try { o = JSON.parse(ls('24h.com.utm') || '{}'); if (o.at && Date.now() - o.at > 30 * 864e5) o = {}; } catch (e) { o = {}; }
  var fresh = {}; K.forEach(function (k) { if (q.get(k)) fresh[k] = q.get(k).slice(0, 100); });
  if (q.get('fbclid')) fresh.fbclid = q.get('fbclid').slice(0, 300);
  if (Object.keys(fresh).length) { o = fresh; o.at = Date.now(); if (o.fbclid) o.fbc = 'fb.1.' + Date.now() + '.' + o.fbclid; ls('24h.com.utm', JSON.stringify(o)); }
  function cookie(n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  function fbc() { return cookie('_fbc') || o.fbc || ''; }
  function utm() { var u = {}; K.forEach(function (k) { if (o[k]) u[k] = o[k]; }); return u; }

  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  try{if(localStorage.getItem('24h.cookies')==='nao')fbq('consent','revoke')}catch(e){}
  fbq('init', PIXEL, { external_id: vid });

  var sentOnce = {};
  function send(nome, id, params, extra) {
    try { if (localStorage.getItem('24h.cookies') === 'nao') return; } catch (e) {}
    try { fbq('trackSingle', PIXEL, nome, params || {}, { eventID: id }); } catch (e) {}
    var body = { v: vid, ref: ref, pagina: location.pathname, url: location.href.slice(0, 300), utm: utm(), fbclid: o.fbclid || '', fbc: fbc(), fbp: cookie('_fbp'), ev: { nome: nome, id: id } };
    if (extra) for (var k in extra) body[k] = extra[k];
    try { fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }); } catch (e) {}
  }
  function once(k, fn) { if (sentOnce[k]) return; sentOnce[k] = 1; fn(); }
  // PageView (espera um instante para o cookie _fbp existir e ir junto para o servidor)
  setTimeout(function () { send('PageView', 'pv:' + vid + ':' + Date.now().toString(36)); }, 700);

  // ViewContent: viu a oferta (preço, compra ou demonstração) ou ficou 20 s na página
  function vc() { once('vc', function () { send('ViewContent', 'vc:' + vid + ':' + Date.now().toString(36), { content_name: '24AGÁ plano anual', content_category: 'oferta', value: 197.99, currency: 'BRL' }); }); }
  setTimeout(vc, 20000);
  addEventListener('scroll', function () { ['precos', 'comprar', 'painel', 'followup', 'tudo'].forEach(function (id) { var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(); if (r.top < innerHeight * .6 && r.bottom > 0) vc(); }); }, { passive: true });

  // Contact: clicou para falar no WhatsApp (o código vai na mensagem para ligar a visita à conversa)
  function tagWa() {
    document.querySelectorAll('a[data-wa], a[href*="wa.me/5566999087424"]').forEach(function (a) {
      try { var u = new URL(a.href); if (u.hostname !== 'wa.me') return; var t = u.searchParams.get('text') || 'Oi! Quero saber mais sobre a 24AGÁ'; if (!/c[oó]d\. [A-Z0-9]{6}/.test(t)) u.searchParams.set('text', t + ' (cód. ' + ref + ')'); a.href = u.toString(); } catch (e) {}
    });
  }
  tagWa(); setTimeout(tagWa, 1500);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]'); if (!a) return;
    tagWa(); once('contact', function () { send('Contact', 'ct:' + vid + ':' + Date.now().toString(36), { content_name: 'whatsapp' }); });
  }, true);

  // Lead: preencheu nome e WhatsApp no formulário de compra (interessado identificado)
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  document.addEventListener('focusout', function (e) {
    if (!e.target || !e.target.closest || !e.target.closest('form#f')) return;
    var w = val('whatsapp').replace(/\D/g, ''); if (val('nome').length < 2 || w.length < 10) return;
    once('lead', function () { send('Lead', 'lead:' + vid, { content_name: '24AGÁ plano anual', currency: 'BRL', value: 197.99 }, { lead: { nome: val('nome'), whatsapp: val('whatsapp'), email: val('email'), empresa: val('empresa'), segmento: val('segmento'), cidade: val('cidade') } }); });
  }, true);

  // InitiateCheckout: a página de compra chama com24.checkoutId() antes de pedir o link e com24.checkout() depois.
  // O servidor registra o mesmo eventID junto com o pedido (deduplicação com a Conversions API).
  window.com24 = {
    vid: vid, ref: ref, fbc: fbc, fbp: function () { return cookie('_fbp'); },
    checkoutId: function () { return 'ic:' + vid + ':' + Date.now().toString(36); },
    checkout: function (id, valor) { try { fbq('trackSingle', PIXEL, 'InitiateCheckout', { value: valor || 197, currency: 'BRL', content_name: '24AGÁ plano anual' }, { eventID: id }); } catch (e) {} }
  };
})();
