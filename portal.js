/* トップ画面の共通処理：apps.json を読み、このページにスイッチが入っているアプリだけを並べる */
(function(){
  const audience = document.body.dataset.audience;   // company / friends / members
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const latest = a => (a.history || []).map(h => h.date).sort().pop() || '';

  fetch('apps.json?t=' + Date.now()).then(r => r.json()).then(data => {
    const page = (data.pages || {})[audience] || {};
    document.title = page.title || 'アプリ一覧';
    document.getElementById('title').textContent = page.title || '';
    document.getElementById('intro').textContent = page.intro || '';

    const apps = (data.apps || []).filter(a => a.show && a.show[audience] && a.status !== '停止');
    const cats = [...(data.categories || [])];
    apps.forEach(a => { if (!cats.includes(a.category)) cats.push(a.category || 'その他'); });

    const main = document.getElementById('list');
    const q = document.getElementById('q');
    function render(){
      const kw = q.value.trim().toLowerCase();
      const hit = apps.filter(a => !kw || [a.name, a.comment, a.description, a.category].join(' ').toLowerCase().includes(kw));
      if (!hit.length){ main.innerHTML = '<p class="none">' + (apps.length ? '該当するアプリがありません' : '公開中のアプリはまだありません') + '</p>'; return; }
      main.innerHTML = cats.map(cat => {
        const list = hit.filter(a => (a.category || 'その他') === cat);
        if (!list.length) return '';
        return '<section><h2>' + esc(cat) + '</h2><div class="grid">' + list.map(card).join('') + '</div></section>';
      }).join('');
    }
    function card(a){
      const ready = a.status === '公開中';
      const up = latest(a);
      const isNew = up && (Date.now() - new Date(up)) < 1000*60*60*24*30;
      const hist = (a.history || []).slice().sort((x, y) => y.date.localeCompare(x.date)).slice(0, 8);
      return '<article class="card' + (ready ? '' : ' off') + '">' +
        '<div class="top">' + (isNew ? '<span class="badge new">更新</span>' : '') + (!ready ? '<span class="badge">' + esc(a.status) + '</span>' : '') + '</div>' +
        '<h3>' + (ready ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.name) + '</a>' : esc(a.name)) + '</h3>' +
        (a.comment ? '<p class="comment">' + esc(a.comment) + '</p>' : '') +
        (a.description ? '<p class="desc">' + esc(a.description) + '</p>' : '') +
        '<div class="foot">' + (up ? '最終更新 ' + esc(up) : '') +
        (hist.length ? '<details><summary>改訂履歴</summary><ul>' + hist.map(h => '<li><b>' + esc(h.date) + '</b> ' + esc(h.text) + '</li>').join('') + '</ul></details>' : '') +
        '</div></article>';
    }
    q.addEventListener('input', render);
    render();
  }).catch(err => {
    document.getElementById('list').innerHTML = '<p class="none">一覧を読み込めませんでした（' + esc(err.message) + '）</p>';
  });
})();
