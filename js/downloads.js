// Adds an all-time Hugging Face download count to each home-page pill that
// has a data-hf attribute. Counts come from data/hf-downloads.json, which a
// GitHub Action refreshes daily (.github/workflows/hf-downloads.yml).
(function () {
  // Full name and one-liner as a tooltip, for tiles where text is cut off.
  document.querySelectorAll('.resource-pill').forEach(function (pill) {
    var n = pill.querySelector('.pill-name'), d = pill.querySelector('.pill-desc');
    if (n && d && !pill.title) pill.title = n.textContent.trim() + ': ' + d.textContent.trim();
  });

  var pills = document.querySelectorAll('.resource-pill[data-hf]');
  if (!pills.length) return;

  function fmt(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return String(n);
  }

  // Hero total: millions with two decimals (2.79M), thousands below a million.
  function fmtTotal(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return Math.round(n / 1e3) + 'K';
    return String(Math.round(n));
  }

  // Hero counter: the sum of every tracked repo (each counted once), counted
  // up from 0 on load.
  function showTotal(data) {
    var box = document.getElementById('hf-total');
    var num = document.getElementById('hf-total-num');
    if (!box || !num) return;
    var total = 0;
    Object.keys(data.repos).forEach(function (k) { total += data.repos[k] || 0; });
    if (!total) return;
    box.hidden = false;
    box.title = total.toLocaleString() + ' — sum of all-time Hugging Face downloads across ' +
      Object.keys(data.repos).length + ' repos, updated daily (last ' + data.updated + ')';
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !window.requestAnimationFrame) { num.textContent = fmtTotal(total); return; }
    var dur = 2200, t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 4); // ease-out
      num.textContent = p < 1 && total >= 1e6 ? (total * e / 1e6).toFixed(2) + 'M' : fmtTotal(total * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  fetch('data/hf-downloads.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || !data.repos) return;
      showTotal(data);
      pills.forEach(function (pill) {
        var total = 0;
        pill.getAttribute('data-hf').split(/\s+/).forEach(function (ref) {
          total += data.repos[ref] || 0;
        });
        if (!total) return;
        var el = document.createElement('span');
        el.className = 'pill-dl';
        el.innerHTML = '<img class="pill-dl-hf" src="assets/logos/huggingface.svg" alt="" width="13" height="12"><span class="pill-dl-num">' + fmt(total) + '</span><span class="pill-dl-label">downloads</span>';
        el.setAttribute('aria-label', total.toLocaleString() + ' downloads');
        el.title = total.toLocaleString() + ' Hugging Face downloads, all time (as of ' + data.updated + ')';
        pill.classList.add('has-dl');
        pill.appendChild(el);
      });
    })
    .catch(function () {});
})();
