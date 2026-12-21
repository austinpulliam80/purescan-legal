(() => {
  const print = document.querySelector('.print');
  if (print) {
    print.hidden = false;
    print.addEventListener('click', () => window.print());
  }

  const search = document.querySelector('#query');
  if (!search) return;
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const rows = Array.from(document.querySelectorAll('#terms li'), row => ({
    row,
    keywords: normalize([row.querySelector('.term').textContent, row.querySelector('.kind').textContent, row.dataset.alias].join(' ')).split(' ')
  }));
  const count = document.querySelector('#count');
  const empty = document.querySelector('#empty');
  const clear = document.querySelector('.lookup .reset');
  const apply = () => {
    const terms = normalize(search.value).split(' ');
    let found = 0;
    for (const {row, keywords} of rows) {
      row.hidden = !terms.every(word => keywords.some(key => key.startsWith(word)));
      if (!row.hidden) found++;
    }
    clear.hidden = !search.value;
    empty.hidden = found !== 0;
    count.textContent = found === 1 ? '1 ingredient' : found + ' ingredients';
  };
  document.querySelectorAll('.reset').forEach(button => {
    button.addEventListener('click', () => {
      search.value = '';
      apply();
      search.focus();
    });
  });
  document.querySelector('.finder').hidden = false;
  search.addEventListener('input', apply);
  window.addEventListener('pageshow', apply);
  apply();
})();
