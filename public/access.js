const panel=document.getElementById('access-content');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let classList=[];
fetch('/api/classes').then(r=>r.json()).then(c=>{classList=c||[];show(currentView)}).catch(()=>{classList=[];show(currentView)});
const screens={
login:{title:'Вход в кабинет',lead:'Введите логин и пароль, чтобы открыть свой кабинет.',button:'Войти',fields:[['Логин','text','Ваш логин','login'],['Пароль','password','Ваш пароль','password']]},
signup:{title:'Заявка на участие',lead:'Одна форма: заявка, регистрация и пароль. Куратор рассмотрит её и откроет доступ.',button:'Отправить заявку'}
};
const tabs=[['login','Вход'],['signup','Заявка на участие']];
let currentView='login';
function renderForm(view){
if(view==='signup'){
return '<form autocomplete="off">'
+'<label class="field">Кто вы<select name="role" id="signup-role"><option value="ученик">Ученик</option><option value="учитель">Педагог</option></select></label>'
+'<label class="field" id="f-name">Имя и фамилия<input type="text" name="name" placeholder="Имя и фамилия" maxlength="100"></label>'
+'<label class="field" id="f-class">Класс<select name="classId">'+(classList.length?classList.map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join(''):'<option value="">Сначала добавьте классы</option>')+'</select></label>'
+'<label class="field" id="f-subject" style="display:none">Предмет<input type="text" name="subject" placeholder="Например, математика" maxlength="100"></label>'
+'<label class="field">Логин<input type="text" name="login" placeholder="Придумайте логин (от 3 символов)" maxlength="40"></label>'
+'<label class="field">Пароль<input type="password" name="password" placeholder="Минимум 4 символа"></label>'
+'<label class="field">Повторите пароль<input type="password" name="password2" placeholder="Ещё раз тот же пароль"></label>'
+'<button class="submit" type="submit">'+screens.signup.button+'</button><p class="form-error" role="alert"></p></form>';
}
let s=screens[view];
return '<form autocomplete="off">'+s.fields.map(f=>'<label class="field">'+f[0]+'<input type="'+f[1]+'" name="'+f[3]+'" placeholder="'+f[2]+'" autocomplete="off"></label>').join('')+'<button class="submit" type="submit">'+s.button+'</button><p class="form-error" role="alert"></p></form>';
}
async function call(payload){
const r=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
let j=null;try{j=await r.json()}catch(e){}
if(!r.ok||!j||!j.ok)throw Error((j&&j.error)||'Не удалось выполнить запрос');
return j;
}
function sentScreen(){
panel.innerHTML='<div class="success-mark">✓</div><h2>Заявка отправлена</h2><p class="lead">Куратор рассмотрит заявку и откроет доступ. Вы уже можете войти своим логином и паролем — пока увидите статус заявки, а после одобрения откроется кабинет.</p><div class="access-links"><button type="button" data-view="login">Ко входу</button></div>';
}
async function handle(view,v,err){
try{
if(view==='login'){
if(!v.login.trim()||!v.password){err.textContent='Заполните оба поля';return}
const j=await call({kind:'login',login:v.login.trim(),password:v.password});
localStorage.setItem('leagueUser',JSON.stringify(j.user));
location.href='/';
}else if(view==='signup'){
if(!v.name.trim()){err.textContent='Укажите имя и фамилию';return}
if(v.login.trim().length<3){err.textContent='Логин: минимум 3 символа';return}
if(v.password.length<4){err.textContent='Пароль: минимум 4 символа';return}
if(v.password!==v.password2){err.textContent='Пароли не совпадают';return}
if(v.role==='ученик'&&!classList.length){err.textContent='В системе ещё нет классов — попросите куратора добавить';return}
if(v.role==='учитель'&&!String(v.subject||'').trim()){err.textContent='Укажите предмет';return}
await call({kind:'signup',name:v.name,login:v.login.trim(),password:v.password,role:v.role,classId:v.classId,subject:v.subject});
sentScreen();
}
}catch(e){err.textContent=e.message}
}
function show(view){
if(!screens[view])view='login';
currentView=view;
let s=screens[view];
panel.innerHTML='<div class="access-tabs">'+tabs.map(([id,label])=>'<button type="button" data-view="'+id+'" class="'+(id===view?'active':'')+'">'+label+'</button>').join('')+'</div><h2>'+s.title+'</h2><p class="lead">'+s.lead+'</p>'+renderForm(view);
let f=panel.querySelector('form');
if(view==='signup'){
const role=f.querySelector('#signup-role');
const toggle=()=>{let t=role.value;f.querySelector('#f-class').style.display=t==='ученик'?'':'none';f.querySelector('#f-subject').style.display=t==='учитель'?'':'none';};
toggle();role.onchange=toggle;
}
f.onsubmit=ev=>{
ev.preventDefault();
const v=Object.fromEntries(new FormData(ev.target));
const err=ev.target.querySelector('.form-error');
err.textContent='';
handle(view,v,err);
};
}
panel.addEventListener('click',ev=>{let b=ev.target.closest('[data-view]');if(b)show(b.dataset.view)});
show('login');
