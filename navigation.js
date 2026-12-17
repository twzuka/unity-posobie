(() => {
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => Array.from(root.querySelectorAll(q));
  const byId = id => document.getElementById(id);
  const paths = {
    panel:'M3 4h18v16H3zM9 4v16',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    bookmark:'M6 3h12v18l-6-4-6 4z',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
    box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
    peaks:'M2 19l6-11 4 6 4-9 6 14H2ZM13 11l3 2 3-2',
    code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    down:'M6 9l6 6 6-6', right:'M9 6l6 6-6 6',
    keys:'M2 5h20v14H2zM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 15h8',
    fix:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01',
    words:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
    tick:'M4 13l5 5L20 6', close:'M5 5l14 14M19 5 5 19',
    arrow:'M4 12h16m-6-6 6 6-6 6'
  };
  const icon = key => '<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
  $$('[data-icon]').forEach(el => el.innerHTML=icon(el.dataset.icon));
  const main=$('main'), rail=$('#rail'), home=$('#toc'), saved=$('#saved'), dialog=$('#finder'), query=$('#query');
  const mobile=matchMedia('(max-width: 900px)');
  const pages=$$('main > section.sec');
  const titles = new Map(pages.map(p=>[p,$('h2',p).textContent.trim()]));
  const groups=['Основы Юнити','Дизайн 3D-уровней','Программирование на C#','Справочник'];
  const routes=['basics','design','programming','reference'];
  const logos=['box','peaks','code','words'];
  const groupOf = p => p.hasAttribute('data-module') ? Number(p.dataset.module) : p.classList.contains('u1') ? 2 : 3;
  const chapters=groups.map((_,i)=>pages.filter(p=>groupOf(p)===i));
  const units=chapters.slice(0,3).flat();
  const side=new Map(), listings=new Map(), menus=[];
  const filters=new Map();
  let hintOrigin=null;
  const store = {
    get(k,def) { try{return JSON.parse(localStorage.getItem('unity-book:'+k))??def;}catch{return def;} },
    set(k,value) { try{localStorage.setItem('unity-book:'+k,JSON.stringify(value));}catch{} }
  };
  // The first 19 topics used to link to individual cards by their position.
  const oldSteps = {
    ch1:'engine hub hub', ch2:'ch2 ch2 hub hub hub', ch3:'ch3 ch3 ch2 ch4 ch4',
    ch4:'ch4 ch4 ch4 ch4', ch5:'family family local',
    ch6:'ch6 ch6 branches-tree branches-tree check-tree ch6',
    ch7:'mesh mesh mesh mesh', ch8:'ch8 ch8 ch8 surface surface glass glass',
    ch9:'ch9 ch9 ch9 ch9', ch10:'assets greybox rooms rooms rooms',
    ch11:'ch11 ch11 playtest peer-plan', ch12:'ch12 ch12 ch12',
    ch13:'terrain terrain terrain height terrace', ch14:'layers normal layers water water water',
    ch15:'light-design lantern sun lantern spot bake light-design light-design',
    ch16:'engine idea brief paths map bubbles orient style board',
    ch17:'camp camp camp camp smoke smoke smoke smoke smoke-color smoke-color flame flame',
    ch18:'ch18 ch18 ch18 ch18 ch18', ch19:'ch19 ch19 ch19 ch19 ch19'
  };
  function resolve(id) {
    const match=/^(ch\d+)-part-(\d+)$/.exec(id);
    const step=match && oldSteps[match[1]]?.split(' ')[Number(match[2])-1];
    return byId(step || id);
  }
  const finished=new Set(store.get('finished',[]));
  if(!store.get('merged-lessons',false)){
    const original=[...finished];
    for(const p of chapters[0].concat(chapters[1])){
      const oldTopics=Object.keys(oldSteps).filter(id=>p.contains(byId(id)));
      if(!oldTopics.every(id=>finished.has(id)))finished.delete(p.id);
    }
    store.set('finished',[...finished].filter(id=>units.includes(byId(id))));
    store.set('merged-lessons',{previous:original});
  }
  const done=new Set([...finished].filter(id=>units.includes(byId(id))));
  // Keep a bookmark's old destination even when it is now a step inside a lesson.
  const stars=new Map();
  for(const id of store.get('stars',[])){
    const target=resolve(id);
    const page=target?.closest('main > section.sec');
    if(page && !stars.has(page.id))stars.set(page.id,target.id);
  }
  let last=resolve(store.get('place',''))?.id, current=null, shelf=0;
  function node(tag,cls,text) {
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    if(text) el.textContent=text;
    return el;
  }
  function link(id,cls,text) {
    const a=node('a',cls,text);
    a.href='#'+id;
    return a;
  }
  function catalogItem(p){
    const row=link(p.id,'topic-row');
    row.dataset.group=groupOf(p);
    const marker=node('i','mark');
    marker.innerHTML=icon(groupOf(p)===3?p.id:'tick');
    const words=node('span');
    words.append(node('strong','',titles.get(p)));
    const tags=$$('.u1-road a',p).map(a=>a.lastChild.textContent);
    const brief=tags.length ? tags.slice(0,4).join(' · ') : {
      keys:'Редактор и Game · Кисти Terrain · Интерфейс и код',
      fix:'Настройки сцены · Свет и звук · Ошибки Console',
      words:'Объекты и материалы · Ландшафт · Классы и методы C#'
    }[p.id];
    words.append(node('small','',brief));
    row.append(marker,words);
    row.insertAdjacentHTML('beforeend',icon('right'));
    row.classList.toggle('done',done.has(p.id));
    return row;
  }
  groups.forEach((name,g)=>{
    const tab=link(routes[g],'shelf');
    tab.dataset.group=g;
    tab.innerHTML=icon(logos[g]);
    tab.append(name,node('small','',chapters[g].length));
    $('#shelves').append(tab);
    const list=node('div','topic-list');
    list.dataset.group=g;
    list.hidden=true;
    $('#catalog').append(list);
    let menu=$('#refs');
    if (g<3) {
      const d=node('details','section-menu');
      d.dataset.group=g;
      const summary=node('summary');
      summary.innerHTML=icon(logos[g])+'<span>'+name+'</span>'+icon('down');
      menu=node('div','links');
      d.append(summary,menu);
      menus.push(d);
      $('#sections').append(d);
      d.addEventListener('toggle',()=>{
        if (d.open) menus.filter(x=>x!==d).forEach(x=>x.open=false);
      });
    }
    chapters[g].forEach(p=>{
      const a=link(p.id,g===3?'rail-link':'lesson-link');
      if(g===3)a.innerHTML=icon(p.id);
      else a.innerHTML='<i class="mark">'+icon('tick')+'</i>';
      a.append(node('span','',titles.get(p)));
      menu.append(a);
      side.set(p,a);
      const row=catalogItem(p);
      list.append(row);
      listings.set(p,row);
      p.dataset.group=g;
    });
  });
  function setShelf(i){
    shelf=i;
    $$('.shelf').forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    $$('#catalog .topic-list').forEach((list,k)=>list.hidden=k!==i);
  }
  const star=$('#star');
  function updateProgress() {
    $('#star-count').textContent=stars.size;
    $('#count').textContent=done.size+' из '+units.length;
    $('#total').max=units.length;
    $('#total').value=done.size;
    for (const p of units) {
      const ok=done.has(p.id);
      side.get(p).classList.toggle('done',ok);
      listings.get(p).classList.toggle('done',ok);
      const b=$('.complete',p);
      b.setAttribute('aria-pressed',String(ok));
      b.innerHTML=icon('tick')+(ok?'Тема пройдена':'Отметить пройденной');
    }
    const marked=stars.has(current?.id);
    star.setAttribute('aria-pressed',String(marked));
    star.title=marked?'Убрать из закладок':'Добавить в закладки';
    star.setAttribute('aria-label',star.title);
    const bookmarks=$('#bookmarks');
    bookmarks.replaceChildren();
    if (!stars.size) bookmarks.append(node('p','empty-state','Открой тему и нажми значок закладки вверху. Здесь появится ссылка на неё.'));
    for(const [id,step] of stars){
      const item=node('div','bookmark-item');
      const remove=node('button','icon');
      remove.innerHTML=icon('close');
      remove.setAttribute('aria-label','Убрать из закладок · '+titles.get(byId(id)));
      remove.addEventListener('click',()=>toggleStar(id));
      const row=catalogItem(byId(id));
      row.href='#'+step;
      if(id!==step)$('small',row).textContent=$('h3',byId(step))?.textContent||titles.get(byId(id));
      item.append(row,remove);
      bookmarks.append(item);
    }
    const lastPage=byId(last)?.closest('main > section');
    const resume=$('#resume');
    if(lastPage&&units.includes(lastPage)){
      resume.href='#'+last;
      resume.textContent='Продолжить';
      resume.title=titles.get(lastPage);
      resume.nextElementSibling.href='#'+(groupOf(lastPage)===2?'ch1':'ch20');
      resume.nextElementSibling.textContent=groupOf(lastPage)===2?'К основам':'Перейти к C#';
    }
    if(!resume.querySelector('svg')) resume.insertAdjacentHTML('beforeend',icon('arrow'));
  }
  function toggleStar(id){
    if(stars.has(id))stars.delete(id);
    else stars.set(id,resolve(location.hash.slice(1))?.closest('article')?.id||id);
    store.set('stars',[...stars.values()]);
    updateProgress();
  }
  star.addEventListener('click',()=>{ if(current)toggleStar(current.id); });

  // A pasted Console line can include a path, position and English message.
  function searchTerm(value) {
    const text=normal(value);
    const code=text.match(/\bcs\d{4}\b/);
    if(code)return code[0];
    const exception=text.match(/\b(\w+exception)\s*:/);
    if(exception)return exception[1];
    return text;
  }
  function matchText(text){
    return text.replace(/\bcontrol\b/g,'ctrl').replace(/\b(?:cmd|command)\b/g,'⌘')
      .replace(/[’‘]/g,"'").replace(/\s*\+\s*/g,'+').replace(/\(\)/g,'')
      .replace(/^(ctrl|alt|shift|⌘) ([a-z])$/,'$1+$2');
  }
  function referenceTools(p,items){
    const blocks=$$('.ref-block',p);
    const panel=node('div','ref-tools');
    const box=node('div','filter');
    box.innerHTML=icon('search');
    const input=node('input','filter-input');
    input.type='search';
    input.placeholder={keys:'Клавиша или действие',fix:'Симптом или код',words:'Найти термин'}[p.id];
    input.setAttribute('aria-label',input.placeholder);
    const count=node('span');
    count.setAttribute('role','status');
    box.append(input,count);
    const select=node('select');
    select.setAttribute('aria-label','Тема');
    const tabs=node('div','ref-tabs');
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','Модуль');
    const empty=node('div','ref-empty');
    const reset=node('button','','Сбросить фильтры');
    empty.append(node('p','','Совпадений нет. Попробуй одно слово или выбери все темы.'),reset);
    panel.append(box,select,tabs);
    $('.sec-head',p).after(panel,empty);
    let module=-1;
    function filter(scroll=false) {
      const term=searchTerm(input.value);
      const words=matchText(term).split(/\s+/);
      const visible=new Set();
      let found=0;
      for(const item of items){
        const {el,block,hay}=item;
        const inTopic=!select.value || block===blocks[Number(select.value)];
        const inModule=module<0 || Number(block.dataset.group)===module;
        const hit=term.length===1 && p.id==='keys' && /[a-z]/.test(term)
          ? $$('.entry-link kbd',el).some(k=>normal(k.textContent)===term)
          : words.every(word=>hay.includes(word));
        el.hidden=!(inModule && inTopic && hit);
        if(!el.hidden){visible.add(block);found++;}
      }
      for(const block of blocks)block.hidden=!visible.has(block);
      count.textContent=found+' из '+items.length;
      empty.hidden=found>0;
      if(scroll){
        // The toolbar sticks to the screen. Its preceding heading stays in the page flow.
        const headingBottom=panel.previousElementSibling.getBoundingClientRect().bottom;
        const headerBottom=$('.top').getBoundingClientRect().bottom;
        if(headingBottom<headerBottom)window.scrollBy({top:headingBottom-headerBottom,behavior:'instant'});
      }
    }
    function choose(n,scroll=true){
      module=n;
      Array.from(tabs.children).forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i-1===n)));
      select.replaceChildren(new Option('Все темы',''));
      blocks.forEach((block,i)=>{
        if(n<0 || Number(block.dataset.group)===n)select.add(new Option($('h3',block).lastChild.textContent,String(i)));
      });
      filter(scroll);
    }
    ['Все','Основы Юнити','Дизайн уровней','C#'].forEach((text,i)=>{
      const tab=node('button','',text);
      tab.dataset.group=i===0?3:i-1;
      tab.onclick=()=>choose(i-1);
      tabs.append(tab);
    });
    input.oninput=select.onchange=()=>filter(true);
    reset.onclick=()=>{input.value='';choose(-1);input.focus({preventScroll:true});};
    filters.set(p,target=>{
      if(target!==p && target.closest('[hidden]')){
        input.value='';
        choose(-1,false);
      }
    });
    choose(-1,false);
  }
  // Label the reading stops before indexing them. Each search result gets a direct link.
  const index=[];
  pages.forEach((p,i)=>{
    const title=titles.get(p);
    const group=groupOf(p);
    const isLesson=group<3;
    const topics=$$(isLesson?'article':'.ref-list > li',p);
    const references=[];
    const entry=(target,heading,body,priority=2)=> {
      index.push({id:target.id,heading,body,title,group,priority,
        key:matchText(normal(heading)), hay:matchText(normal(body))});
    };
    entry(p,title,$('.sec-head p,.u1-title p',p)?.textContent||'',0);
    topics.forEach((item,j)=>{
      if(!item.id)item.id=p.id+'-part-'+(j+1);
      const h=$(isLesson?'h3':'h4',item)?.textContent.trim();
      if(!h)return;
      if(!isLesson){
        const block=item.closest('.ref-block');
        const body=[item.textContent,item.dataset.search,$('h3',block).lastChild.textContent].join(' ');
        references.push({el:item,block,hay:matchText(normal(body))});
        entry(item,h,body);
        return;
      }
      const copy=item.cloneNode(true);
      $$('.u1-file, .u1-pager, .experiment, .workshop',copy).forEach(x=>x.remove());
      entry(item,h,copy.textContent.replace(/\s+/g,' '));
      $$('.u1-file',item).forEach((f,k)=>{
        f.id='file-'+item.id+'-'+(k+1);
        const pre=$('[data-course-file]',f);
        entry(f,pre.dataset.courseFile+' · '+h,pre.textContent.replace(/\s+/g,' '),1);
      });
    });
    if(!isLesson)referenceTools(p,references);
    const end=node('nav','chapter-pagination');
    end.setAttribute('aria-label','Переход между темами');
    const next=pages[i+1],prev=pages[i-1];
    if(group<3){
      const b=node('button','complete');
      b.addEventListener('click',()=>{
        if(done.has(p.id))done.delete(p.id);else done.add(p.id);
        store.set('finished',[...done]);updateProgress();
      });
      end.append(b);
    }
    const pair=node('div','chapter-pair');
    for (const [adjacent,forward] of [[prev,false],[next,true]]){
      const dest=adjacent && (groupOf(adjacent)===3)===(group===3)?adjacent:null;
      const a=link(dest?.id||'toc','');
      a.append(node('small','',forward?'Дальше →':'← Назад'),node('span','',dest?titles.get(dest):'Содержание'));
      pair.append(a);
    }
    end.append(pair);p.append(end);
  });
  $$('.u1-checklist').forEach(list=>{
    const id='check:'+list.closest('article').id;
    const fields=$$('input',list);
    const saved=store.get(id,[]);
    fields.forEach((el,i)=>el.checked=!!saved[i]);
    list.addEventListener('change',()=>{
      store.set(id,fields.map(el=>el.checked));
      const output=$('output',list);
      if(output && output.id!=='u1-total')output.textContent=fields.filter(el=>el.checked).length+' из '+fields.length;
    });
    list.dispatchEvent(new Event('change'));
  });
  function isOpen(){ return mobile.matches ? document.body.classList.contains('drawer') : !document.body.classList.contains('narrow'); }
  function toggle(force) {
    const show=force??!isOpen();
    document.body.classList.toggle('drawer',mobile.matches&&show);
    document.body.classList.toggle('narrow',!mobile.matches&&!show);
    $('#shade').hidden=!(mobile.matches&&show);
    main.inert=!$('#shade').hidden;
    rail.inert=!show;
    $('#toggle').setAttribute('aria-expanded',String(show));
    if(!mobile.matches)store.set('side',show);
    if(show)reveal();
  }
  function reveal(){
    const a=side.get(current);
    if(!a||!isOpen())return;
    const scroller=$('.rail-scroll');
    const r=a.getBoundingClientRect(), bound=scroller.getBoundingClientRect();
    if(r.top<bound.top||r.bottom>bound.bottom)
      scroller.scrollTop+=r.top-bound.top-bound.height/2;
  }
  $('#toggle').onclick=()=>toggle();
  $('#shade').onclick=()=>toggle(false);
  const resize=()=>toggle(!mobile.matches&&store.get('side',true));
  mobile.addEventListener('change',resize);
  function route(){
    const id=location.hash.slice(1);
    const tab=routes.indexOf(id);
    const target=resolve(id);
    const page=target?.closest('main > section.sec')||null;
    // The reference card's own example may be in a different lesson.
    const origin=hintOrigin;
    const returning=origin && current?.contains(origin.card) && origin.hash===location.hash;
    origin?.button?.remove();
    hintOrigin=null;
    if(origin && target===origin.card && current?.contains(origin.link)){
      const back=node('button','term-return','← Вернуться к тексту');
      back.type='button';
      back.onclick=()=>history.back();
      target.append(back);
      hintOrigin={...origin,button:back};
    }
    const bookmarks=id==='saved';
    const atHome=!bookmarks&&!page;
    const g=page?groupOf(page):tab===-1?shelf:tab;
    current=page;
    setShelf(g);
    if (mobile.matches)toggle(false);
    home.hidden=!atHome;
    saved.hidden=!bookmarks;
    star.hidden=!page;
    pages.forEach(p=>p.hidden=p!==page);
    const heading=page?titles.get(page):bookmarks?'Закладки':'Содержание';
    document.title=heading+' · Пособие по Unity';
    const trail=$('#trail');
    trail.replaceChildren();
    if(page) trail.append(link(routes[g],'',groups[g]));
    else if(bookmarks) trail.textContent='Закладки';
    $$('#rail a').forEach(a=>{
      const on=page?side.get(page)===a:a.hash===(atHome?'#toc':'#saved');
      if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    menus.forEach((m,k)=>m.open=g===k&&!bookmarks);
    if(page) {
      if(filters.has(page))filters.get(page)(target);
      page.dispatchEvent(new CustomEvent('topicshow',{detail:target}));
      if(target.matches('details')) target.open=true;
      if(units.includes(page)){
        last=target.closest('article,.card')?.id || page.id;
        store.set('place',last);
      }
    }
    updateProgress();
    reveal();
    if(returning && origin.link.getClientRects().length){
      origin.link.focus({preventScroll:true});
      const offset=origin.link.getBoundingClientRect().top-origin.top;
      window.scrollBy({top:offset,behavior:'instant'});
    } else if(tab>=0&&window.scrollY>$('#shelves').offsetTop-72){
      $('#shelves').scrollIntoView({block:'start'});
    } else if(page&&target!==page) {
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:g===3?'instant':'auto'});
    } else {
      main.focus({preventScroll:true});
      window.scrollTo({top:0,left:0,behavior:'instant'});
    }
  }
  function normal(s) { return s.toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ').trim(); }
  function search(){
    const term=matchText(searchTerm(query.value));
    const items=term?index.map(item=>{
      const rank=item.key===term?0:item.key.startsWith(term)?1:item.key.includes(term)?2:item.hay.includes(term)?3:
        term.split(' ').every(t=>(item.key+' '+item.hay).includes(t))?4:5;
      return {item,rank};
    }).filter(m=>m.rank<5).sort((a,b)=>a.rank-b.rank||a.item.priority-b.item.priority).map(m=>m.item):[];
    const results=$('#results');
    results.replaceChildren();
    $('#result-status').textContent=term?(items.length?'Найдено · '+items.length:'Ничего не найдено. Попробуй название файла или другую часть слова.'):'Быстрый переход';
    const entries=term?items:['ch1','ch20','ch23','hud','keys','fix'].map(id=>index.find(m=>m.id===id));
    for(const m of entries){
      const a=link(m.id,'result');
      a.append(node('strong','',m.heading),node('small','',m.title===m.heading?groups[m.group]:m.title));
      results.append(a);
    }
  }
  function find(){
    if(dialog.open) return;
    if(mobile.matches) toggle(false);
    query.value='';
    search();
    dialog.showModal();
    query.focus();
  }
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();find();}
    if(e.key==='Escape'&&mobile.matches&&isOpen()){toggle(false);$('#toggle').focus();}
    if(!dialog.open)return;
    if(e.key==='Escape'){e.preventDefault();dialog.close();return;}
    const links=$$('#results a');
    const j=links.indexOf(document.activeElement);
    if(e.key==='Enter'&&e.target===query){e.preventDefault();links[0]?.click();}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      (links[j+(e.key==='ArrowDown'?1:-1)]||query).focus();
    }
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  query.addEventListener('input',search);
  $('#find').onclick=find;
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(a.hash==='#main'){e.preventDefault();main.focus();return;}
    if(a.matches('.ref-hint')){
      hintOrigin={link:a,top:a.getBoundingClientRect().top,hash:location.hash,card:byId(a.hash.slice(1))};
    }
    if(dialog.open)dialog.close();
    if(a.hash===location.hash){e.preventDefault();route();}
  });
  window.addEventListener('hashchange',route);
  resize();
  route();
})();
