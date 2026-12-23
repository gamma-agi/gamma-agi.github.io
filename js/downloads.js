// Adds an all-time Hugging Face download count to each home-page pill that
// has a data-hf attribute. Counts come from data/hf-downloads.json, which a
// GitHub Action refreshes daily (.github/workflows/hf-downloads.yml).
(function () {
  var pills = document.querySelectorAll('.resource-pill[data-hf]');
  if (!pills.length) return;

  function fmt(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return String(n);
  }

  fetch('data/hf-downloads.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || !data.repos) return;
      pills.forEach(function (pill) {
        var total = 0;
        pill.getAttribute('data-hf').split(/\s+/).forEach(function (ref) {
          total += data.repos[ref] || 0;
        });
        if (!total) return;
        var el = document.createElement('span');
        el.className = 'pill-dl';
        el.textContent = fmt(total) + ' downloads';
        el.title = total.toLocaleString() + ' Hugging Face downloads, all time (as of ' + data.updated + ')';
        pill.appendChild(el);
      });
    })
    .catch(function () {});
})();
