"use strict";
// Ссылка «Опубликовать в интернете → CSV» из Google Таблицы. Пусто = слова из words.csv на хостинге.
var CSV_URL="https://docs.google.com/spreadsheets/d/e/2PACX-1vSfbZEzUWOzpPoDrZnDJtGYRL5CM5-aQzAJ21nEfWJoLhiNVTqoPJXN8djQ4JkXZjMAc1ocYYFmOuha/pub?gid=326932967&single=true&output=csv";
var $=function(i){return document.getElementById(i)};
var L=function(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(x){return d}};
var V=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(x){}};
var today=function(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)};
var e=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var W=L("vw",[]),P=L("vp",null),C=L("vs",{dir:"ru",nw:10,d:0,n:0}),tab="rev",S={q:[],i:0,sh:false},F={f:"all",s:"",n:50},note="";
var DAYS={2:1,3:3,4:7,5:21,6:60};
if(!P){P={};for(var k=1;k<=9;k++)P[k]=[6,today()+60,0];V("vp",P)} // первые 9 слов уже выучены
function csv(t){var r=[],w=[],f="",q=0,i,c;for(i=0;i<t.length;i++){c=t[i];
 if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=0}else f+=c}
 else if(c=='"')q=1;else if(c==","){w.push(f);f=""}
 else if(c=="\n"||c=="\r"){if(c=="\r"&&t[i+1]=="\n")i++;w.push(f);r.push(w);w=[];f=""}else f+=c}
 w.push(f);r.push(w);return r}
function parse(t){var r=csv(t.replace(/^\uFEFF/,"")),h=r[0].map(function(x){return x.trim().toLowerCase()}),
 ci=h.indexOf("id"),ce=h.indexOf("en"),cr=h.indexOf("ru"),o=[],seen={};
 r.slice(1).forEach(function(x){var id=(x[ci]||"").trim(),en=(x[ce]||"").trim(),ru=(x[cr]||"").trim();
  if(id&&en&&ru&&!seen[id]){seen[id]=1;o.push({id:id,en:en,ru:ru})}});return o}
function get(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status+": "+u.slice(0,60));return r.text()})}
function load(u){return get(u).then(function(t){var w=parse(t);if(!w.length)throw new Error("нет строк с колонками id, en, ru: "+u.slice(0,60));return w})}
function sync(){note="Обновляю…";draw();var fb="";
 return load(CSV_URL||"words.csv").catch(function(err){
  if(!CSV_URL)throw err;fb="Таблица недоступна ("+err.message+"), взят words.csv";return load("words.csv")})
 .then(function(w){W=w;V("vw",W);note=fb||"Слова обновлены";if(!S.q.length)build()})
 .catch(function(err){
  note=location.protocol=="file:"?"Откройте приложение по адресу сайта (https://…github.io), а не файл с компьютера":(W.length?"Офлайн: сохранённые слова":"Не удалось загрузить слова: "+(err&&err.message||err))}).then(draw)}
function sta(w){var p=P[w.id];return!p?"new":p[0]>=6?"done":"learn"}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function build(){var t=today();if(C.d!==t){C.d=t;C.n=0;V("vs",C)}
 var due=shuffle(W.filter(function(w){return P[w.id]&&P[w.id][1]<=t&&P[w.id][0]<6}));
 var nw=W.filter(function(w){return!P[w.id]}).slice(0,Math.max(0,C.nw-C.n));
 S={q:due.concat(nw),i:0,sh:false}}
function ans(ok){var w=S.q[S.i],p=P[w.id];if(!p){p=[1,0,0];C.n++;V("vs",C)}
 if(ok){p[0]=Math.min(p[0]+1,6);p[1]=today()+DAYS[p[0]]}else{p[0]=1;p[2]++;p[1]=today();S.q.push(w)}
 P[w.id]=p;V("vp",P);S.i++;S.sh=false;draw()}
function vRev(){var w=S.q[S.i];if(!W.length)return'<div class="card">Загрузка слов…</div>';
 if(!w)return'<div class="card"><div class="big">На сегодня всё 🎉</div><div class="hint">Новых слов сегодня: '+C.n+' из '+C.nw+'</div></div><div class="acts"><button data-a="again">Ещё сессия</button></div>';
 var q=C.dir=="ru"?w.ru:w.en,a=C.dir=="ru"?w.en:w.ru;
 return'<div class="hint">Осталось: '+(S.q.length-S.i)+'</div><div class="card" data-a="show"><div class="big">'+e(q)+'</div><div class="ans">'+(S.sh?e(a):"")+'</div>'+(S.sh?"":'<div class="hint">нажмите, чтобы показать</div>')+'</div>'+
 (S.sh?'<div class="acts"><button data-a="no">Ещё раз</button><button data-a="yes" class="ok">Знаю</button></div>':"")}
function match(w){var s=F.s.toLowerCase();return(F.f=="all"||F.f==sta(w))&&(!s||w.en.toLowerCase().indexOf(s)>=0||w.ru.toLowerCase().indexOf(s)>=0)}
function rows(){var m=W.filter(match),o="";
 m.slice(0,F.n).forEach(function(w){var q=C.dir=="ru"?w.ru:w.en,a=C.dir=="ru"?w.en:w.ru;
  o+='<div class="row"><div class="p">'+e(q)+'</div><div class="a m" data-a="t">'+e(a)+'</div></div>'});
 if(m.length>F.n)o+='<button data-a="more" style="width:100%">Показать ещё</button>';
 return'<div class="hint" style="margin:6px 0">Найдено: '+m.length+'</div>'+o}
function vList(){var os=[["all","Все"],["new","Новые"],["learn","В изучении"],["done","Выученные"]].map(function(x){return'<option value="'+x[0]+'"'+(F.f==x[0]?" selected":"")+'>'+x[1]+'</option>'}).join("");
 return'<input id="q" placeholder="Поиск" value="'+e(F.s)+'"><select id="f">'+os+'</select><div class="acts"><button data-a="oa">Открыть всё</button><button data-a="ca">Закрыть всё</button></div><div id="rows">'+rows()+'</div>'}
function vMore(){var c={"new":0,learn:0,done:0};W.forEach(function(w){c[sta(w)]++});
 return'<div class="card" style="min-height:0;padding:16px"><div>Всего слов: <b>'+W.length+'</b></div><div class="hint">новых: '+c["new"]+' · в изучении: '+c.learn+' · выучено: '+c.done+'</div></div>'+
 '<label>Что показывать</label><select id="dr"><option value="ru"'+(C.dir=="ru"?" selected":"")+'>русский → вспоминаю английский</option><option value="en"'+(C.dir=="en"?" selected":"")+'>английский → вспоминаю перевод</option></select>'+
 '<label>Новых слов в день</label><input id="nw" type="number" min="0" max="100" value="'+C.nw+'">'+
 '<div class="acts"><button data-a="sync">Обновить слова</button></div><div class="acts"><button data-a="exp">Сохранить прогресс</button><button data-a="imp">Загрузить прогресс</button></div><input id="fi" type="file" accept=".json" hidden><div class="hint">'+e(note)+'</div>'}
function draw(){["rev","list","more"].forEach(function(t){$("t-"+t).className=t==tab?"on":""});
 $("st").textContent=note;$("out").innerHTML=tab=="rev"?vRev():tab=="list"?vList():vMore()}
document.addEventListener("click",function(ev){var t=ev.target.closest("[data-a],[data-t]");if(!t)return;
 if(t.dataset.t){tab=t.dataset.t;draw();return}
 var a=t.dataset.a;
 if(a=="t"){t.classList.toggle("m");return}
 if(a=="oa"||a=="ca"){document.querySelectorAll("#rows .a").forEach(function(x){x.classList.toggle("m",a=="ca")});return}
 if(a=="more"){F.n+=50;$("rows").innerHTML=rows();return}
 if(a=="yes"){ans(1);return}if(a=="no"){ans(0);return}
 if(a=="show")S.sh=true;
 if(a=="again")build();
 if(a=="sync"){sync();return}
 if(a=="exp"){var l=document.createElement("a");l.href=URL.createObjectURL(new Blob([JSON.stringify({v:1,P:P,C:C})],{type:"application/json"}));l.download="progress-"+today()+".json";l.click();return}
 if(a=="imp"){$("fi").click();return}
 draw()});
document.addEventListener("input",function(ev){if(ev.target.id=="q"){F.s=ev.target.value;F.n=50;$("rows").innerHTML=rows()}});
document.addEventListener("change",function(ev){var t=ev.target;
 if(t.id=="f"){F.f=t.value;F.n=50;$("rows").innerHTML=rows()}
 if(t.id=="dr"){C.dir=t.value;V("vs",C)}
 if(t.id=="nw"){C.nw=Math.max(0,+t.value||0);V("vs",C)}
 if(t.id=="fi"&&t.files[0]){var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o.P)throw 0;P=o.P;V("vp",P);if(o.C){C=o.C;V("vs",C)}note="Прогресс загружен";build()}catch(x){note="Файл не подходит"}draw()};r.readAsText(t.files[0])}});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});
build();draw();sync();
