/* LokalniPlodovi AI vodič (Botpress webchat)
   - učitava se tek kad posetilac prihvati napomenu (da ne smeta baneru na dnu)
   - učitava se u pozadini, da ne usporava stranicu na telefonu
   - ako Botpress ne radi, sajt radi normalno */
(function () {
  var BASE = 'https://vdk-viber-runtime-prod.bot.botpress.host';
  var BOT_ID = '42683e0a-54b6-4b00-a9f5-2247298ee6d1';
  var ucitan = false;

  function ucitajVodica() {
    if (ucitan) return;
    ucitan = true;

    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = BASE + '/edge/webchat.css';
    document.head.appendChild(css);

    var js = document.createElement('script');
    js.src = BASE + '/edge/webchat.js';
    js.async = true;
    js.onload = function () {
      fetch(BASE + '/edge/bots/' + BOT_ID + '/config')
        .then(function (res) { return res.json(); })
        .then(function (cfg) {
          window.VdkEdgeWebchat.mount(
            Object.assign({}, cfg.webchat, { mode: 'bubble', baseUrl: BASE, botId: BOT_ID })
          );
        })
        .catch(function (err) { console.log('AI vodič nije učitan:', err.message); });
    };
    document.body.appendChild(js);
  }

  function napomenaPrihvacena() {
    try { return !!localStorage.getItem('disclaimer_prihvacen'); } catch (e) { return false; }
  }

  function pokreni() {
    if (!napomenaPrihvacena()) return;
    if ('requestIdleCallback' in window) requestIdleCallback(ucitajVodica, { timeout: 3000 });
    else setTimeout(ucitajVodica, 1500);
  }

  var staroPrihvati = window.prihvatiDisclaimer;
  window.prihvatiDisclaimer = function () {
    if (typeof staroPrihvati === 'function') staroPrihvati();
    ucitajVodica();
  };

  if (document.readyState === 'complete') pokreni();
  else window.addEventListener('load', pokreni);
})();
