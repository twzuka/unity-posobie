// Small diagrams for the Unity 6 lessons. Only numeric controls and fixed artwork feed the SVGs.
(() => {
  function add(parent, tag, cls, text) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text) element.textContent = text;
    parent.append(element);
    return element;
  }

  function controls(container) {
    const scene = add(container, 'div', 'diagram');
    const panel = add(container, 'div', 'settings');
    const note = add(container, 'div', 'explanation');
    note.setAttribute('role', 'status');
    const status = message => note.textContent = message;
    const draw = (content, height = 190) => {
      scene.innerHTML = `<svg viewBox="0 0 540 ${height}" aria-hidden="true">${content}</svg>`;
    };
    function button(name, action) {
      const el = add(panel, 'button', '', name);
      el.type = 'button';
      el.addEventListener('click', action);
      return el;
    }
    function range(name, min, max, value, step, update) {
      const label = add(panel, 'label', 'slider', name);
      const number = add(label, 'span', '', String(value));
      const el = add(label, 'input');
      Object.assign(el, {type:'range', min, max, step, value});
      el.setAttribute('aria-label', name);
      el.oninput = () => {
        number.textContent = el.value;
        update();
      };
      return () => el.valueAsNumber;
    }
    function choose(options, update, initial = 0) {
      const buttons = options.map((name, i) => button(name, () => show(i)));
      function show(index) {
        buttons.forEach((el, i) => el.setAttribute('aria-pressed', String(i === index)));
        update(index);
      }
      show(initial);
    }
    return {scene, status, draw, button, range, choose};
  }
  const label = (x, y, text, size = 18, fill = '#ebf5ff') =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" font-weight="600">${text}</text>`;
  const grid = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const tree = (x, offset = 0, scale = 1) => `
    <g transform="translate(${x},154)">
      <ellipse rx="40" ry="8" fill="#0b101f" opacity=".58"/>
      <path d="M-8 0L-4 -80H4L8 0Z" fill="#dc9764"/>
      <path d="M0 0V-80H4L8 0Z" fill="#9a5e47"/>
      <g transform="translate(${offset} -74) scale(${scale})">
        <path d="M0 -42L32 9L0 23L-32 9Z" fill="#7ee6b6"/>
        <path d="M0 -42L32 9L0 23Z" fill="#349688"/>
        <path d="M0 6L32 9L0 23L-32 9Z" fill="#26786e"/>
      </g>
    </g>`;

  function windows({scene, button, status}) {
    const tasks = [
      ['Увидеть кадр игровой камеры', 'Game', 'В этом окне видна сцена глазами камеры.'],
      ['Выбрать солнце по имени', 'Hierarchy', 'Ищи в списке объект Directional Light.'],
      ['Изменить яркость выбранного солнца', 'Inspector', 'Меняй Intensity у компонента Light.'],
      ['Найти файл сохранённой сцены', 'Project', 'Ищи файл с расширением .unity в Assets.'],
      ['Облететь башню, оставив камеру на месте', 'Scene', 'В редакторе можно свободно менять точку обзора.']
    ];
    const question = add(scene, 'strong');
    let i = 0;
    const options = ['Hierarchy','Scene','Game','Inspector','Project'].map(name => button(name, () => {
      const [,answer,tip] = tasks[i];
      if (answer !== name) return status('Попробуй ещё. ' + tasks.find(t => t[1] === name)[2]);
      status('Верно. ' + tip);
      options.forEach(el => el.disabled = true);
      next.disabled = false;
    }));
    const next = button('Дальше →', () => {
      i = (i + 1) % tasks.length;
      ask();
    });
    function ask() {
      question.textContent = `${i+1} из 5 · ${tasks[i][0]}`;
      options.forEach(el => el.disabled = false);
      next.textContent = i === 4 ? 'Начать заново' : 'Дальше →';
      next.disabled = true;
      status('Выбери вкладку Unity.');
    }
    ask();
  }

  function ground({draw, range, status}) {
    const y = range('Position Y', -1, 3, 0, 0.5, update);
    function update() {
      const center = 144 - y()*32;
      draw(`
        ${grid(7, i => `<path d="M60 ${16+i*32}H498" stroke="#414b5b"/>${label(36,22+i*32,4-i)}`)}
        <rect y="144" x="60" width="438" height="80" fill="#253e39"/>
        <g transform="translate(266 ${center})">
          <rect x="-32" y="-32" width="64" height="64" fill="#82bbfe" stroke="#e3f4ff"/>
          <path d="M32 -32L46 -41V23L32 32Z" fill="#3d79b2"/>
          <path d="M-32 -32L-18 -41H46L32 -32Z" fill="#c3e2ff"/>
          <circle r="5" fill="#0e2747"/>
          <path d="M6 0H60" stroke="#e3f4ff"/>
          ${label(390,6,'Центр ' + y())}
        </g>
        <path d="M60 144H498" stroke="#80efba" stroke-width="3"/>
        ${label(123,135,'Пол · Y = 0',17,'#80efba')}`, 230);
      const base = y()-1;
      status(`Низ куба на Y = ${y()} − 1 = ${base}. ` +
        (base === 0 ? 'Готово! Куб стоит на полу.' : base < 0 ? 'Часть куба под полом. Подними центр.' : 'Куб висит в воздухе. Опусти центр.'));
    }
    update();
  }

  function parent({draw, range, status}) {
    const x = range('Tree · X', -4, 4, 3, 1, update);
    const crown = range('Crown · локальный X', -2, 2, 1, 1, update);
    function update() {
      draw(`<path d="M30 154H510" stroke="#7a91ab"/>
        ${grid(13, i => label(54+36*i,181,i-6,17))}
        <path d="M270 12V154" stroke="#7a91ab" stroke-dasharray="5 4"/>
        ${tree(270+x()*36,crown()*36)}
        <path d="M${270+(x()+crown())*36} 80v74" stroke="#e6f9ff" stroke-dasharray="4 5"/>`);
      status(`Мировой X кроны равен ${x()} + (${crown()}) = ${x()+crown()}. Двигай Tree и следи за смещением кроны относительно ствола.`);
    }
    update();
  }

  function prefab({draw, button, status}) {
    let base = 1, override = null;
    const smaller = button('Уменьшить третью', () => { override = 0.6; update(); });
    button('Изменить шаблон', () => { base = base === 1.35 ? 1 : 1.35; update(); });
    const revert = button('Revert', () => { override = null; update(); });
    const apply = button('Apply', () => { base = override; override = null; update(); });
    function update() {
      apply.disabled = revert.disabled = override === null;
      smaller.disabled = override !== null || base === 0.6;
      draw(grid(5,i => {
        const local = i === 2 && override !== null;
        const size = local ? override : base;
        return tree(62+i*104,0,size) + label(62+i*104,180,'×' + size,18,local?'#ffcd85':'#abcee9');
      }));
      status('Масштаб кроны в префабе ×' + base + '. ' + (override === null ?
        base === 0.6 ? 'Третья крона стала образцом для всех пяти. Измени шаблон и повтори опыт.' :
        'Все пять деревьев связаны с шаблоном. Попробуй изменить третье.' :
        'У третьей кроны свой масштаб. Измени шаблон, затем попробуй Revert или Apply.'));
    }
    update();
  }

  function tiles({draw, range, status}) {
    const x = range('Tiling X', 1, 6, 1, 1, update);
    const y = range('Tiling Y', 1, 6, 1, 1, update);
    function update() {
      draw(`<defs><pattern id="masonry" patternUnits="userSpaceOnUse" width="${360/x()}" height="${180/y()}" viewBox="0 0 90 60" preserveAspectRatio="none">
        <path d="M1 1H89V29H1ZM-44 31H44V59H-44ZM46 31H134V59H46Z" fill="#b46d52"/>
        <path d="M1 1H89V6H1ZM0 31H44V36H0ZM46 31H90V36H46Z" fill="#e39a70"/>
        <path d="M1 26H89V29H1ZM0 56H44V59H0ZM46 56H90V59H46Z" fill="#784339"/>
      </pattern></defs>
      <g transform="translate(90 12)"><rect width="360" height="180" fill="url(#masonry)"/>
      <rect width="${360/x()}" height="${180/y()}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 3"/></g>`,204);
      status(`Белая рамка показывает один повтор. По горизонтали их ${x()}, по вертикали ${y()}. На всей стене получится ${x()*y()}. Попробуй (3, 2).`);
    }
    update();
  }

  function brief({scene, button, status}) {
    const fields = ['Цель','Препятствия','Сеттинг','Действия'];
    const hints = ['Как победить?', 'Что мешает?', 'Где и когда?', 'Что сделает герой?'];
    const inputs = fields.map((name, i) => {
      const field = add(add(scene, 'label', '', name), 'textarea');
      field.placeholder = hints[i];
      field.rows = 3;
      field.oninput = () => {
        copy.disabled = inputs.some(el => !el.value.trim());
        status(copy.disabled ? 'Заполни все четыре поля. Черновик исчезнет после перезагрузки.' :
          'Скопируй идею в документ до перезагрузки страницы.');
      };
      return field;
    });
    const copy = button('Скопировать идею', async () => {
      const text = inputs.map((el, i) => fields[i]+'\n'+el.value.trim()).join('\n\n');
      try {
        await navigator.clipboard.writeText(text);
        status('Скопировано. Вставь текст в дизайн-документ.');
      } catch {
        status('Выделил текст. Нажми Ctrl + C или ⌘ + C.');
        const out = add(scene, 'textarea', 'manual-copy');
        out.readOnly = true;
        out.setAttribute('aria-label', 'Текст для копирования');
        out.value = text;
        out.focus();
        out.select();
        out.onblur = () => out.remove();
      }
    });
    inputs[0].oninput();
  }

  function routes({draw, choose, status}, hills) {
    const locations = hills ? [
      [65,140,'Долина',55,8], [199,53,'Уступ',40,13], [352,53,'Скала',40,19],
      [184,218,'Роща',46,9], [342,215,'Деревня',54,15], [479,140,'Башня',44,24]
    ] : [
      [90,121,'Пристань',60], [270,54,'Мост',42], [270,188,'Тоннель',48],
      [443,121,'Маяк',52]
    ];
    const paths = hills ? [[0,1,2,5],[0,3,4,5]] : [[0,1,3],[0,2,3]];
    const info = hills ? [
      'Долина (8 м) → уступ (13 м) → скала (19 м) → башня (24 м). Раздели высокие подъёмы на ступени для прыжков.',
      'Долина (8 м) → роща (9 м) → деревня (15 м) → башня (24 м). Здесь можно идти пешком по плавному склону.'
    ] : [
      'Возьми ключ у пристани, перепрыгни пролом на мосту и открой решётку маяка.',
      'Подбери тот же ключ у пристани, пройди пригнувшись по тоннелю и открой решётку маяка.'
    ];
    choose(hills ? ['Прыжки','Пешком'] : ['Через мост','Через тоннель'], i => {
      const tracks = paths.map((path, j) => {
        const points = path.map(k => locations[k].slice(0,2).join(',')).join(' ');
        return `<polyline points="${points}" stroke="${i===j?'#ffc777':'#768199'}" stroke-width="5" fill="none" stroke-dasharray="${i===j?'none':'6 7'}"/>`;
      });
      const circles = locations.map(([x,y,name,r,h],j) => {
        const active = paths[i].includes(j);
        const below = hills ? h+' м' : ['Ключ','','','Решётка'][j];
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${active?'#284463':'#222935'}" stroke="${active?'#ffc777':'#566782'}" stroke-width="2"/>
          ${label(x,y+(below?-3:6),name,20)}${label(x,y+20,below,19,'#b8dbfe')}`;
      });
      draw(tracks.join('')+circles.join(''), hills ? 281 : 249);
      status(info[i] + (hills ? ' Число в круге — высота, размер круга — площадь.' : ''));
    });
  }

  function room({draw, choose, status}) {
    const tips = [
      'Floor. Одна клетка равна одной единице. Сторона пола занимает десять клеток.',
      'Corridor. Две стены по краям оставляют свободным путь вдоль X.',
      'Room. Четыре части Doorway оставляют с каждой стороны проход шириной 3 единицы.'
    ];
    choose(['Floor','Corridor','Room'], i => {
      draw(`<g transform="translate(155 12)">
        <rect width="230" height="230" fill="#263950"/>
        ${grid(11, j => `<path d="M0 ${j*23}h230M${j*23} 0v230" stroke="#59677b"/>`)}
        ${i > 0 ? '<path d="M0 0h230v23H0ZM0 207h230v23H0Z" fill="#8fbaff"/>' : ''}
        ${i > 1 ? grid(4, j => `<rect x="${j%2*207}" y="${j<2?11.5:149.5}" width="23" height="69" fill="#ffd297"/>`) : ''}
        <path d="M-30 115H265l-10 -9m10 9l-10 9" fill="none" stroke="#70e3be" stroke-width="4"/>
        ${label(286,122,'X',22)}${label(-36,25,'Z ↑',22)}
      </g>`,255);
      status(tips[i]);
    });
  }

  function height({draw, range, status}) {
    const h = range('Высота в центре', 0, 60, 8, 1, update);
    function update() {
      const y = 202-h()*3;
      draw(`
        <path d="M54 22H507M54 202H507" stroke="#677185"/>
        <path d="M54 178H126C202 178 202 ${y} 280 ${y}S368 178 440 178H507V202H54Z" fill="#2e736c"/>
        <path d="M54 178H507" stroke="#a2f2cb" stroke-dasharray="6 5"/>
        <path d="M280 12V202" stroke="#d5e7ff" opacity=".65"/>
        ${label(28,29,'60')}${label(28,183,'8')}${label(28,211,'0')}
        <circle cx="280" cy="${y}" r="6" fill="#ffce76"/>
        ${label(324,y-6,h()+' м',19,'#ffce76')}`,220);
      status(`От уровня 8 м ${h()===8?'нет перепада':h()>8?'подъём на '+(h()-8)+' м':'впадина на '+(8-h())+' м'}. До нижнего предела ещё ${h()} м, до верхнего — ${60-h()} м.`);
    }
    update();
  }

  function valley([sky, peak, field, path, stone], sun = '', lights = '') {
    return `
      <rect width="540" height="214" fill="${sky}"/>${sun}
      <path d="M0 79L80 17L166 113L247 53L314 116L472 38L540 86V162H0Z" fill="${peak}"/>
      <path d="M0 142L75 104L212 137L372 93L447 91L540 117V214H0Z" fill="${field}"/>
      <path d="M386 97Q307 125 353 130C512 151 197 164 273 214H149C175 157 465 151 327 135Q284 127 377 97Z" fill="${path}"/>
      <g fill="${stone}"><path d="M355 98V45H404V97ZM29 168L56 83L81 168ZM87 189L118 96L145 189ZM444 188L488 67L521 188Z"/>
      <path d="M346 46L379 14L413 46Z" fill="${path}"/></g>
      <path d="M376 98V76Q382 66 388 76V98Z" fill="#172138"/>
      ${lights}`;
  }

  function palette({scene, draw, choose, status}) {
    const samples = [
      ['#ffdeb0','#b56249','#a2562c','#ffd594','#513744'],
      ['#c2eaff','#749dcf','#38617c','#a8eff3','#252f53']
    ];
    choose(['Осенний перевал','Снежная долина'], i => {
      const colors = samples[i];
      draw(valley(colors),214);
      const swatches = add(scene, 'div', 'swatches');
      for (const color of colors) {
        const el = add(swatches, 'span', '', color);
        el.style.borderColor = color;
      }
      status('Слева направо идут небо, горы, земля, тропа и силуэты. Закрой тропу рукой. Легко ли теперь понять, как дойти до башни?');
    });
  }

  function light({draw, range, button, status}) {
    const angle = range('Rotation X · градусы', 0, 270, 90, 90, update);
    const point = button('Point Light', () => toggle(point));
    const spot = button('Spot Light', () => toggle(spot));
    for (const el of [point, spot]) el.setAttribute('aria-pressed','false');
    function toggle(el) {
      el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true'));
      update();
    }
    function update() {
      const index = angle()/90;
      const colors = [
        ['#f1b38e','#905568','#524353','#ca886a','#3d3246'],
        ['#a1ddfa','#7495be','#408178','#ebdbab','#264c54'],
        ['#b77e99','#704970','#43395a','#b87369','#2b263d'],
        ['#13203d','#263758','#1c2b48','#425372','#101b35']
      ];
      const sun = index === 3 ? '' : `<circle cx="${[32,270,515][index]}" cy="${index===1?32:73}" r="24" fill="#fff2be"/>`;
      let lights = '<path d="M303 181V127" stroke="#1a1d28" stroke-width="6"/>';
      if (point.ariaPressed === 'true') lights += `
        <defs><radialGradient id="lamp"><stop stop-color="#ffedba"/><stop offset="1" stop-color="#ffab44" stop-opacity="0"/></radialGradient></defs>
        <circle cx="303" cy="129" r="79" fill="url(#lamp)"/>
        <circle cx="303" cy="129" r="7" fill="#fffbec"/>`;
      if (spot.ariaPressed === 'true') lights += `
        <path d="M465 122L356 46V99Z" fill="#ffdc87" opacity=".45"/>
        <ellipse cx="375" cy="75" rx="21" ry="26" fill="#ffef9d" opacity=".55"/>`;
      draw(valley(colors[index], sun, lights),214);
      status(['Лучи идут вдоль земли.', 'Лучи падают сверху.', 'Свет идёт вдоль земли с другой стороны.', 'Свет снизу. Попробуй включить фонарь и прожектор.'][index] +
        ' В этой схеме фон меняется вместе с солнцем. В Unity проверь его отдельно.');
    }
    update();
  }

  function sound({draw, range, choose, status}) {
    let spatial;
    const distance = range('Расстояние в метрах', 0, 10, 4, 0.5, update);
    choose(['2D','3D · Linear'], i => {spatial = i; update();},1);
    function update() {
      const gain = spatial ? Math.max(0, Math.min(1, (6-distance())/5)) : 1;
      const x = 49 + distance()*44;
      draw(`
        <path d="M49 99H489" stroke="#77879a" stroke-width="3"/>
        <path d="M93 31V109M313 31V109" stroke="#ffce7e" stroke-dasharray="4 5"/>
        ${grid(11,i=>label(49+i*44,129,i,17))}
        <path d="M49 94C8 90 47 55 41 37Q63 48 62 67L69 55Q85 84 49 94" fill="#ff975f"/>
        <path d="M49 94Q30 87 52 64Q66 85 49 94" fill="#ffe998"/>
        <g transform="translate(${x} 53)" fill="#b9e2ff" stroke="#0c182c" stroke-width="2">
          <circle cy="-18" r="12"/><rect x="-12" width="24" height="44" rx="7"/>
        </g>
        <rect x="49" y="149" width="440" height="13" rx="6" fill="#3c465b"/>
        <rect x="49" y="149" width="${440*gain}" height="13" rx="6" fill="#76dabd"/>`,182);
      status(`Уровень сигнала ${Math.round(100*gain)} %. ` + (spatial ?
        'До 1 м сигнал полный. Дальше он равномерно убывает до нуля на 6 м.' :
        'В режиме 2D расстояние до источника не влияет на громкость.'));
    }
  }

  const demos = {windows, ground, parent, prefab, tiles, brief, room, height, palette, light, sound,
    map: ui => routes(ui, false), hills: ui => routes(ui, true)};
  for (const el of document.querySelectorAll('.workshop')) {
    demos[el.dataset.demo](controls(el));
  }
})();
