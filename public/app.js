const me=JSON.parse(localStorage.getItem('leagueUser')||'null');
if(!me){location.href='/access';throw new Error('Требуется вход')}
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 trophy:'<path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-5 3h10m-8-3h6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
 log:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
 flag:'<path d="M5 22V3m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
};
function icon(n){return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>'}
const art=`<svg class="hero-art" viewBox="0 0 300 210" aria-hidden="true"><defs><linearGradient id="gold" x2=".8" y2="1"><stop stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffd55c"/><stop offset="1" stop-color="#f2a52c"/></linearGradient></defs>
<ellipse cx="157" cy="190" rx="99" ry="12" fill="#38246f" opacity=".23"/>
<g transform="rotate(-9 152 108)"><path d="M107 48H83v17c0 25 15 38 37 40M190 48h24v17c0 25-15 38-37 40" fill="none" stroke="#f8b735" stroke-width="10" stroke-linejoin="round"/>
<path d="M102 39h93l-7 47c-4 23-19 35-40 35s-36-12-40-35z" fill="url(#gold)" stroke="#d9952c" stroke-width="2"/>
<path d="M110 46h13l5 42c2 13 8 22 17 28-19-4-27-15-30-33z" fill="#fff1a3" opacity=".8"/>
<path d="M141 118h15v23l16 11v9h-47v-9l16-11z" fill="url(#gold)" stroke="#d9952c" stroke-width="2"/>
<path d="M122 160h56l7 16h-70z" fill="#533795"/><path d="M114 176h72v9h-72z" fill="#342366"/>
<path d="m149 56 6 13 15 2-11 10 3 15-13-7-13 7 3-15-11-10 15-2z" fill="#e69b25" stroke="#c88721" stroke-width="1.5"/></g>
<g fill="#ffe17a"><path d="m53 39 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="m240 98 3 7 7 3-7 2-3 8-3-8-7-2 7-3z"/></g>
<g fill="#cab7ff"><circle cx="65" cy="120" r="4"/><circle cx="225" cy="29" r="4"/><path d="m248 56 9-5 3 5-9 5zM77 21l5 3-4 8-5-3z"/></g><path d="m49 83 8 3-2 5-8-3zM212 140l8 3-3 6-8-3z" fill="#ffb5a0"/></svg>`;
const nav=[['home','grid','Обзор'],['enrollments','log','Заявки'],['ratings','trophy','Рейтинги'],['events','calendar','Мероприятия'],['classes','users','Классы'],['students','user','Участники'],['history','log','Журнал баллов'],['council','flag','Совет школы'],['achievements','star','Достижения'],['projects','calendar','Проекты'],['reports','log','Отчёты'],['settings','flag','Настройки'],['teacher','grid','Кабинет педагога'],['teacherClass','users','Мой класс'],['attendance','calendar','Участие'],['cabinet','user','Личный кабинет'],['myEvents','calendar','Мои мероприятия'],['myProgress','star','Мой прогресс']];
let data, page='home', rating='class', role=me.role==='куратор'?'curator':me.role==='учитель'?'teacher':'student', teacherClass=null;
const roleNav={curator:['home','enrollments','ratings','events','classes','students','history','council','achievements','projects','reports','settings'],student:['cabinet','myEvents','myProgress'],teacher:['teacher','teacherClass','attendance']};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const score=(type,id)=>data.awards.filter(a=>a[type+'Id']===id).reduce((s,a)=>s+a.points,0);
const myStudent=()=>role==='student'?data.students.find(s=>s.id===me.studentId)||null:null;
function ranked(type){return (type==='class'?data.classes:data.students).map(x=>({...x,points:score(type,x.id)})).sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name,'ru'))}
const cls=id=>data.classes.find(c=>c.id===id)?.name||'—';
function date(s){return new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'}).replace(' г.','')}
function button(label,action,style='primary',ico='plus'){return '<button class="btn '+style+'" data-action="'+action+'">'+(ico?icon(ico):'')+label+'</button>'}
function rankTable(type,limit=100){return '<div class="rank-list">'+ranked(type).slice(0,limit).map((x,i)=>'<div class="rank-row"><span class="rank r'+(i+1)+'">'+(i+1)+'</span><div class="rank-name">'+esc(x.name)+'<small>'+(type==='class'?'Класс':esc(cls(x.classId)))+'</small></div><strong>'+x.points+' <small>б.</small></strong></div>').join('')+'</div>'}
function eventRows(list){return list.map(e=>'<div class="event-row"><span class="event-icon">'+icon('calendar')+'</span><div class="event-info"><b>'+esc(e.name)+'</b><small>'+date(e.date)+' · '+esc(e.type)+'</small></div><span class="badge '+(e.status==='Завершено'?'done':'')+'">'+esc(e.status)+'</span></div>').join('')||'<p class="empty">Мероприятий пока нет</p>'}
function home(){
return `<div class="hero"><div class="hero-copy"><div class="eyebrow light">${icon('flag')} ШКОЛЬНОЕ ПРОСТРАНСТВО</div><h1>Школьная лига</h1><p>Мероприятия, инициативы и достижения<br>в одном пространстве.</p><div class="hero-actions">${button('Начислить баллы','award','white','bolt')}${button('Создать мероприятие','event','ghost','plus')}</div></div>${art}</div>
<div class="section-title"><div><div class="eyebrow">ПАНЕЛЬ УПРАВЛЕНИЯ</div><h2>Сводка школы</h2></div></div>
<div class="stats">${[['users',data.classes.length,'Классов','violet'],['user',data.students.length,'Участников','blue'],['calendar',data.events.length,'Мероприятий','orange'],['bolt',data.awards.reduce((s,a)=>s+a.points,0),'Баллов начислено','pink']].map(([ic,v,l,c])=>'<div class="stat"><span class="stat-icon '+c+'">'+icon(ic)+'</span><div><strong>'+v+'</strong><small>'+l+'</small></div></div>').join('')}</div>
<div class="panels"><section class="card"><div class="card-head"><div><div class="eyebrow">СОРЕВНОВАНИЕ</div><h2>Лидеры классов</h2></div><button class="text-btn" data-page="ratings" data-rating="class">Все ${icon('arrow')}</button></div>${rankTable('class',5)}</section>
<section class="card"><div class="card-head"><div><div class="eyebrow">КАЛЕНДАРЬ</div><h2>Мероприятия</h2></div><button class="text-btn" data-page="events">Все ${icon('arrow')}</button></div>${eventRows([...data.events].sort((a,b)=>(a.status==='Завершено')-(b.status==='Завершено')||a.date.localeCompare(b.date)).slice(0,3))}<button class="outline full" data-action="event">${icon('plus')} Добавить мероприятие</button></section></div>`;
}
function content(){
if(page==='home')return home();
if(page==='teacher'||page==='teacherClass'||page==='attendance')return teacherView();
if(page==='myEvents')return studentEvents();
if(page==='myProgress')return studentProgress();
if(page==='cabinet')return cabinetView();
if(page==='enrollments')return enrollmentView();
if(page==='projects')return projectView();
if(page==='reports')return reportView();
if(page==='council')return councilView();
if(page==='achievements')return achievementView();
let title=nav.find(n=>n[0]===page)[2], action={events:['Создать мероприятие','event'],classes:['Добавить класс','class'],students:['Добавить участника','student'],history:['Начислить баллы','award'],ratings:['Начислить баллы','award']}[page];
if(!action)action=['',''];
let head='<div class="page-head"><div><div class="eyebrow">ШКОЛЬНАЯ ЛИГА</div><h1>'+title+'</h1></div>'+button(action[0],action[1])+'</div>';
if(page==='settings')return '<div class="page-head"><h1>Настройки</h1></div><section class="card"><h2>Начать с чистого листа</h2><p>Удаляет все классы, участников, мероприятия и начисления. Учётные записи сохраняются. Сначала сохраните журнал в CSV.</p><button class="outline" data-action="clear">Очистить данные</button></section>';
if(page==='ratings')return head+'<p><a class="outline" href="/?display=1" target="_blank" rel="noopener">Открыть экран рейтинга ↗</a></p><section class="card"><div class="tabs"><button data-rating="class" class="'+(rating==='class'?'active':'')+'">Классы</button><button data-rating="student" class="'+(rating==='student'?'active':'')+'">Участники</button></div>'+rankTable(rating)+'</section>';
if(page==='events')return head+'<div class="event-grid">'+[...data.events].sort((a,b)=>b.date.localeCompare(a.date)).map(e=>'<section class="card event-card"><span class="badge '+(e.status==='Завершено'?'done':'')+'">'+esc(e.status)+'</span><h2>'+esc(e.name)+'</h2><p>'+date(e.date)+' · '+esc(e.type)+'</p><p>'+e.points+' баллов за участие</p><p>Записано: '+data.registrations.filter(r=>r.eventId===e.id).length+'</p><div class="row-actions">'+(e.status!=='Завершено'?'<button class="outline" data-register="'+e.id+'">Записать</button><button class="text-btn" data-roster="'+e.id+'">Список</button><button class="text-btn" data-batch="'+e.id+'">Баллы списку</button>':'')+'<button class="outline" data-award-event="'+e.id+'">Начислить</button>'+(e.status!=='Завершено'?'<button class="text-btn" data-finish="'+e.id+'">Завершить</button>':'')+'</div></section>').join('')+'</div>';
if(page==='classes'||page==='students'){let t=page==='classes'?'class':'student';return head+'<section class="card">'+rankTable(t)+'</section>'}
return head+'<section class="card"><div class="card-head"><h2>История начислений</h2><button class="outline" data-action="export">Экспорт CSV</button></div>'+[...data.awards].reverse().map(a=>'<div class="rank-row"><span class="stat-icon violet">'+icon('log')+'</span><div class="rank-name">'+esc(a.classId?cls(a.classId):data.students.find(s=>s.id===a.studentId)?.name)+'<small>'+esc(a.reason)+' · '+date(a.date)+'</small></div><strong>'+(a.points>0?'+':'')+a.points+'</strong></div>').join('')+'</section>';
}
function renderPending(){
const dec=me.status==='declined';
document.getElementById('app').innerHTML='<aside><div class="brand"><span class="brand-icon">'+icon('trophy')+'</span><div>Школьная лига<small>Портал активности</small></div></div></aside><main><header><div class="crumb">Школьная лига</div></header><div class="body"><section class="card"><h2>'+(dec?'Заявка отклонена':'Заявка на рассмотрении')+'</h2><p>'+(dec?'Куратор отклонил заявку. Логин освобождён — на странице входа можно подать заявку заново.':'Куратор ещё не рассмотрел заявку. Как только он её примет, здесь откроется ваш кабинет: баллы, мероприятия и прогресс. Обновите страницу (Ctrl+F5), чтобы проверить статус.')+'</p><button class="btn primary" data-action="logout">Выйти</button></section></div><footer>Школьная лига</footer></main>';
}
function render(){
if(me.status&&me.status!=='approved')return renderPending();
let navItems=roleNav[role].map(id=>nav.find(n=>n[0]===id));
let roleName={curator:'Куратор',student:'Ученик',teacher:'Педагог'}[role];
document.getElementById('app').innerHTML='<aside><div class="brand"><span class="brand-icon">'+icon('trophy')+'</span><div>Школьная лига<small>Портал активности</small></div></div><div class="nav-label">НАВИГАЦИЯ</div><nav>'+navItems.map(([id,ic,label])=>'<button data-page="'+id+'" class="'+(page===id?'selected':'')+'">'+icon(ic)+label+'</button>').join('')+'</nav><div class="side-bottom"><span class="avatar">'+({curator:'К',student:'У',teacher:'П'}[role])+'</span><div>'+roleName+'<small>'+esc(me.login)+'</small></div><button class="text-btn" data-action="logout">Выйти</button></div></aside><main><header><div class="crumb">Школьная лига <span>/</span> <b>'+esc(nav.find(n=>n[0]===page)?.[2])+'</b></div>'+(role==='curator'?'<label class="role-switch">Кабинет '+select('previewRole',[['curator','Куратор'],['teacher','Педагог'],['student','Ученик']],role)+'</label>':'')+'</header><div class="body">'+content()+'</div><footer>Школьная лига</footer></main>';
}
const modal=document.getElementById('modal');
const select=(name,items,selected)=>'<select name="'+name+'" required>'+items.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
const field=(label,html)=>'<label>'+label+html+'</label>';
const input=(name,attrs='')=>'<input name="'+name+'" required '+attrs+'>';
function openForm(kind,eventId){
let e=data.events.find(x=>x.id===+eventId),title={award:'Начислить баллы',event:'Новое мероприятие',class:'Добавить класс',student:'Добавить участника'}[kind],html='';
if(kind==='class')html=field('Название класса',input('name','placeholder="Например, 8 «А»" maxlength="80"'));
if(kind==='student')html=field('Имя участника',input('name','placeholder="Имя и фамилия" maxlength="100"'))+field('Класс',select('classId',data.classes.map(c=>[c.id,c.name])));
if(kind==='event')html=field('Название',input('name','placeholder="Название мероприятия" maxlength="120"'))+field('Дата',input('date','type="date"'))+field('Направление',select('type',['Волонтёрство','Самоуправление','Творчество','Спорт','Учёба','Другое'].map(x=>[x,x])))+field('Баллы за участие',input('points','type="number" min="1" max="1000" value="20"'));
if(kind==='award')html=field('Кому начислить',select('target',[['class','Классу'],['student','Участнику']]))+'<div id="target-field"></div>'+field('Баллы',input('points','type="number" min="-1000" max="1000" value="'+(e?e.points:10)+'"'))+field('Основание',input('reason','maxlength="160" placeholder="За что начислены баллы" value="'+esc(e?e.name:'')+'"'));
modal.innerHTML='<form><div class="modal-head"><h2>'+title+'</h2><button type="button" class="close" aria-label="Закрыть">×</button></div>'+html+'<p class="form-error" role="alert"></p><div class="modal-actions"><button type="button" class="outline close">Отмена</button><button class="btn primary" type="submit">Сохранить</button></div></form>';
if(kind==='award'){
const update=()=>{let t=modal.querySelector('[name=target]').value;modal.querySelector('#target-field').innerHTML=field(t==='class'?'Класс':'Участник',select('targetId',(t==='class'?data.classes:data.students).map(x=>[x.id,x.name])));};
update();modal.querySelector('[name=target]').onchange=update;
}
modal.querySelector('form').onsubmit=async ev=>{ev.preventDefault();let values=Object.fromEntries(new FormData(ev.target));await act({kind,...values},true)};
modal.showModal();
}
async function act(payload,close=false){
payload.login=me.login;
try{let r=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});let j=await r.json();if(!r.ok)throw Error(j.error);data=j;if(close)modal.close();render();toast('Сохранено');}
catch(e){let err=modal.querySelector('.form-error');if(modal.open&&err)err.textContent=e.message;else toast(e.message)}
}
let timer;function toast(s){let t=document.getElementById('toast');t.textContent=s;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),2500)}
document.addEventListener('click',ev=>{
let b=ev.target.closest('button');if(!b)return;
if(b.classList.contains('close'))return modal.close();
if(b.dataset.action==='logout'){localStorage.removeItem('leagueUser');location.href='/access';return}
if(b.dataset.page){page=b.dataset.page;if(b.dataset.rating)rating=b.dataset.rating;render();return}
if(b.dataset.rating){rating=b.dataset.rating;render();return}
if(b.dataset.confirmAttendance){if(confirm('Подтвердить участие и начислить баллы?'))act({kind:'confirmAttendance',id:b.dataset.confirmAttendance});return}
if(b.dataset.enrollDecision){act({kind:'enrollDecision',id:b.dataset.enrollDecision,status:b.dataset.decision});return}
if(b.dataset.userDecision){act({kind:'userDecision',login:b.dataset.userDecision,status:b.dataset.decision});return}
if(b.dataset.selfRegister){act({kind:'register',eventId:b.dataset.selfRegister,studentId:me.studentId});return}
if(b.dataset.selfCancel){if(confirm('Отменить запись?'))act({kind:'unregister',id:b.dataset.selfCancel});return}
if(b.dataset.projectStatus)return projectStatusForm(+b.dataset.projectStatus);
if(b.dataset.printStudent)return printStudent(+b.dataset.printStudent);
if(b.dataset.reportExport)return exportReport();
if(b.dataset.batch){
let e=data.events.find(x=>x.id===+b.dataset.batch);
if(confirm('Начислить по '+e.points+' баллов всем записанным участникам «'+e.name+'»? Убедитесь, что они участвовали.'))act({kind:'awardRegistered',eventId:e.id});return}
if(b.dataset.register)return registrationForm(+b.dataset.register);
if(b.dataset.roster)return roster(+b.dataset.roster);
if(b.dataset.councilAdd)return councilForm();
if(b.dataset.task)return taskForm(+b.dataset.task);
if(b.dataset.removeCouncil){if(confirm('Убрать участника из Совета?'))act({kind:'removeCouncil',id:b.dataset.removeCouncil});return}
if(b.dataset.unregister){if(confirm('Отменить запись?'))act({kind:'unregister',id:b.dataset.unregister},true);return}
if(b.dataset.awardEvent)return openForm('award',b.dataset.awardEvent);
if(b.dataset.finish){if(confirm('Отметить мероприятие завершённым?'))act({kind:'finish',id:b.dataset.finish});return}
if(b.dataset.action==='enroll')return enrollmentForm();
if(b.dataset.action==='project')return projectForm();
if(b.dataset.action==='clear'){
modal.innerHTML='<form><h2>Очистить данные?</h2><p>Все записи будут удалены без возможности отмены. Введите ОЧИСТИТЬ для подтверждения.</p>'+field('Подтверждение',input('confirm'))+'<p class="form-error"></p><div class="modal-actions"><button type="button" class="outline close">Отмена</button><button class="btn primary">Удалить</button></div></form>';
modal.querySelector('form').onsubmit=ev=>{ev.preventDefault();act({kind:'clear',confirm:new FormData(ev.target).get('confirm')},true)};modal.showModal();return}
if(b.dataset.action==='export'){
let rows=[['Дата','Получатель','Баллы','Основание'],...data.awards.map(a=>[a.date,a.classId?cls(a.classId):data.students.find(s=>s.id===a.studentId)?.name,a.points,a.reason])];
let csv='\ufeff'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');let u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=u;a.download='school-league-awards.csv';a.click();URL.revokeObjectURL(u);return}
if(b.dataset.action)openForm(b.dataset.action);
});
fetch('/api/data').then(r=>r.json()).then(d=>{
data=d;data.council ||= [];data.registrations ||= [];data.projects ||= [];data.enrollments ||= [];data.teachers ||= [];data.users ||= [];
const live=data.users.find(u=>u.login===me.login);
if(live){me.status=live.status||'approved';me.studentId=live.studentId;me.role=live.role;role=me.role==='куратор'?'curator':me.role==='учитель'?'teacher':'student'}
if(new URLSearchParams(location.search).has('display'))renderDisplay();else render()
}).catch(()=>document.getElementById('app').textContent='Не удалось загрузить данные. Проверьте запуск сервера.');
const levels=[['Новичок',0],['Участник',50],['Инициатор',150],['Лидер',300],['Наставник',600]];
function level(points){return levels.filter(l=>points>=l[1]).at(-1)||levels[0]}
function badges(s){
let awards=data.awards.filter(a=>a.studentId===s.id&&a.points>0);
return [['Первый шаг',awards.length>=1],['Активный участник',awards.length>=3],['100 баллов',score('student',s.id)>=100],['Член Совета',data.council.some(c=>c.studentId===s.id)]].filter(x=>x[1]).map(x=>x[0]);
}
function achievementView(){
return '<div class="page-head"><div><div class="eyebrow">ПРОГРЕСС</div><h1>Достижения</h1></div></div><section class="card"><h2>Уровни участников</h2><p class="muted">Уровень определяется суммой личных баллов.</p><div class="level-strip">'+levels.map(([n,p],i)=>'<div><b>'+String(i+1).padStart(2,'0')+'</b><strong>'+n+'</strong><small>от '+p+' б.</small></div>').join('')+'</div></section><div class="section-title"><h2>Карточки участников</h2></div><div class="event-grid">'+ranked('student').map(s=>{
let l=level(s.points),next=levels.find(x=>x[1]>s.points),pct=next?Math.max(0,Math.min(100,(s.points-l[1])/(next[1]-l[1])*100)):100;
return '<section class="card"><div class="eyebrow">'+esc(cls(s.classId))+'</div><h2>'+esc(s.name)+'</h2><p>'+esc(l[0])+' · '+s.points+' б.</p><div class="progress"><i style="width:'+pct+'%"></i></div><p class="muted">'+(next?'До уровня «'+next[0]+'» осталось '+(next[1]-s.points)+' б.':'Максимальный уровень')+'</p><div class="chips">'+badges(s).map(b=>'<span>'+icon('star')+esc(b)+'</span>').join('')+'</div><button class="outline full" data-print-student="'+s.id+'">Печатная карточка</button></section>'}).join('')+'</div>';
}
function councilView(){
return '<div class="page-head"><div><div class="eyebrow">САМОУПРАВЛЕНИЕ</div><h1>Совет школы</h1></div><button class="btn primary" data-council-add="1">'+icon('plus')+' Добавить в Совет</button></div><section class="card"><h2>Состав и поручения</h2><p class="muted">Куратор фиксирует состав Совета и текущие задачи.</p>'+ (data.council.map(c=>{
let s=data.students.find(x=>x.id===c.studentId);if(!s)return '';
return '<div class="rank-row"><span class="stat-icon violet">'+icon('flag')+'</span><div class="rank-name">'+esc(s.name)+'<small>'+esc(c.role)+' · '+esc(cls(s.classId))+'</small><small>'+esc(c.task||'Поручение не задано')+'</small></div><button class="text-btn" data-task="'+c.id+'">Поручение</button><button class="text-btn" data-remove-council="'+c.id+'">Убрать</button></div>'
}).join('')||'<p class="empty">Добавьте первого участника Совета.</p>')+'</section>';
}
function customForm(title,fields,submit){
modal.innerHTML='<form><div class="modal-head"><h2>'+title+'</h2><button type="button" class="close" aria-label="Закрыть">×</button></div>'+fields+'<p class="form-error" role="alert"></p><div class="modal-actions"><button type="button" class="outline close">Отмена</button><button class="btn primary">Сохранить</button></div></form>';
modal.querySelector('form').onsubmit=ev=>{ev.preventDefault();submit(Object.fromEntries(new FormData(ev.target)))};modal.showModal();
}
function councilForm(){
customForm('Добавить в Совет',field('Участник',select('studentId',data.students.filter(s=>!data.council.some(c=>c.studentId===s.id)).map(s=>[s.id,s.name+' · '+cls(s.classId)])))+field('Роль',select('role',['Президент','Заместитель президента','Староста','Актив Совета'].map(x=>[x,x])))+field('Поручение','<input name="task" maxlength="160" placeholder="Необязательно">'),v=>act({kind:'council',...v},true));
}
function taskForm(id){let c=data.council.find(x=>x.id===id);customForm('Поручение',field('Текущая задача','<input name="task" maxlength="160" value="'+esc(c.task)+'">'),v=>act({kind:'task',id,...v},true))}
function registrationForm(eventId){
customForm('Записать на мероприятие',field('Участник',select('studentId',data.students.filter(s=>!data.registrations.some(r=>r.eventId===eventId&&r.studentId===s.id)).map(s=>[s.id,s.name+' · '+cls(s.classId)]))),v=>act({kind:'register',eventId,...v},true));
}
function roster(eventId){
let e=data.events.find(x=>x.id===eventId);
modal.innerHTML='<div class="modal-head"><h2>'+esc(e.name)+'</h2><button class="close" aria-label="Закрыть">×</button></div>'+ (data.registrations.filter(r=>r.eventId===eventId).map(r=>'<div class="rank-row"><div class="rank-name">'+esc(data.students.find(s=>s.id===r.studentId)?.name)+'</div><button class="text-btn" data-unregister="'+r.id+'">Отменить</button></div>').join('')||'<p>Записей пока нет.</p>');
modal.showModal();
}
function renderDisplay(){
document.getElementById('app').innerHTML='<div class="display-board"><div class="eyebrow">ШКОЛЬНАЯ ЛИГА</div><h1>Лидеры классов</h1><div class="display-grid">'+ranked('class').slice(0,6).map((c,i)=>'<div class="display-tile"><span class="rank r'+(i+1)+'">'+(i+1)+'</span><strong>'+esc(c.name)+'</strong><b>'+c.points+' б.</b></div>').join('')+'</div><p>Рейтинг обновляется автоматически</p></div>';
}
setInterval(async()=>{if(document.querySelector('.display-board')){try{let r=await fetch('/api/data');if(r.ok){data=await r.json();renderDisplay()}}catch{}}},15000);
function projectView(){
return '<div class="page-head"><div><div class="eyebrow">ПЛАН СОВЕТА</div><h1>Проекты</h1></div><button class="btn primary" data-action="project">'+icon('plus')+' Создать проект</button></div><div class="event-grid">'+(data.projects.slice().sort((a,b)=>a.deadline.localeCompare(b.deadline)).map(p=>'<section class="card"><span class="badge '+(p.status==='Завершён'?'done':'')+'">'+esc(p.status)+'</span><h2>'+esc(p.name)+'</h2><p class="muted">Срок · '+date(p.deadline)+'</p><p>'+esc(p.description)+'</p><p class="muted">Ответственный · '+esc(data.students.find(s=>s.id===p.studentId)?.name||'Не назначен')+'</p><button class="outline" data-project-status="'+p.id+'">Изменить статус</button></section>').join('')||'<section class="card"><p class="empty">Проектов пока нет. Создайте первый проект Совета.</p></section>')+'</div>';
}
function projectForm(){
customForm('Новый проект',field('Название',input('name','maxlength="120"'))+field('Срок',input('deadline','type="date"'))+field('Ответственный',select('studentId',[['','Не назначен'],...data.students.map(s=>[s.id,s.name])]).replace(' required',''))+field('Описание','<textarea name="description" maxlength="500" rows="3"></textarea>'),v=>act({kind:'project',...v},true));
}
function projectStatusForm(id){
let p=data.projects.find(x=>x.id===id);customForm('Статус проекта',field('Статус',select('status',['Запланирован','В работе','Завершён'].map(x=>[x,x]),p.status)),v=>act({kind:'projectStatus',id,...v},true));
}
function schoolYearStart(){let d=new Date();return (d.getMonth()>=8?d.getFullYear():d.getFullYear()-1)+'-09-01'}
function todayLocal(){let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
let period={from:schoolYearStart(),to:todayLocal()};
function reportRows(){
let awards=data.awards.filter(a=>a.date>=period.from&&a.date<=period.to);
return {awards,classes:data.classes.map(c=>({...c,points:awards.filter(a=>a.classId===c.id).reduce((n,a)=>n+a.points,0)})).sort((a,b)=>b.points-a.points),students:data.students.map(s=>({...s,points:awards.filter(a=>a.studentId===s.id).reduce((n,a)=>n+a.points,0)})).sort((a,b)=>b.points-a.points)};
}
function reportView(){
let r=reportRows();
return '<div class="page-head"><div><div class="eyebrow">АНАЛИТИКА</div><h1>Отчёты</h1></div><button class="outline" data-report-export="1">Экспорт CSV</button></div><section class="card"><form id="period-form" class="period-form">'+field('С',input('from','type="date" value="'+period.from+'"'))+field('По',input('to','type="date" value="'+period.to+'"'))+'<button class="btn primary">Показать</button></form></section><div class="section-title"><h2>Итоги периода</h2></div><div class="stats">'+[['log',r.awards.length,'Начислений','violet'],['bolt',r.awards.reduce((n,a)=>n+a.points,0),'Баллов','pink'],['users',new Set(r.awards.filter(a=>a.classId).map(a=>a.classId)).size,'Активных классов','blue'],['user',new Set(r.awards.filter(a=>a.studentId).map(a=>a.studentId)).size,'Активных участников','orange']].map(([ic,v,l,c])=>'<div class="stat"><span class="stat-icon '+c+'">'+icon(ic)+'</span><div><strong>'+v+'</strong><small>'+l+'</small></div></div>').join('')+'</div><div class="panels">'+[['Классы',r.classes],['Участники',r.students]].map(([label,rows])=>'<section class="card"><h2>'+label+'</h2>'+rows.map((x,i)=>'<div class="rank-row"><span class="rank r'+(i+1)+'">'+(i+1)+'</span><div class="rank-name">'+esc(x.name)+'</div><strong>'+x.points+' б.</strong></div>').join('')+'</section>').join('')+'</div>';
}
document.addEventListener('submit',ev=>{
if(ev.target.id!=='period-form')return;ev.preventDefault();let v=Object.fromEntries(new FormData(ev.target));if(v.from>v.to){toast('Начало периода позже окончания');return}period=v;render();
});
function exportReport(){
let r=reportRows(),rows=[['Период с',period.from,'по',period.to],['Тип','Название','Баллы'],...r.classes.map(c=>['Класс',c.name,c.points]),...r.students.map(s=>['Участник',s.name,s.points])];
let csv='\ufeff'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n'),u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='school-league-report.csv';a.click();URL.revokeObjectURL(u);
}
function printStudent(id){
let s=ranked('student').find(x=>x.id===id);if(!s)return;
let area=document.getElementById('print-area')||document.body.appendChild(document.createElement('div'));area.id='print-area';
area.innerHTML='<div class="certificate"><div class="eyebrow">ШКОЛЬНАЯ ЛИГА</div><h1>Карточка достижений</h1><h2>'+esc(s.name)+'</h2><p>'+esc(cls(s.classId))+'</p><p>Уровень «'+esc(level(s.points)[0])+'» · '+s.points+' баллов</p><p>'+badges(s).map(esc).join(' · ')+'</p><small>Дата выдачи · '+date(todayLocal())+'</small></div>';
window.print();
}
function cabinetView(){
let s=myStudent();
let head='<div class="page-head"><div><div class="eyebrow">ПРОСТРАНСТВО УЧАСТНИКА</div><h1>Личный кабинет</h1></div></div>';
if(!s)return head+'<section class="card"><p>Кабинет откроется, когда куратор одобрит заявку и свяжет её с участником. Если заявку уже приняли — обновите страницу (Ctrl+F5).</p></section>';
let points=score('student',s.id),l=level(points),next=levels.find(x=>x[1]>points),pct=next?Math.max(0,Math.min(100,(points-l[1])/(next[1]-l[1])*100)):100;
let place=ranked('student').findIndex(x=>x.id===s.id)+1;
let registrations=data.registrations.filter(r=>r.studentId===s.id);
return head+'<div class="personal-hero"><span class="personal-avatar">'+esc(s.name.split(/\s+/).slice(0,2).map(x=>x[0]).join(''))+'</span><div><div class="eyebrow light">ЛИЧНАЯ КАРТОЧКА</div><h2>'+esc(s.name)+'</h2><p>'+esc(cls(s.classId))+' · '+esc(l[0])+'</p></div></div><div class="stats personal-stats">'+[['bolt',points,'Личных баллов','violet'],['trophy',place,'Место в рейтинге','orange'],['star',badges(s).length,'Значков','pink'],['calendar',registrations.length,'Записей','blue']].map(([ic,v,n,c])=>'<div class="stat"><span class="stat-icon '+c+'">'+icon(ic)+'</span><div><strong>'+v+'</strong><small>'+n+'</small></div></div>').join('')+'</div><section class="card"><h2>Прогресс</h2><p class="muted">'+(next?'До уровня «'+next[0]+'» осталось '+(next[1]-points)+' баллов':'Максимальный уровень')+'</p><div class="progress"><i style="width:'+pct+'%"></i></div><div class="chips personal-chips">'+badges(s).map(b=>'<span>'+icon('star')+esc(b)+'</span>').join('')+'</div></section><div class="section-title"><h2>Мероприятия</h2></div><div class="event-grid">'+(data.events.filter(e=>e.status!=='Завершено').sort((a,b)=>a.date.localeCompare(b.date)).map(e=>{
let r=registrations.find(x=>x.eventId===e.id);
return '<section class="card"><span class="badge">'+esc(e.type)+'</span><h2>'+esc(e.name)+'</h2><p class="muted">'+date(e.date)+' · '+e.points+' баллов</p>'+(r?'<button class="outline" data-self-cancel="'+r.id+'">Отменить запись</button>':'<button class="btn primary" data-self-register="'+e.id+'">Записаться</button>')+'</section>'
}).join('')||'<section class="card"><p>Открытых мероприятий пока нет.</p></section>')+'</div><div class="section-title"><h2>История баллов</h2></div><section class="card">'+(data.awards.filter(a=>a.studentId===s.id).slice().reverse().map(a=>'<div class="rank-row"><div class="rank-name">'+esc(a.reason)+'<small>'+date(a.date)+'</small></div><strong>'+(a.points>0?'+':'')+a.points+'</strong></div>').join('')||'<p class="empty">Начислений пока нет.</p>')+'</section>';
}
document.addEventListener('change',ev=>{
if(ev.target.name==='previewRole'){role=ev.target.value;page={curator:'home',student:'cabinet',teacher:'teacher'}[role];render();return}
if(ev.target.name==='teacherClass'){teacherClass=+ev.target.value;render()}});
function enrollmentForm(){
customForm('Заявка на участие в лиге',field('Имя и фамилия',input('name','maxlength="100" placeholder="Имя и фамилия"'))+field('Класс',select('classId',data.classes.map(c=>[c.id,c.name])))+'<p class="muted">Заявки подаются на странице входа, вкладка «Заявка на участие».</p>',v=>act({kind:'enroll',...v},true));
}
function enrollmentView(){
let pending=data.users.filter(u=>(u.status||'approved')==='pending');
return '<div class="page-head"><div><div class="eyebrow">ПРИЁМ УЧАСТНИКОВ</div><h1>Заявки</h1></div><button class="btn primary" data-action="enroll">Подать заявку</button></div><section class="card"><h2>Заявки на учётные записи</h2><p class="muted">Одобрите заявку — человек сможет полноценно пользоваться сайтом. Одобренный ученик добавляется в свой класс, учётка привязывается к нему.</p>'+(pending.slice().reverse().map(u=>'<div class="rank-row"><span class="stat-icon violet">'+icon('user')+'</span><div class="rank-name">'+esc(u.name||u.login)+'<small>'+esc(u.role==='учитель'?'Педагог · '+(u.subject||''):'Ученик · '+cls(u.classId))+' · логин '+esc(u.login)+' · '+esc(u.date||'')+'</small></div><button class="text-btn" data-user-decision="'+esc(u.login)+'" data-decision="Принята">Принять</button><button class="text-btn" data-user-decision="'+esc(u.login)+'" data-decision="Отклонена">Отклонить</button></div>').join('')||'<p class="empty">Заявок пока нет.</p>')+'</section><section class="card"><h2>Заявки на участие</h2><p class="muted">Заявки из внутренней формы. Новые участники обычно подают их на странице входа.</p>'+(data.enrollments.slice().reverse().map(e=>'<div class="rank-row"><div class="rank-name">'+esc(e.name)+'<small>'+esc(e.role==='teacher'?'Педагог · '+e.subject:cls(e.classId))+' · '+date(e.date)+'</small></div><span class="badge '+(e.status==='Принята'?'done':'')+'">'+esc(e.status)+'</span>'+(e.status==='Ожидает'?'<button class="text-btn" data-enroll-decision="'+e.id+'" data-decision="Принята">Принять</button><button class="text-btn" data-enroll-decision="'+e.id+'" data-decision="Отклонена">Отклонить</button>':'')+'</div>').join('')||'<p class="empty">Заявок пока нет.</p>')+'</section>';
}
function selectedTeacherClass(){
if(!data.classes.some(c=>c.id===teacherClass))teacherClass=data.classes[0]?.id||null;
return teacherClass;
}
function teacherView(){
let cid=selectedTeacherClass(),students=data.students.filter(s=>s.classId===cid);
let regs=data.registrations.filter(r=>students.some(s=>s.id===r.studentId));
let pending=regs.filter(r=>!data.awards.some(a=>a.eventId===r.eventId&&a.studentId===r.studentId));
let picker=select('teacherClass',data.classes.map(c=>[c.id,c.name]),cid);
let title=nav.find(n=>n[0]===page)[2];
let head='<div class="page-head"><div><div class="eyebrow">ПРОСТРАНСТВО ПЕДАГОГА</div><h1>'+title+'</h1></div></div><section class="card preview-picker">'+field('Выберите класс для просмотра',picker)+'</section>';
if(!cid)return head+'<section class="card"><p>Куратор ещё не добавил классы.</p></section>';
if(page==='teacherClass')return head+'<section class="card"><h2>Участники класса</h2>'+ (students.map(s=>'<div class="rank-row"><span class="stat-icon violet">'+icon('user')+'</span><div class="rank-name">'+esc(s.name)+'<small>'+esc(level(score('student',s.id))[0])+'</small></div><strong>'+score('student',s.id)+' б.</strong></div>').join('')||'<p class="empty">В классе пока нет участников.</p>')+'</section>';
let attendanceList=()=>regs.map(r=>{
let s=students.find(x=>x.id===r.studentId),e=data.events.find(x=>x.id===r.eventId);
if(!s||!e)return '';
let done=data.awards.some(a=>a.eventId===e.id&&a.studentId===s.id);
return '<div class="rank-row"><span class="event-icon">'+icon('calendar')+'</span><div class="rank-name">'+esc(s.name)+'<small>'+esc(e.name)+' · '+date(e.date)+'</small></div>'+(done?'<span class="badge done">Начислено</span>':'<button class="outline" data-confirm-attendance="'+r.id+'">Подтвердить</button>')+'</div>';
}).join('')||'<p class="empty">Записей пока нет.</p>';
if(page==='attendance')return head+'<section class="card"><h2>Записи на мероприятия</h2><p class="muted">Подтверждение участия начисляет баллы за мероприятие.</p>'+attendanceList()+'</section>';
return head+'<div class="personal-hero"><span class="personal-avatar">'+icon('users')+'</span><div><div class="eyebrow light">КАБИНЕТ ПЕДАГОГА</div><h2>'+esc(cls(cid))+'</h2><p>Обзор класса и активности</p></div></div><div class="stats personal-stats">'+[['users',students.length,'Участников','violet'],['calendar',regs.length,'Записей','blue'],['log',pending.length,'Без начисления','orange'],['bolt',score('class',cid),'Баллов класса','pink']].map(([ic,v,n,c])=>'<div class="stat"><span class="stat-icon '+c+'">'+icon(ic)+'</span><div><strong>'+v+'</strong><small>'+n+'</small></div></div>').join('')+'</div><section class="card"><div class="card-head"><h2>Участие в мероприятиях</h2><button class="text-btn" data-page="attendance">Все записи '+icon('arrow')+'</button></div>'+attendanceList()+'</section>';
}
function studentEvents(){
let s=myStudent();
let head='<div class="page-head"><div><div class="eyebrow">КАБИНЕТ УЧЕНИКА</div><h1>Мои мероприятия</h1></div></div>';
if(!s)return head+'<section class="card"><p>Мероприятия появятся после одобрения заявки куратором.</p></section>';
return head+'<div class="event-grid">'+(data.events.filter(e=>e.status!=='Завершено').sort((a,b)=>a.date.localeCompare(b.date)).map(e=>{
let r=data.registrations.find(x=>x.eventId===e.id&&x.studentId===s.id);
return '<section class="card"><span class="badge">'+esc(e.type)+'</span><h2>'+esc(e.name)+'</h2><p class="muted">'+date(e.date)+' · '+e.points+' баллов</p>'+(r?'<button class="outline" data-self-cancel="'+r.id+'">Отменить запись</button>':'<button class="btn primary" data-self-register="'+e.id+'">Записаться</button>')+'</section>';
}).join('')||'<section class="card"><p>Открытых мероприятий пока нет.</p></section>')+'</div>';
}
function studentProgress(){
let s=myStudent();
let head='<div class="page-head"><div><div class="eyebrow">КАБИНЕТ УЧЕНИКА</div><h1>Мой прогресс</h1></div></div>';
if(!s)return head+'<section class="card"><p>Прогресс появится после одобрения заявки куратором.</p></section>';
let points=score('student',s.id),next=levels.find(l=>l[1]>points),l=level(points);
return head+'<section class="card"><h2>'+esc(s.name)+'</h2><p>'+esc(l[0])+' · '+points+' баллов</p><div class="progress"><i style="width:'+(next?Math.max(0,Math.min(100,(points-l[1])/(next[1]-l[1])*100)):100)+'%"></i></div><div class="chips personal-chips">'+badges(s).map(b=>'<span>'+icon('star')+esc(b)+'</span>').join('')+'</div></section><div class="section-title"><h2>История баллов</h2></div><section class="card">'+(data.awards.filter(a=>a.studentId===s.id).slice().reverse().map(a=>'<div class="rank-row"><div class="rank-name">'+esc(a.reason)+'<small>'+date(a.date)+'</small></div><strong>'+(a.points>0?'+':'')+a.points+'</strong></div>').join('')||'<p class="empty">Начислений пока нет.</p>')+'</section>';
}
