// Small, deterministic models for the exercises. All changes stay in this page.
(() => {
  const num = value => Number(value.toFixed(3)).toLocaleString('ru-RU');
  const models = {
    2: {
      title: 'Путь за одну секунду', actions: ['30 кадров', '60 кадров', 'Сменить скорость'],
      start: {fps:30, speed:1.2},
      step(s,i) { if (i===2) s.speed=s.speed===5?1.2:5; else s.fps=i?60:30; },
      view: s => [['Скорость',num(s.speed)],['Кадров',s.fps],['Шаг',num(s.speed/s.fps)],['Путь за 1 с',num(s.speed)]],
      note: s => num(s.speed)+' ÷ '+s.fps+' ≈ '+num(s.speed/s.fps)+' за кадр. При удвоении частоты шаг уменьшается вдвое.'
    },
    3: {
      title: 'Мост с ускорителем', actions:['Ходьба / бег','Войти','Выйти'],
      start:{run:false,bridge:false},
      step(s,i) { if(i===0) s.run=!s.run; else s.bridge=i===1; },
      view: s => [['Движение',s.run?'Бег':'Ходьба'],['На мосту',s.bridge?'Да':'Нет'],['runSpeed',s.bridge?'22,5':9],['Скорость',s.run?(s.bridge?'22,5':9):5]],
      note: s => (s.bridge?'9 × 2,5 = 22,5. ':'Вне зоны runSpeed равен 9. ')+(s.run?'При беге используется runSpeed.':'Для ходьбы используется другое поле speed.')
    },
    4: {
      title:'Вход в зону',actions:['На батут','Сойти','Телепорт','В ловушку'],
      start:{place:'Старт',jump:2,message:'Сравни позицию и силу прыжка.'},
      step(s,i) { s.place=['Батут','Площадка','Выход','Старт'][i]; s.jump=i===0?10:2;
        s.message=['Теперь можно прыгнуть выше.','После выхода сила обычная.','После выхода с площадки координаты меняются на позицию выхода.','Текущая сцена загрузилась заново.'][i]; },
      view:s=>[['Место',s.place],['jumpStrength',s.jump]],note:s=>s.message
    },
    5: {
      title:'Вызов метода',actions:['TakeDamage(2)','TakeDamage(3)'],
      start:{hp:10,msg:'До первого вызова здоровье равно 10.'},
      step(s,i){ s.msg=s.hp+' − '+(i+2)+' = '+(s.hp-i-2)+'. '+(s.hp<=i+2?'Проверку проигрыша добавим на уроке об условиях.':'Значение осталось в поле героя.');s.hp-=i+2; },
      view:s=>[['health',s.hp],['Вызовов',s.count]],note:s=>s.msg
    },
    6: {
      title:'Сбор предметов',actions:['Монета слева','Монета справа','Шар в цель','Промах'],
      start:{gold:0,foe:true,msg:'Две монеты и один противник на сцене.'},
      step(s,i){
        if(i<2){ s.msg=s[i]?'На этом месте уже нет монетки.':'CollectCoins() прибавил одно очко. Копия монеты исчезла.'; if(!s[i]) s.gold++; s[i]=true; }
        else { s.msg=i===2&&s.foe?'Цель и шар исчезли, счёт монет не изменился.':'Шар исчез через три секунды.'; if(i===2) s.foe=false; }
      },
      view:s=>[['Player.coins',s.gold],['Осталось монет',2-s.gold],['Противник',s.foe?'На месте':'Исчез']],note:s=>s.msg
    },
    7: {
      title:'Состояние лифта',actions:['Встать','Шаг времени','Сойти'],
      start:{height:0,dir:1,active:false},
      step(s,i){
        if (i!==1) s.active=!i;
        else if(s.active) {s.height+=s.dir*2; if (s.height===6||s.height===0) s.dir*=-1;}
      },
      view:s=>[['isActive',String(s.active)],['Высота',s.height],['Направление',s.dir===1?'Вверх':'Вниз']],
      note:s=>s.active?'Один шаг равен секунде. На отметках 0 и 6 направление меняется.':'Без игрока шаг времени не меняет высоту.'
    },
    8: {
      title:'Показания HUD',actions:['Взять монету','Потерять 2 жизни','Вернуть жизнь'],
      start:{hp:10,gold:0},
      step(s,i){ if(!i) s.gold++; else s.hp=Math.min(10,s.hp+(i===1?-2:1)); if(s.hp<=0){s.hp=10;s.gold=0;s.restart=true;}else s.restart=false; },
      view:s=>[['health',s.hp],['Шкала',s.hp*10+' %'],['coins',s.gold],['Текст','«'+s.gold+'»']],
      note:s=>s.restart?'Сцена перезапущена. Сначала герой снова имеет 10 жизней.':'Максимум равен 10. Каждая жизнь занимает десятую часть шкалы.'
    },
    9: {
      title:'Найди владельца метода',actions:['Health','CoinsCounter','FireballAttack'],
      start:{task:0,msg:'Кто изменяет число монет?'},
      step(s,i){if(s.task===3)return;
        if(i===[1,2,0][s.task]) {s.task++;s.msg=['','Верно. Кто проверяет щелчок и создаёт шар?','Верно. Кто снимает жизни?','Все три связи найдены. Теперь можно отключить магию отдельно.'][s.task];}
        else s.msg=['Поищи поле coins.','Поищи поле attackPoint.','Поищи поле currenthealth.'][s.task]; },
      view:s=>[['Метод',['CollectCoins()','Update()','TakeDamage()','Готово'][s.task]],['Связи',s.task+' из 3']],note:s=>s.msg
    },
    10: {
      title:'Снег и костёр',actions:['10 с на снегу','10 с у костра','1 с на снегу'],
      start:{temp:36.6,age:0,hp:10,cooldown:1},
      step(s,i){for(let j=0;j<(i===2?1:10);j++){
        const hot=i===1&&s.age<15;
        s.temp=Number(Math.min(36.6,s.temp+(hot?0.05:-0.05)).toFixed(2));s.age++;
        if(s.temp<=34 && --s.cooldown<=0){s.hp-=2;s.cooldown=2;}
        if(s.hp<=0) { Object.assign(s,this.start);s.restart=true;break; }
        s.restart=false;
      }},
      view:s=>[['Прошло',s.age+' с'],['Температура',num(s.temp)+'°'],['Гореть ещё',Math.max(0,15-s.age)+' с'],['Здоровье',s.hp]],
      note:s=>s.restart?'Здоровье закончилось. Сцена открылась заново.':s.age>=15?'Костёр погас. Урон начинается при температуре 34 и ниже.':'Огонь горит 15 секунд с начала уровня, даже когда герой далеко.'
    }
  };
  // The graphic repeats the numbers in the labelled fields below it.
  function graphic(id,s) {
    const bar=(x,y,w,h,p,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#374355" rx="5"/><rect x="'+x+'" y="'+y+'" width="'+Math.max(0,Math.min(1,p))*w+'" height="'+h+'" fill="'+color+'" rx="5"/>';
    const label=(x,y,t,color='#c4cfdf')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="Segoe UI, sans-serif" font-size="14" font-weight="600">'+t+'</text>';
    const mint='#75e1c0',blue='#91beff',gold='#f5c477',red='#fc978a';
    const dot=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+c+'"/>';
    let body='';
    if(id===2){
      for(const [j,fps] of [30,60].entries()){
        const y=22+j*38,dist=296*s.speed/5;
        body+=label(8,y+5,fps+' FPS',s.fps===fps?mint:blue)+bar(86,y-3,296,6,0,blue);
        for(let i=1;i<=fps;i++) body+='<path stroke="'+(s.fps===fps?mint:blue)+'" stroke-width="1.5" d="M'+(86+dist*i/fps)+' '+(y-7)+'v14"/>';
        body+=dot(86+dist,y,s.fps===fps?mint:blue);
      }
    }else if(id===3){
      body=label(8,24,'Ходьба')+bar(110,12,270,13,5/22.5,s.run?blue:mint)+label(8,62,'Бег')+bar(110,50,270,13,s.bridge?1:9/22.5,s.run?mint:blue);
    }else if(id===4){
      ['Старт','Батут','Площадка','Выход'].forEach((word,i)=>{
        body+=bar(6+i*98,39,87,9,1,word===s.place?mint:'#465774')+label(15+i*98,70,word);
        if(word===s.place) body+=dot(50+i*98,23,gold);
      });
    }else if(id===5||id===8){
      body=label(8,30,'Здоровье')+bar(104,13,274,20,s.hp/10,red);
      for(let j=1;j<10;j++)body+='<path d="M'+(104+27.4*j)+' 13v20" stroke="#171a21" stroke-width="2"/>';
      body+=id===5?label(105,64,'10 − '+(10-s.hp)+' = '+s.hp):dot(18,59,gold)+label(38,64,'× '+s.gold,gold);
    }else if(id===6){
      body=bar(8,55,370,6,1,'#435574')+label(12,31,'Монеты');
      for(let j=0;j<2;j++)body+=dot(110+36*j,28,s[j]?'#384353':gold);
      body+=label(235,31,'Цель')+dot(310,28,s.foe?red:'#384353');
    }else if(id===7){
      const y=68-s.height*8;
      body=label(8,21,'Верх')+label(8,73,'Низ')+'<path d="M73 17H380M73 68H380" stroke="#687c93" stroke-dasharray="5 5"/>'+bar(145,y-4,110,8,1,mint);
      if(s.active)body+=dot(200,y-13,gold);
    }else if(id===9){
      ['Монеты','Магия','Здоровье'].forEach((word,j)=>{
        body+=label(14+j*132,33,word,j<s.task?mint:blue)+bar(12+j*132,49,107,9,Number(j<s.task),mint);
      });
    }else if(id===10){
      body=label(8,25,'Холод',blue)+label(311,25,'Норма',mint)+bar(13,39,363,14,(s.temp-33)/3.6,s.temp<=34?red:blue);
      body+='<path d="M114 31v28" stroke="'+red+'" stroke-width="3"/>'+label(97,76,'34°',red);
    }
    return '<svg viewBox="0 0 400 82" aria-hidden="true">'+body+'</svg>';
  }
  for (const box of document.querySelectorAll('[data-model]')) {
    const model=models[box.dataset.model];
    const state={...model.start,count:0};
    box.innerHTML='<div class="u1-bar"><b>'+model.title+'</b><span>Модель</span></div><div class="lab-values"></div><div class="u1-tools"></div><p role="status"></p>';
    const graph=document.createElement('div');
    graph.className='lab-graph';
    box.querySelector('.lab-values').before(graph);
    const render=()=>{
      graph.innerHTML=graphic(Number(box.dataset.model),state);
      box.querySelector('.lab-values').innerHTML=model.view(state).map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('');
      box.querySelector('p').textContent=model.note(state);
    };
    [...model.actions,'Сначала'].forEach((word,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=word;
      button.addEventListener('click',()=>{
        if (i===model.actions.length) {
          for (const key in state) delete state[key];
          Object.assign(state,model.start,{count:0});
        } else { state.count++;model.step(state,i); }
        render();
      });
      box.querySelector('.u1-tools').append(button);
    });
    render();
  }
})();
