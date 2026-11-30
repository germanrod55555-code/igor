(()=>{
const Core=(()=>{const module={exports:{}};const globalThis={};
/* Дополнительная браузерная реализация алгоритмов из hash_tables.py.
   64-битные ключи представлены BigInt. Измерения курсовой выполнены в Python. */
(function(root){
'use strict';
const MASK=(1n<<64n)-1n, EMPTY=0,LIVE=1,DELETED=2;
function validKey(key){if(typeof key!=='bigint'||key<0n||key>MASK)throw Error('Ключ: целое число от 0 до 18446744073709551615');}
function parseKey(value){if(!/^\d+$/.test(value.trim()))throw Error('Ключ должен быть неотрицательным целым числом');const key=BigInt(value.trim());validKey(key);return key;}
function mix64(x){x=((x^(x>>30n))*0xBF58476D1CE4E5B9n)&MASK;x=((x^(x>>27n))*0x94D049BB133111EBn)&MASK;return x^(x>>31n);}
class HashTable{
 constructor(method='linear',capacity=16,weak=true){
  if(!['chain','linear','quadratic','double'].includes(method))throw Error('Неизвестный метод');
  if(!Number.isInteger(capacity)||capacity<2||capacity>32768||(capacity&(capacity-1)))throw Error('Ёмкость должна быть степенью двойки от 2 до 32768');
  Object.assign(this,{method,capacity,mask:capacity-1,weak,size:0,probes:0,tombstones:0,trace:[]});
  this.keys=Array(capacity).fill(null);this.values=Array(capacity).fill(null);this.states=Array(capacity).fill(EMPTY);this.buckets=Array(capacity).fill(null);
 }
 home(key){validKey(key);return Number((this.weak?key:mix64(key))&BigInt(this.mask));}
 visit(index,node=false){this.probes++;this.trace.push({index,node});}
 *sequence(key){let index=this.home(key),step=this.method==='double'?Number((mix64(key^0x9E3779B97F4A7C15n)&BigInt(this.mask))|1n):1;for(let i=0;i<this.capacity;i++){yield index;index=(index+(this.method==='quadratic'?i+1:step))&this.mask;}}
 store(i,key,value){if(this.states[i]===DELETED)this.tombstones--;this.keys[i]=key;this.values[i]=value;this.states[i]=LIVE;this.size++;}
 put(key,value){
  if(this.method==='chain'){const i=this.home(key);this.visit(i);let n=this.buckets[i];while(n){this.visit(i,true);if(n.key===key){n.value=value;return false;}n=n.next;}this.buckets[i]={key,value,next:this.buckets[i]};this.size++;return true;}
  let firstDeleted=-1;
  for(const i of this.sequence(key)){this.visit(i);const state=this.states[i];if(state===LIVE&&this.keys[i]===key){this.values[i]=value;return false;}if(state===DELETED&&firstDeleted===-1)firstDeleted=i;if(state===EMPTY){this.store(firstDeleted===-1?i:firstDeleted,key,value);return true;}}
  if(firstDeleted!==-1){this.store(firstDeleted,key,value);return true;}throw Error('Таблица заполнена. Удалите запись или создайте таблицу большей ёмкости.');
 }
 get(key){
  if(this.method==='chain'){const i=this.home(key);this.visit(i);let n=this.buckets[i];while(n){this.visit(i,true);if(n.key===key)return n.value;n=n.next;}return null;}
  for(const i of this.sequence(key)){this.visit(i);if(this.states[i]===EMPTY)return null;if(this.states[i]===LIVE&&this.keys[i]===key)return this.values[i];}return null;
 }
 delete(key){
  if(this.method==='chain'){const i=this.home(key);this.visit(i);let prev=null,n=this.buckets[i];while(n){this.visit(i,true);if(n.key===key){if(prev)prev.next=n.next;else this.buckets[i]=n.next;this.size--;return true;}prev=n;n=n.next;}return false;}
  for(const i of this.sequence(key)){this.visit(i);if(this.states[i]===EMPTY)return false;if(this.states[i]===LIVE&&this.keys[i]===key){this.states[i]=DELETED;this.keys[i]=this.values[i]=null;this.size--;this.tombstones++;return true;}}return false;
 }
 items(){const out=[];if(this.method==='chain'){for(let n of this.buckets)while(n){out.push([n.key,n.value]);n=n.next;}}else for(let i=0;i<this.capacity;i++)if(this.states[i]===LIVE)out.push([this.keys[i],this.values[i]]);return out;}
 rebuild(){const entries=this.items();this.keys.fill(null);this.values.fill(null);this.states.fill(EMPTY);this.buckets.fill(null);this.size=this.tombstones=0;for(const [k,v] of entries)this.put(k,v);}
 resetCounter(){this.probes=0;this.trace=[];}
 snapshot(){return Array.from({length:this.capacity},(_,i)=>{const entries=[];if(this.method==='chain'){let n=this.buckets[i];while(n){entries.push([n.key.toString(),n.value]);n=n.next;}}else if(this.states[i]===LIVE)entries.push([this.keys[i].toString(),this.values[i]]);return {index:i,state:this.method==='chain'?'цепочка':['пусто','занято','удалено'][this.states[i]],entries};});}
}
const api={HashTable,mix64,parseKey};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HashLab=api;
})(typeof globalThis!=='undefined'?globalThis:this);

return module.exports;})();
function number(v){if(!String(v).trim()||!Number.isFinite(Number(v)))throw Error('Введите конечное число.');return Number(v);}function integer(v,a,b){const n=number(v);if(!Number.isInteger(n)||n<a||n>b)throw Error('Нужно целое число от '+a+' до '+b+'.');return n;}
function compute(v){if(!['linear','quadratic','double','chain'].includes(v.method))throw Error('Неизвестный метод.');const keys=v.keys.trim().split(/\s+/).map(Core.parseKey);if(keys.length>16)throw Error('В примере допускается не более 16 ключей.');const t=new Core.HashTable(v.method,16,true);for(const k of keys)t.put(k,'Запись '+k);if(v.deleted.trim())t.delete(Core.parseKey(v.deleted));t.resetCounter();const result=t.get(Core.parseKey(v.search));return {metrics:{'Результат':result??'Не найден','Обращений':t.probes,'Записей в таблице':t.size},tables:[{title:'Путь поиска',columns:['Шаг','Индекс','Объект'],rows:t.trace.map((x,i)=>[i+1,x.index,x.node?'узел цепочки':'ячейка'])},{title:'Состояние таблицы',columns:['Индекс','Состояние','Ключи'],rows:t.snapshot().map(x=>[x.index,x.state,x.entries.map(e=>e[0]).join(', ')||'—'])}],note:'Ёмкость 16; начальный индекс = ключ mod 16. Поиск проходит через удалённые ячейки и останавливается на свободной. При цепочках просматриваются узлы выбранной корзины.'};}
const spec={"title": "Трассировка поиска ключа", "description": "Вставьте ключи с одинаковым начальным индексом, удалите один из них и проследите, какие ячейки посещает поиск.", "fields": [{"name": "method", "label": "Разрешение коллизий", "value": "linear", "type": "text", "options": [["linear", "Линейное пробирование"], ["quadratic", "Квадратичное пробирование"], ["double", "Двойное хеширование"], ["chain", "Цепочки"]]}, {"name": "keys", "label": "Ключи · через пробел", "value": "1 17 33", "type": "text"}, {"name": "deleted", "label": "Удалить ключ · можно оставить пустым", "value": "17", "type": "text"}, {"name": "search", "label": "Найти ключ", "value": "33", "type": "text"}], "filename": "Результат — Трассировка поиска ключа"};
if(typeof document==="undefined"){module.exports={compute,spec};return;}
const root=document.querySelector('[data-code-lab]');
if(root){
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const form=root.querySelector('form'),fields=root.querySelector('.cl-fields'),out=root.querySelector('.cl-output'),status=root.querySelector('.cl-status');let last=null;
 for(const f of spec.fields){const label=el('label',f.label),input=el(f.options?'select':f.type==='textarea'?'textarea':'input');input.name=f.name;input.id='cl-'+f.name;
  if(f.options)for(const [v,t] of f.options){const o=el('option',t);o.value=v;input.append(o);}else if(f.type!=='textarea'){input.type=f.type||'text';if(f.type==='number')input.step='any';}
  input.value=f.value; if(f.type==='textarea'){input.rows=7;input.spellcheck=false;label.className='cl-wide';}label.htmlFor=input.id;label.append(input);fields.append(label);
 }
 const fmt=v=>v===null?'—':typeof v==='number'?Number.isInteger(v)?String(v):Number(v.toPrecision(7)).toLocaleString('ru-RU',{maximumFractionDigits:7}):String(v);
 function draw(result){out.replaceChildren();const metrics=el('div',undefined,'cl-metrics');for(const [k,v] of Object.entries(result.metrics||{})){const n=el('div');n.append(el('span',k),el('strong',fmt(v)));metrics.append(n);}out.append(metrics);
  for(const t of result.tables||[]){out.append(el('h4',t.title));const wrap=el('div',undefined,'cl-scroll'),table=el('table'),head=el('thead'),hr=el('tr');for(const c of t.columns)hr.append(el('th',c));head.append(hr);table.append(head);const body=el('tbody');for(const row of t.rows.slice(0,300)){const tr=el('tr');for(const c of row)tr.append(el('td',fmt(c)));body.append(tr);}table.append(body);wrap.append(table);out.append(wrap);if(t.rows.length>300)out.append(el('p','Показаны первые 300 строк; полный результат доступен в JSON.'));}
  if(result.note)out.append(el('p',result.note,'cl-note'));
 }
 function run(){try{const values=Object.fromEntries(spec.fields.map(f=>[f.name,form.elements.namedItem(f.name).value]));last=compute(values);draw(last);status.textContent='Расчёт выполнен. Измените данные и запустите снова.';status.dataset.state='success';root.querySelector('[data-cl-download]').disabled=false;}catch(e){last=null;out.replaceChildren();status.textContent=e.message;status.dataset.state='error';root.querySelector('[data-cl-download]').disabled=true;}}
 form.addEventListener('submit',e=>{e.preventDefault();run();});root.querySelector('[data-cl-reset]').onclick=()=>{for(const f of spec.fields)form.elements.namedItem(f.name).value=f.value;run();};
 root.querySelector('[data-cl-download]').onclick=()=>{if(!last)return;const blob=new Blob([JSON.stringify(last,null,2)],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download=spec.filename+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);};run();
}

})();