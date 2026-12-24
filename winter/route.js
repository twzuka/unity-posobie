(() => {
  const root = document.getElementById('ch28');
  if (!root) return;
  const key = 'unity-book:ch28:route-1';
  const steps = [
    ['sleigh', 'Открыл свой уровень или сцену Level_1 из архива', '18'],
    ['sleigh', 'Проверил путь в Play и сохранил сцену', '19'],
    ['canvas', 'Создал Canvas и три контейнера', '20–36'],
    ['anchors', 'Настроил сердце и шкалу здоровья', '37–51'],
    ['anchors', 'Выполнил тест «Интерфейс игрока»', '52–53'],
    ['tmp', 'Собрал счётчик монет и текст времени', '55–62'],
    ['hud', 'Заполнил карту и подключил Player UI', '63–76'],
    ['hudtime', 'Подключил Time к Timer Text', '77'],
    ['verify-hud', 'Проверил игру и сохранил скрипты', '78'],
    ['verify-hud', 'Отправил ссылку на платформе', '78']
  ];
  let state = [], persistent = true;
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      state = Array.isArray(value) ? value : [];
    } catch {persistent = false;}
  }
  function box(i, jump) {
    const [id, title, slides] = steps[i];
    const row = document.createElement('div');
    row.className = 'snow-row';
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.dataset.task = i;
    label.append(input, document.createTextNode(title));
    row.append(label);
    if (jump) {
      const link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = slides + ' ↗';
      link.setAttribute('aria-label', 'Перейти к шагу ' + (i+1) + ', слайды ' + slides);
      link.addEventListener('click', () => row.closest('details').open = false);
      row.append(link);
    }
    return row;
  }
  root.querySelectorAll('.snow-stage').forEach(stage => {
    const article = stage.closest('article');
    const menu = document.createElement('details');
    menu.className = 'snow-tracker';
    menu.innerHTML = '<summary>Мой план <output aria-live="polite"></output></summary><div><progress max="10" aria-label="Пройденные шаги урока"></progress><p>Слайды 1–17 · разминка. Отмечай готовые шаги. По номеру слайда можно вернуться к заданию.</p></div>';
    const end = document.createElement('div');
    end.className = 'snow-end';
    end.innerHTML = '<b>Отметь, что получилось</b>';
    steps.forEach(([id],i) => {
      menu.lastChild.append(box(i,true));
      if(id === article.id) end.append(box(i,false));
    });
    const save = document.createElement('small');
    menu.lastChild.append(save);
    stage.append(menu);
    const finish = article.id === 'verify-hud' ? article.querySelector('.snow-help').nextElementSibling : article.querySelector('.u1-pager');
    finish.before(end);
  });
  function render() {
    const n = steps.filter((_, i) => state[i]===true).length;
    root.querySelectorAll('input[data-task]').forEach(input => input.checked = state[input.dataset.task]===true);
    root.querySelectorAll('.snow-tracker').forEach(item => {
      item.querySelector('output').textContent = n + ' из ' + steps.length;
      item.querySelector('progress').value = n;
      item.querySelector('small').textContent = persistent ? 'Отметки сохраняются в этом браузере. Они не отправляют работу преподавателю.' : 'Отметки действуют до обновления страницы.';
    });
  }
  root.addEventListener('change', e => {
    if(!e.target.matches('input[data-task]')) return;
    if(persistent) read();
    state[e.target.dataset.task] = e.target.checked;
    try {localStorage.setItem(key,JSON.stringify(state));} catch {persistent=false;}
    render();
  });
  window.addEventListener('storage', e => {if(e.key===key){read();render();}});
  read(); render();
})();
