const http=require('http'), fs=require('fs'), path=require('path');
const dir=__dirname, file=path.join(dir,'data.json');
const classes=['9 «А»','10 «А»','8 «Б»','11 «А»','7 «А»','6 «Б»','5 «А»'].map((name,i)=>({id:i+1,name}));
const events=[
{id:1,name:'Школьный волонтёрский день',date:'2026-12-24',type:'Волонтёрство',points:30,status:'Завершено'},
{id:2,name:'Дебаты «Голос школы»',date:'2026-12-29',type:'Самоуправление',points:25,status:'Скоро'},
{id:3,name:'Творческая мастерская',date:'2027-01-15',type:'Творчество',points:20,status:'Скоро'}];
const students=['Анна Смирнова','Михаил Орлов','Дарья Ким','Артём Волков','София Белова','Илья Соколов'].map((name,i)=>({id:i+1,name,classId:i%7+1}));
const seed={classes,events,students,awards:[...classes.map((c,i)=>({id:i+1,classId:c.id,points:[340,285,240,195,160,120,95][i],reason:'Итоги учебного периода',date:'2026-12-24'})),...students.map((s,i)=>({id:20+i,studentId:s.id,points:[95,85,75,65,55,45][i],reason:'Участие в школьных проектах',date:'2026-12-24'}))]};
let data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):seed;
data.council ||= []; data.registrations ||= []; data.projects ||= []; data.enrollments ||= []; data.teachers ||= [];
data.users ||= [];
if(!data.users.some(u=>u.login==='kurator'))data.users.push({login:'kurator',password:'1234',role:'куратор'});
function save(){fs.writeFileSync(file+'.tmp',JSON.stringify(data,null,2));fs.renameSync(file+'.tmp',file)}
function publicUsers(){return data.users.map(u=>({login:u.login,role:u.role,status:u.status||'approved',studentId:u.studentId,teacherId:u.teacherId}))}
http.createServer((req,res)=>{
const url=new URL(req.url,'http://localhost');
if(url.pathname==='/api/classes'&&req.method==='GET'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(data.classes))}
if(url.pathname==='/api/data'&&req.method==='GET'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({...data,users:publicUsers()}))}
if(url.pathname==='/api/action'&&req.method==='POST'){
let body='';req.on('data',c=>{body+=c;if(body.length>20000)req.destroy()});req.on('end',()=>{try{
const a=JSON.parse(body), id=Date.now();
if(a.kind==='login'){
const u=data.users.find(x=>x.login.toLowerCase()===String(a.login||'').trim().toLowerCase());
if(!u||u.password!==String(a.password||''))throw Error('Неверный логин или пароль');
res.setHeader('Content-Type','application/json');
return res.end(JSON.stringify({ok:true,user:{login:u.login,role:u.role,status:u.status||'approved',studentId:u.studentId,teacherId:u.teacherId}}))
}
else if(a.kind==='signup'){
const lg=String(a.login||'').trim(),pw=String(a.password||''),isT=a.role==='учитель';
if(lg.length<3)throw Error('Логин: минимум 3 символа');
if(pw.length<4)throw Error('Пароль: минимум 4 символа');
if(data.users.some(u=>u.login.toLowerCase()===lg.toLowerCase()))throw Error('Такой логин уже занят');
const clsId=+a.classId;
if(!isT&&!data.classes.some(c=>c.id===clsId))throw Error('Выберите класс');
if(isT&&!String(a.subject||'').trim())throw Error('Укажите предмет');
data.users.push({login:lg.slice(0,40),password:pw,role:isT?'учитель':'ученик',status:'pending',name:String(a.name||'').trim().slice(0,100),classId:isT?null:clsId,subject:isT?String(a.subject).trim().slice(0,100):'',date:new Date().toISOString().slice(0,10)});
save();res.setHeader('Content-Type','application/json');
return res.end(JSON.stringify({ok:true}))
}
else{
const lu=data.users.find(x=>x.login===a.login);
const isCur=lu&&lu.role==='куратор'&&(lu.status||'approved')==='approved';
const isTch=lu&&lu.role==='учитель'&&(lu.status||'approved')==='approved';
const isStu=lu&&lu.role==='ученик'&&(lu.status||'approved')==='approved';
const curOnly=['clear','class','student','event','award','awardRegistered','finish','enrollDecision','userDecision','council','task','removeCouncil','project','projectStatus','enroll'];
if(!isCur&&!isTch&&!isStu)throw Error('Нет доступа: войдите в систему');
if(curOnly.includes(a.kind)&&!isCur)throw Error('Недостаточно прав: действие доступно куратору');
if(a.kind==='confirmAttendance'&&!isCur&&!isTch)throw Error('Недостаточно прав');
if(a.kind==='register'){
if(!isCur&&!isStu)throw Error('Недостаточно прав');
if(isStu&&+a.studentId!==lu.studentId)throw Error('Можно записывать только себя');
}
if(a.kind==='unregister'&&!isCur){const r=data.registrations.find(x=>x.id===+a.id);if(!r||r.studentId!==lu.studentId)throw Error('Можно отменять только свою запись')}
if(a.kind==='clear'&&a.confirm==='ОЧИСТИТЬ')data={classes:[],students:[],events:[],awards:[],council:[],registrations:[],projects:[],enrollments:[],teachers:[],users:data.users||[]};
else if(a.kind==='class'&&typeof a.name==='string'&&a.name.trim())data.classes.push({id,name:a.name.trim().slice(0,80)});
else if(a.kind==='student'&&typeof a.name==='string'&&a.name.trim()&&data.classes.some(c=>c.id===+a.classId))data.students.push({id,name:a.name.trim().slice(0,100),classId:+a.classId});
else if(a.kind==='event'&&typeof a.name==='string'&&a.name.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&Number.isInteger(+a.points)&&+a.points>0&&+a.points<=1000)data.events.push({id,name:a.name.trim().slice(0,120),date:a.date,type:String(a.type||'Другое').slice(0,50),points:+a.points,status:'Скоро'});
else if(a.kind==='award'&&Number.isInteger(+a.points)&&Math.abs(+a.points)<=1000&&+a.points!==0&&String(a.reason||'').trim()&&((a.target==='class'&&data.classes.some(c=>c.id===+a.targetId))||(a.target==='student'&&data.students.some(s=>s.id===+a.targetId))))data.awards.push({id,[a.target==='class'?'classId':'studentId']:+a.targetId,points:+a.points,reason:String(a.reason).trim().slice(0,160),date:new Date().toISOString().slice(0,10)});
else if(a.kind==='enroll'&&typeof a.name==='string'&&a.name.trim()&&(((!a.role||a.role==='student')&&data.classes.some(c=>c.id===+a.classId))||(a.role==='teacher'&&String(a.subject||'').trim())))data.enrollments.push({id,name:a.name.trim().slice(0,100),role:a.role||'student',classId:a.role==='teacher'?null:+a.classId,subject:a.role==='teacher'?String(a.subject).trim().slice(0,100):'',status:'Ожидает',date:new Date().toISOString().slice(0,10)});
else if(a.kind==='enrollDecision'&&['Принята','Отклонена'].includes(a.status)&&data.enrollments.some(e=>e.id===+a.id&&e.status==='Ожидает')){
const e=data.enrollments.find(e=>e.id===+a.id);
if(a.status==='Принята'){
if(e.role==='teacher'){
if(data.teachers.some(t=>t.name.toLowerCase()===e.name.toLowerCase()))throw Error('Педагог с таким именем уже добавлен');
data.teachers.push({id,name:e.name,subject:e.subject});
}else{
if(data.students.some(s=>s.classId===e.classId&&s.name.toLowerCase()===e.name.toLowerCase()))throw Error('Участник с таким именем уже есть в классе');
data.students.push({id,name:e.name,classId:e.classId});
}}
e.status=a.status;
}
else if(a.kind==='userDecision'&&['Принята','Отклонена'].includes(a.status)&&data.users.some(x=>x.login===a.user&&(x.status||'approved')==='pending')){
const p=data.users.find(x=>x.login===a.user);
if(a.status==='Принята'){
if(p.role==='ученик'){
if(data.students.some(s=>s.classId===p.classId&&s.name.toLowerCase()===p.name.toLowerCase()))throw Error('Участник с таким именем уже есть в классе');
const s={id,name:p.name,classId:p.classId};data.students.push(s);p.studentId=s.id;
}else{
if(data.teachers.some(t=>t.name.toLowerCase()===p.name.toLowerCase()))throw Error('Педагог с таким именем уже добавлен');
const t={id,name:p.name,subject:p.subject||''};data.teachers.push(t);p.teacherId=t.id;
}
p.status='approved';
}else data.users=data.users.filter(x=>x!==p);
}
else if(a.kind==='project'&&String(a.name||'').trim()&&/^\d{4}-\d{2}-\d{2}$/.test(a.deadline)&&(!a.studentId||data.students.some(s=>s.id===+a.studentId)))data.projects.push({id,name:String(a.name).trim().slice(0,120),deadline:a.deadline,studentId:a.studentId?+a.studentId:null,description:String(a.description||'').slice(0,500),status:'Запланирован'});
else if(a.kind==='projectStatus'&&data.projects.some(p=>p.id===+a.id)&&['Запланирован','В работе','Завершён'].includes(a.status))data.projects.find(p=>p.id===+a.id).status=a.status;
else if(a.kind==='council'&&data.students.some(s=>s.id===+a.studentId)&&['Президент','Заместитель президента','Староста','Актив Совета'].includes(a.role)&&!data.council.some(c=>c.studentId===+a.studentId)&&!((['Президент','Заместитель президента'].includes(a.role))&&data.council.some(c=>c.role===a.role))&&!(a.role==='Актив Совета'&&data.council.filter(c=>c.role===a.role).length>=10))data.council.push({id,studentId:+a.studentId,role:a.role,task:String(a.task||'').slice(0,160)});
else if(a.kind==='task'&&data.council.some(c=>c.id===+a.id))data.council.find(c=>c.id===+a.id).task=String(a.task||'').slice(0,160);
else if(a.kind==='removeCouncil'&&data.council.some(c=>c.id===+a.id))data.council=data.council.filter(c=>c.id!==+a.id);
else if(a.kind==='register'&&data.events.some(e=>e.id===+a.eventId&&e.status!=='Завершено')&&data.students.some(s=>s.id===+a.studentId)&&!data.registrations.some(r=>r.eventId===+a.eventId&&r.studentId===+a.studentId))data.registrations.push({id,eventId:+a.eventId,studentId:+a.studentId});
else if(a.kind==='unregister'&&data.registrations.some(r=>r.id===+a.id))data.registrations=data.registrations.filter(r=>r.id!==+a.id);
else if(a.kind==='confirmAttendance'&&data.registrations.some(r=>r.id===+a.id)){
const r=data.registrations.find(x=>x.id===+a.id),e=data.events.find(x=>x.id===r.eventId);
if(!e)throw Error('Мероприятие не найдено');
if(data.awards.some(w=>w.eventId===e.id&&w.studentId===r.studentId))throw Error('Баллы за мероприятие уже начислены');
data.awards.push({id,eventId:e.id,studentId:r.studentId,points:e.points,reason:e.name,date:new Date().toISOString().slice(0,10)});
}
else if(a.kind==='awardRegistered'&&data.events.some(e=>e.id===+a.eventId)){
const e=data.events.find(e=>e.id===+a.eventId);
const ids=data.registrations.filter(r=>r.eventId===e.id&&!data.awards.some(w=>w.eventId===e.id&&w.studentId===r.studentId)).map(r=>r.studentId);
if(!ids.length)throw Error('Нет новых участников для начисления');
ids.forEach((studentId,i)=>data.awards.push({id:id+i,eventId:e.id,studentId,points:e.points,reason:e.name,date:new Date().toISOString().slice(0,10)}));
}
else if(a.kind==='finish'&&data.events.some(e=>e.id===+a.id))data.events.find(e=>e.id===+a.id).status='Завершено';
else throw Error('Проверьте заполненные поля');
}
save();res.setHeader('Content-Type','application/json');res.end(JSON.stringify({...data,users:publicUsers()}))
}catch(e){res.writeHead(400);res.end(JSON.stringify({error:e.message}))}});return}
let name=url.pathname==='/'?'index.html':url.pathname==='/register'?'register.html':url.pathname==='/access'?'access.html':url.pathname.slice(1);
if(!['index.html','app.js','style.css','register.html','register.js','register.css','access.html','access.js','access.css'].includes(name)){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',{'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8'}[name.split('.').pop()]);fs.createReadStream(path.join(dir,'public',name)).pipe(res)
}).listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Школьная лига http://localhost:'+(process.env.PORT||3000)));
