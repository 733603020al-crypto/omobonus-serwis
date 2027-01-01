/* Единая проверка NIP для form.html и autoreset.html: контрольная сумма + белый список МФ */
function nipValid(d){const c=[6,5,7,2,3,4,5,6,7].reduce((a,x,i)=>a+x*+d[i],0)%11;return d.length===10&&c!==10&&c===+d[9]}
function tcase(x){return x.toLowerCase().replace(/(^|[\s\-(\/."])([a-ząćęłńóśźż])/g,(m,p,c)=>p+c.toUpperCase())}
function prettyName(n){return tcase(n).replace('Spółka Z Ograniczoną Odpowiedzialnością','Sp. z o.o.').replace('Spółka Akcyjna','S.A.').replace('Spółka Jawna','sp. j.').replace('Spółka Komandytowa','sp. k.').replace('Spółka Cywilna','s.c.')}
function prettyAddr(a){return a.split(', ').map(p=>/^\d\d-\d\d\d/.test(p)?p.replace(/^(\d\d-\d\d\d)\s+(.*)$/,(m,z,c)=>z+' '+tcase(c)):tcase(p)).join(', ')}
async function nipSubject(d){const r=await fetch('https://wykazpodatnikowvat.mf.gov.pl/api/search/nip/'+d+'?date='+new Date().toISOString().slice(0,10));if(!r.ok)throw 0;const j=await r.json();return j.result&&j.result.subject}
