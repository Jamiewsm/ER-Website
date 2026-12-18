const find = selector => document.querySelector(selector);

document.querySelectorAll('[data-filter]').forEach(button => {
  button.onclick = () => {
    const selected = Number(button.dataset.filter);
    document.querySelectorAll('[data-filter]').forEach(item => {
      item.classList.toggle('selected', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    document.querySelectorAll('.grid article').forEach((article, index) => {
      article.hidden = selected < 0 ? index === 0 : index !== selected;
    });
  };
});

if (find('#review')) {
  const dialog = find('dialog');
  find('#review').onclick = () => dialog.showModal();
  dialog.onclose = () => {
    dialog.querySelectorAll('textarea').forEach(field => { field.value = ''; });
    find('#email').href = 'mailto:json@er-coaching.com';
  };
  dialog.oninput = () => {
    const body = Array.from(dialog.querySelectorAll('textarea'), field =>
      field.parentNode.firstChild.textContent + '\n' + field.value).join('\n\n');
    find('#email').href = 'mailto:json@er-coaching.com?subject=기본과정%20수료%20후기&body=' + encodeURIComponent(body);
  };
}

if (find('#gift')) {
  const cohorts = window.ERProgramCatalog?.getOpenBasicCourseCohorts() || [];
  find('#cohorts').textContent = cohorts.length ? '' : '현재 신청 가능한 기수가 없습니다.';
  for (const cohort of cohorts) {
    const label = document.createElement('label');
    label.className = 'pick';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'focus';
    radio.required = true;
    radio.value = cohort.focus;
    label.append(radio, ' ' + cohort.labelKo + ' · ' + cohort.startShortKo);
    find('#cohorts').append(label);
  }
  find('#gift button').disabled = !cohorts.length;
  find('#gift').onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.target);
    const params = new URLSearchParams({
      track: 'paid', focus: data.get('focus'), apply_source: 'gift', gift_region: data.get('region')
    });
    location.assign('/#apply?' + params);
  };
}

if (find('#cards')) {
  const cards = JSON.parse(find('#cards').textContent);
  const selected = new URLSearchParams(location.search).get('card');
  const card = cards.find(item => item.key === selected) || cards[0];
  for (const item of cards) {
    const link = document.createElement('a');
    link.href = '?card=' + item.key;
    link.textContent = item.name;
    if (item === card) {
      link.className = 'selected';
      link.setAttribute('aria-current', 'page');
    }
    find('.filters').append(link);
  }
  find('.kcard img').src = find('#save').href = '/insights/cards/' + card.key + '.jpg';
  find('#save').download = 'ER-' + card.key + '.jpg';
  find('.kcard strong').textContent = card.title;
  find('.kcard p').textContent = card.description;
  find('.kcard a').textContent = card.action;
  const url = find('.kcard a').href = new URL(card.url, location.origin).href;
  const input = find('textarea');
  const statusLine = find('[role=status]');
  input.value = card.message;
  input.oninput = () => {
    find('.bubble').textContent = input.value;
    statusLine.textContent = '';
  };
  input.oninput();
  async function copy() {
    const text = input.value + '\n' + url;
    try {
      await navigator.clipboard.writeText(text);
      statusLine.textContent = '문구와 링크를 복사했습니다.';
    } catch {
      statusLine.textContent = '아래 내용을 직접 복사해 주세요.\n' + text;
    }
  }
  find('#copy').onclick = copy;
  find('#send').onclick = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ text: input.value, url });
    } catch (error) {
      if (error.name !== 'AbortError') await copy();
    }
  };
}
