const form=document.getElementById('apply-form'),classField=document.getElementById('class-field'),subjectField=document.getElementById('subject-field'),errorBox=document.getElementById('error'),submit=document.getElementById('submit');
const classInput=form.elements.classId,subject=form.elements.subject;
function updateRole(){
let teacher=form.elements.role.value==='teacher';
classField.hidden=teacher;classInput.required=!teacher;classInput.disabled=teacher;
subjectField.hidden=!teacher;subject.required=teacher;subject.disabled=!teacher;
errorBox.textContent='';
}
form.addEventListener('change',ev=>{if(ev.target.name==='role')updateRole()});
updateRole();
fetch('/api/classes').then(r=>r.json()).then(classes=>{
classInput.replaceChildren(new Option(classes.length?'Выберите класс':'Классы пока не добавлены',''));
classes.forEach(c=>classInput.add(new Option(c.name,c.id)));
}).catch(()=>{classInput.replaceChildren(new Option('Не удалось загрузить классы',''));errorBox.textContent='Обновите страницу, чтобы повторить загрузку.'});
form.addEventListener('submit',async ev=>{
ev.preventDefault();errorBox.textContent='';submit.disabled=true;
let v=Object.fromEntries(new FormData(form));
try{
let r=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'enroll',...v})});
let result=await r.json();if(!r.ok)throw Error(result.error||'Не удалось отправить заявку');
let request=result.enrollments.at(-1),panel=document.getElementById('form-content');
panel.replaceChildren();
let mark=document.createElement('div');mark.className='success-mark';mark.textContent='✓';
let title=document.createElement('h2');title.textContent='Заявка отправлена';
let text=document.createElement('p');text.className='lead';text.textContent='Куратор рассмотрит заявку для '+v.name.trim()+'. После подтверждения участник появится в списке лиги.';
let ref=document.createElement('p');ref.className='note';ref.textContent='Номер заявки · '+request.id;
let again=document.createElement('a');again.className='submit';again.href='/register';again.textContent='Подать ещё одну заявку';
let access=document.createElement('a');access.className='inline-link';access.href='/access?view=setup';access.textContent='Посмотреть экран установки пароля';
panel.append(mark,title,text,ref,again,access);
}catch(e){errorBox.textContent=e.message;submit.disabled=false}
});
