(() => {
  const root = document.querySelector('#ch20.u1');
  if (!root) return;
  const one = selector => root.querySelector(selector);
  const all = selector => Array.from(root.querySelectorAll(selector));
  for (const root of document.querySelectorAll('section.u1')) {
    const pages = Array.from(root.querySelectorAll('[data-search-page]'));
    const links = root.querySelectorAll('.u1-road a');

    function select(target) {
      const page = target.closest('[data-search-page]') || pages[0];
      pages.forEach(item => item.classList.toggle('u1-visible', item === page));
      links.forEach(link => {
        if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      });
      root.classList.toggle('u1-last', page === pages.at(-1));
    }
    root.addEventListener('topicshow', event => select(event.detail));
    select(root);
    root.classList.add('u1-ready');
  }

  // Tokenise only our fixed examples. Keep the original text, including line breaks.
  const tokens = /\/\/[^\n]*|"[^"\n]*"|\b(?:using|public|private|class|void|new|int|float|bool|if|else|return|true|false|null|string)\b|\b(?:[A-Z][A-Za-z0-9]*)\b|\b\w+(?=\()|\b\d+(?:\.\d+)?f?\b/g;
  for (const code of document.querySelectorAll('.u1 pre code')) {
    const str = code.textContent;
    const nodes = document.createDocumentFragment();
    let at = 0;
    for (const match of str.matchAll(tokens)) {
      const word = match[0];
      const span = document.createElement('span');
      span.className = word.startsWith('//') ? 'u1-comment' : word.startsWith('"') ? 'u1-string'
        : /^\d/.test(word) ? 'u1-number' : str[match.index + word.length] === '(' ? 'u1-method'
        : /^[A-Z]/.test(word) ? 'u1-type' : 'u1-keyword';
      span.textContent = word;
      nodes.append(str.slice(at, match.index), span);
      at = match.index + word.length;
    }
    nodes.append(str.slice(at));
    code.replaceChildren(nodes);
  }

  // Read only significant lines. A declaration and the use of its value are separate steps.
  function explainScript(lines) {
    const hints = [
      [/^using UnityEngine;$/, 'Позволяет обращаться к типам движка по коротким именам. Например, MonoBehaviour вместо UnityEngine.MonoBehaviour.'],
      [/^using UnityEngine.SceneManagement/, 'Здесь лежит SceneManager. Через него можно переключить сцену и в редакторе, и в готовой игре.'],
      [/^using UnityEditor/, 'Это пространство имён доступно в редакторе. Для сборки возьми вариант с UnityEngine.SceneManagement.'],
      [/^using TMPro/, 'Подключаем имена типов TextMesh Pro. Для надписи на холсте понадобится TextMeshProUGUI.'],
      [/^using UnityEngine.UI/, 'Теперь Slider можно написать коротко. Этот компонент задаёт заполнение полосы.'],
      [/^public class/, 'После class стоит имя компонента. Часть после двоеточия указывает базовый класс. Проверь, что имя файла совпадает с именем компонента.'],
      [/void Start\(/, 'Unity вызовет этот метод один раз перед первым обновлением включённого компонента.'],
      [/void Update\(/, 'Дальше идут действия для каждого кадра игры. Их частота может меняться.'],
      [/void OnTriggerEnter/, 'Начало пересечения с триггером. В варианте с параметром other Unity передаёт коллайдер вошедшего объекта.'],
      [/void OnTriggerExit/, 'Пересечение закончилось. Настало время отменить эффект зоны.'],
      [/void OnTriggerStay/, 'При пересечении триггера событие повторяется с шагами физики. Так можно постепенно согревать игрока.'],
      [/void TakeDamage/, 'Вызывающий объект передаёт целое число. Внутри метода мы используем это число под именем damage.'],
      [/void CollectCoins/, 'Пустые скобки означают, что передавать аргументы не нужно. Каждый вызов добавит одну монету.'],
      [/void (StartGame|ExitGame)/, 'Открытый метод можно назначить кнопке через On Click (). Он запустится при нажатии.'],
      [/health = health \+ level/, 'Сперва прибавляем уровень к старому значению. Затем кладём результат обратно в поле здоровья.'],
      [/Vector3 newPosition/, 'Берём копию мировых координат. Локальная переменная доступна до конца этого блока.'],
      [/newPosition.z/, 'Прибавляем к Z расстояние за один кадр. Остальные две координаты не меняются.'],
      [/transform.position = newPosition/, 'Передаём объекту изменённую позицию. Без этой команды поменялась бы только копия.'],
      [/runSpeed \*=/, 'Ищем управление на вошедшем объекте и умножаем скорость бега на коэффициент.'],
      [/runSpeed \/=/, 'Отменяем ускорение делением на тот же ненулевой коэффициент.'],
      [/\.jumpStrength/, 'Получаем Jump с объекта, которому принадлежит коллайдер. Записываем силу следующего прыжка.'],
      [/teleportPoint.position/, 'Читаем координаты назначения справа и присваиваем их вошедшему объекту слева.'],
      [/CompareTag/, 'Знак ! меняет результат проверки. Если тег не подходит, return сразу завершает метод.'],
      [/GetActiveScene/, 'Узнаём номер активной сцены в списке включённых сцен сборки.'],
      [/LoadScene/, 'Просим Unity открыть сцену. Аргументом может служить её имя или номер в сборке.'],
      [/MoveTowards/, 'Задаём текущую точку, цель и максимальный шаг. Результат записываем в позицию противника.'],
      [/LookAt/, 'Поворачиваем объект к цели. Здесь положение объекта уже не меняется.'],
      [/if.*GetComponent/, 'Убедимся, что у встречного объекта есть нужный компонент. Если его нет, пропустим блок.'],
      [/GetComponent/, 'В угловых скобках указан тип компонента. Если на выбранном объекте его нет, результат поиска будет null.'],
      [/\.TakeDamage/, 'Обращаемся к конкретному компоненту и передаём, сколько жизней нужно вычесть.'],
      [/health -=/, 'Отнимаем переданное число от поля здоровья. Последующие команды увидят новый остаток.'],
      [/PlayOneShot/, 'Выбранный источник один раз проигрывает клип, назначенный в Inspector.'],
      [/coins\+\+/, 'Текущее значение счётчика увеличивается на единицу.'],
      [/\.CollectCoins/, 'Вызываем метод у найденного компонента, пока наша монета ещё существует.'],
      [/Input.GetMouseButtonDown/, 'Проверяем именно кадр нажатия. Индекс 0 — левая кнопка, индекс 1 — правая.'],
      [/Instantiate/, 'Создаём копию префаба. Два следующих аргумента задают позицию и поворот копии.'],
      [/Destroy\(enemy/, 'Удаляем объект, на котором нашли компонент Enemy. Если его нет, нужна проверка на null.'],
      [/Destroy\(gameObject,/, 'Планируем удаление этой копии через указанное количество секунд. Достаточно назначить его один раз.'],
      [/Destroy\(gameObject/, 'Помечаем для удаления тот объект, на котором работает этот скрипт.'],
      [/transform.forward/, 'Берём направление вперёд относительно поворота объекта и вычисляем смещение за кадр.'],
      [/if.*other.tag/, 'Проверяем метку именно того объекта, чей коллайдер пересёк триггер. Регистр букв важен.'],
      [/direction \*=/, 'Умножаем каждую координату на −1. Получаем направление обратно с той же длиной.'],
      [/isActive =/, 'Запоминаем состояние движения. При следующем обновлении платформа прочитает это поле.'],
      [/direction \* speed/, 'Вектор направления умножаем на скорость и длительность кадра. Получаем смещение.'],
      [/seconds -=/, 'Отсчитываем время между кадрами. Результат может перескочить через ноль.'],
      [/seconds \+=/, 'В исходнике прибавляется 59. Для полной минуты нужно 60. Сложение сохраняет остаток предыдущего кадра.'],
      [/minutes--/, 'Одна минута уже перешла в секунды. Уменьшаем число минут на единицу.'],
      [/RoundToInt/, 'Округляем секунды до ближайшего целого для вывода. Само дробное значение продолжает участвовать в отсчёте.'],
      [/timerText.text/, 'Собираем строку из минут, двоеточия и секунд. Одиночная цифра в этом варианте выводится без начального нуля.'],
      [/coinsCounterText.text/, 'ToString превращает число в строку для отображения, не меняя тип самого счётчика.'],
      [/healthSlider.maxValue/, 'Задаём шкале значение, при котором она полностью заполнена.'],
      [/healthSlider.value/, 'Передаём шкале текущее здоровье. Длина цветной части меняется автоматически.'],
      [/medicine -=/, 'Вычитаем одну использованную аптечку из запаса.'],
      [/playerInfo.health/, 'Увеличиваем запас здоровья на единицу. Контроль верхней границы надо добавить отдельно.'],
      [/temperatureCurrent -=/, 'Охлаждение продолжается каждый кадр. На величину снижения влияет длительность кадра.'],
      [/freezeDamageTimer \+=/, 'После потери здоровья назначаем задержку до следующего срабатывания.'],
      [/freezeDamageTimer -=/, 'Уменьшаем время ожидания только в холоде. При согревании отсчёт приостанавливается.'],
      [/lifeTime -=/, 'Запас времени костра расходуется с запуска сцены, независимо от расстояния до героя.'],
      [/SetActive/, 'Выключаем объект вместе с его видимыми эффектами и триггером.'],
      [/temperatureCurrent \+=/, 'Пока игрок в зоне, тепло прибавляется за каждый шаг физики. Собственное охлаждение при этом продолжается.'],
      [/Mathf.Round/, 'Сдвигаем десятые до целых, округляем и возвращаем дробный масштаб.'],
      [/temperatureText.text/, 'Заменяем содержимое надписи результатом округления, преобразованным в текст.'],
      [/Application.Quit/, 'Завершаем работу отдельного приложения. Редактор оставит режим Play включённым.'],
      [/^(print|Debug.Log)\(/, 'Показываем сообщение в Console. Значение переменной можно присоединить к тексту знаком плюс.'],
      [/^if\s*\(/, 'Ответ на вопрос в скобках определяет следующий шаг. При true выполнится блок под условием.'],
      [/^else/, 'Сюда попадаем при ответе false на связанную с этой ветвью проверку.']
    ];
    return lines.flatMap((line,index) => {
      if (/^\/[/*]/.test(line)) return [];
      const hit = hints.find(([pattern]) => pattern.test(line));
      if (hit) return [{index, hint:hit[1]}];
      const field = line.match(/^(public |private )?(\w+) (\w+)(?: = (.+))?;$/);
      if (!field) return [];
      const [,access,type,name,initial] = field;
      const what = {int:'целое число',float:'число с дробной частью',bool:'да или нет',string:'текст',Vector3:'три координаты'};
      const hint = 'Поле ' + name + ' хранит ' + (what[type] || 'ссылку на ' + type) + '. ' +
        (initial ? 'Начальное значение в коде — ' + initial + '. ' : '') +
        (access === 'public ' ? 'Перед запуском проверь его в Inspector.' : 'Здесь оно доступно только внутри класса.');
      return [{index,hint}];
    });
  }

  // Read the example back from the page so the walkthrough can never show
  // a different line of C# from the one copied into the editor.
  const lineHints = {
    'HelloWorld.cs': [
      [/^using UnityEngine/, 'Теперь типы из пространства имён UnityEngine можно записывать коротко. Например, ниже написано MonoBehaviour.'],
      [/^public class/, 'Имя класса HelloWorld повторяет имя файла без .cs. После двоеточия указан класс Unity, от которого мы получаем поведение компонента.'],
      [/^void Start/, 'Unity сама вызовет Start один раз перед первым обновлением компонента. Команду нужно поместить между следующими фигурными скобками.'],
      [/^print/, 'print передаёт в Console одну строку. Попробуй изменить текст между кавычками.'],
      [/^void Update/, 'Внутри этого блока нет команд, поэтому в следующих кадрах приветствие не повторяется. Что будет, если перенести сюда строку с print?']
    ],
    'Crickets.cs': [
      [/^public class/, 'У нового компонента своё имя. Сохрани его в отдельном файле, чтобы не заменить HelloWorld.'],
      [/^void Start/, 'Здесь пусто. При запуске нам не нужна отдельная команда.'],
      [/^void Update/, 'Следующая команда находится внутри Update. С каждым кадром Unity вызывает этот метод снова.'],
      [/^print/, 'Кавычки указывают на текст. За десять вызовов получится десять сообщений. За звук эта команда не отвечает.']
    ],
    'Destroy.cs': [
      [/^public class/, 'Destroy здесь — имя нашего класса. Оно совпадает с именем файла.'],
      [/^void Start/, 'Достаточно вызвать команду один раз. Выполнять её в каждом кадре нет смысла.'],
      [/^Destroy\(/, 'Теперь Destroy — вызов метода Unity. gameObject указывает на объект с этим компонентом. Что исчезнет, если прикрепить скрипт к камере?']
    ],
    'CreatePrimitives.cs': [
      [/^void Start/, 'Все шесть вызовов находятся внутри Start. За один запуск каждый из них выполнится один раз на этом компоненте.'],
      [/Vector3\(0, 0, 0\)/, 'Первый куб стоит в начале координат. Его центр находится на высоте 0.'],
      [/Vector3\(-0.5f, 1, 0\)/, 'Второй куб на единицу выше и на половину единицы левее.'],
      [/Vector3\(0.5f, 1, 0\)/, 'Центр третьего куба смещён вправо. Вместе они образуют ряд шириной в два куба.'],
      [/Vector3\(0.5f, 2, 0\)/, 'У четвёртого куба изменилось только второе число. Он стоит над третьим.'],
      [/Vector3\(-0.5f, 2, 0\)/, 'Пятый куб слева от четвёртого. Их высота одинакова.'],
      [/Vector3\(0, 3, 0\)/, 'Последний куб снова по центру. Как изменится фигура, если поменять только его координату Z?']
    ]
  };
  for (const pre of document.querySelectorAll('[data-course-file]')) {
    const name = pre.dataset.courseFile;
    const lines = pre.textContent.split('\n').map(text => text.trim());
    const steps = pre.dataset.source !== undefined ? explainScript(lines) : lineHints[name].map(([match, hint]) => ({index: lines.findIndex(line => match.test(line)), hint}));
    if (!steps.length || steps.some(step => step.index < 0)) continue;
    const guide = document.createElement('details');
    guide.className = 'u1-guide';
    guide.innerHTML = '<summary>Разобрать по строкам</summary><div aria-live="polite"><b></b><code></code><p></p></div><div class="u1-tools"><button type="button">Назад</button><button type="button">Дальше</button></div>';
    const [back, forward] = guide.querySelectorAll('button');
    let position = 0;
    function showLine() {
      const {index, hint} = steps[position];
      guide.querySelector('b').textContent = 'Строка ' + (index + 1) + ' · Шаг ' + (position + 1) + ' из ' + steps.length;
      guide.querySelector('code').textContent = lines[index];
      guide.querySelector('p').textContent = hint;
      guide.dispatchEvent(new Event('linechange', {bubbles:true}));
      back.disabled = position === 0;
      forward.textContent = position === steps.length - 1 ? 'Сначала' : 'Дальше';
    }
    back.addEventListener('click', () => { position--; showLine(); });
    forward.addEventListener('click', () => { position = (position + 1) % steps.length; showLine(); });
    showLine();
    pre.parentElement.append(guide);
  }

  for (const button of document.querySelectorAll('.u1-copy')) {
    button.addEventListener('click', async () => {
      const body = button.closest('.u1-file-body');
      const code = body.querySelector('code');
      const status = body.querySelector('[role=status]');
      const name = code.parentElement.dataset.courseFile;
      let copied = false;
      try {
        await navigator.clipboard.writeText(code.textContent);
        copied = true;
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        try { copied = document.execCommand('copy'); } catch { /* manual copy below */ }
        if (copied) selection.removeAllRanges();
      }
      status.textContent = copied
        ? (button.dataset.copyMessage || name + ' скопирован. Замени весь текст файла в редакторе и сохрани.')
        : 'Код выделен. Нажми Ctrl + C или ⌘ + C, чтобы скопировать.';
      button.textContent = copied ? 'Скопировано ✓' : 'Код выделен';
      setTimeout(() => { button.textContent = 'Копировать'; }, 2500);
    });
  }

  // Each click advances one illustrative frame, never a real Unity process.
  const play = one('#u1-play');
  const next = one('#u1-frame-next');
  const reset = one('#u1-reset');
  const log = one('#u1-log');
  const note = one('#u1-frame-note');
  const initialNote = note.textContent;
  const emptyLog = log.firstElementChild;
  let frame = 0;

  function drawFrame() {
    one('#u1-frame').textContent = 'Кадр ' + frame;
    play.disabled = frame > 0;
    next.disabled = !frame || frame >= 6;
    reset.disabled = !frame;
    one('[data-call=start]').classList.toggle('u1-running', frame === 1);
    one('[data-call=update]').classList.toggle('u1-running', frame > 0);
    if (!frame) {
      log.replaceChildren(emptyLog);
      note.textContent = initialNote;
      return;
    }
    const row = (n, message) => {
      const item = document.createElement('div');
      const number = document.createElement('span');
      number.textContent = String(n).padStart(2, '0');
      item.append(number, message);
      log.append(item);
    };
    if (frame === 1) {
      log.replaceChildren();
      row(1, 'Hello, World!');
    }
    row(frame, 'crickets');
    note.textContent = frame === 1
      ? 'Кадр 1. Сначала сработал Start у HelloWorld, затем Update у Crickets. Какое сообщение повторится?'
      : 'Кадр ' + frame + '. Приветствий — 1, сообщений crickets — ' + frame + '. ' +
        (frame === 6 ? 'Модель остановилась. В Unity вызовы продолжатся до остановки игры или отключения компонента.' :
          'В этом кадре сработал только Update из двух показанных методов.');
  }
  play.addEventListener('click', () => {
    frame = 1;
    drawFrame();
    if (log.getBoundingClientRect().bottom > window.innerHeight) {
      play.scrollIntoView({block: 'start'});
    }
    next.focus({preventScroll:true});
  });
  next.addEventListener('click', () => {
    frame++;
    drawFrame();
    if (next.disabled) reset.focus({preventScroll:true});
  });
  reset.addEventListener('click', () => { frame = 0; drawFrame(); play.focus({preventScroll:true}); });

  for (const button of document.querySelectorAll('.u1-parts button, .u1-answers button')) {
    button.setAttribute('type','button');
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click', () => {
      const group = button.parentElement;
      const status = group.nextElementSibling;
      group.querySelectorAll('button').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      if (button.dataset.why) {
        status.textContent = button.dataset.why;
        } else {
          const right = button.hasAttribute('data-right');
          status.dataset.result = right ? 'yes' : 'no';
          status.textContent = (right ? 'Верно. ' : 'Попробуй ещё. ') + button.dataset.tip;
        }
        if (button.dataset.hint) {
          status.dispatchEvent(new CustomEvent('answerchange', {bubbles:true, detail:button.dataset}));
      }
    });
  }

  const form = one('.u1-line');
  const input = one('#u1-input');
  const feedback = form.querySelector('[role=status]');
  input.addEventListener('input', () => { feedback.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim();
    const correct = /^Destroy\s*\(\s*gameObject\s*\)\s*;$/.test(value);
    feedback.dataset.result = correct ? 'yes' : 'no';
    if (correct) feedback.textContent = 'Верно. Destroy получает объект с этим компонентом. Теперь проверь команду в Unity.';
    else if (!value) feedback.textContent = 'Начни с имени метода Destroy и открой круглую скобку.';
    else if (!/^Destroy\b/.test(value)) feedback.textContent = 'Проверь имя метода. Оно начинается с заглавной D. Введи только команду, без объявления метода Start.';
    else if (/["'«»“”]/.test(value)) feedback.textContent = 'Кавычки обозначают текст. Нам нужна ссылка на объект без кавычек.';
    else if (!/^Destroy\s*\(\s*gameObject\s*\)/.test(value)) feedback.textContent = 'Внутри круглых скобок укажи gameObject с маленькой g и большой O.';
    else feedback.textContent = 'После закрывающей скобки нужна одна точка с запятой.';
  });

  const blocks = all('.u1-viewport [data-block]');
  const vectors = one('[data-course-file="CreatePrimitives.cs"] code').textContent.match(/new Vector3\([^)]+\)/g);
  const places = ['Центр нижнего куба', 'Слева во втором ряду', 'Справа во втором ряду',
    'Справа в третьем ряду', 'Слева в третьем ряду', 'Сверху по центру'];
  const fewer = one('#u1-less');
  const more = one('#u1-more');
  let count = 1;
  function drawCubes() {
    for (const block of blocks) {
      block.classList.toggle('u1-future', Number(block.dataset.block) > count);
      block.classList.toggle('u1-current', Number(block.dataset.block) === count);
    }
    fewer.disabled = count === 1;
    more.textContent = count === 6 ? 'Сначала' : 'Добавить куб';
    one('#u1-count').textContent = 'Куб ' + count + ' из 6';
    one('#u1-vector').textContent = vectors[count - 1];
    one('#u1-pos').textContent = places[count-1] + '.';
  }
  fewer.addEventListener('click', () => { count--; drawCubes(); });
  more.addEventListener('click', () => { count = count === 6 ? 1 : count+1; drawCubes(); });
  drawCubes();

  const required = all('.u1-checklist input:not([data-bonus])');
  function countDone() {
    const done = required.filter(box => box.checked).length;
    one('#u1-total').textContent = done + ' из ' + required.length + (one('[data-bonus]').checked ? ' + бонус' : '');
  }
  one('.u1-checklist').addEventListener('change', countDone);
  countDone();
})();
