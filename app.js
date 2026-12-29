const $=id=>document.getElementById(id);
const EXPENSES=["Groceries","Household","Rent","Utilities","Education","Medical","Travel","Fuel","Shopping","Dining","EMI / Loan","Entertainment","Personal","Insurance","Other"];
const INCOMES=["Salary","Business","Interest","Rental income","Other income"];
const KEY="myExpenseTracker_v1";
let state=load();
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{transactions:[],budgets:{}}}catch{return{transactions:[],budgets:{}}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));renderAll()}
const today=new Date(), monthStr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`, dateStr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
function monthOf(s){return (s||"").slice(0,7)}
function sum(arr,type){return arr.filter(x=>x.type===type).reduce((a,x)=>a+Number(x.amount),0)}
function setOptions(el,items){el.innerHTML=items.map(x=>`<option>${esc(x)}</option>`).join("")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function cats(){setOptions($("txCategory"),$("txType").value==="expense"?EXPENSES:INCOMES)}
function page(name){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("hidden",x.id!==name));document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.page===name));if(name==="add"&&!$("txId").value)cats();renderAll();window.scrollTo(0,0)}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>page(b.dataset.page));
["dashMonth","historyMonth","budgetMonth","reportMonth"].forEach(id=>$(id).value=monthStr(today));
$("txDate").value=dateStr(today);setOptions($("budgetCategory"),EXPENSES);cats();
$("txType").onchange=cats;
function filtered(m){return state.transactions.filter(x=>monthOf(x.date)===m)}
function renderDashboard(){
let m=$("dashMonth").value||monthStr(today),a=filtered(m),inc=sum(a,"income"),exp=sum(a,"expense"),bal=inc-exp;
$("dIncome").textContent=money(inc);$("dExpense").textContent=money(exp);$("dBalance").textContent=money(bal);$("dRate").textContent=(inc?Math.round(bal/inc*100):0)+"%";
let by={};a.filter(x=>x.type==="expense").forEach(x=>by[x.category]=(by[x.category]||0)+Number(x.amount));
let entries=Object.entries(by).sort((a,b)=>b[1]-a[1]),total=exp;
$("breakdown").innerHTML=entries.length?entries.map(([k,v])=>`<div class="catrow"><div class="catrowtop"><span>${esc(k)}</span><b>${money(v)} · ${total?Math.round(v/total*100):0}%</b></div><div class="bar"><span style="width:${total?v/total*100:0}%"></span></div></div>`).join(""):'<div class="empty">No expenses recorded for this month.</div>';
$("recent").innerHTML=renderTx(a.slice().sort((x,y)=>y.date.localeCompare(x.date)||y.id-x.id).slice(0,5));
}
function renderTx(arr){if(!arr.length)return '<div class="empty">No transactions found.</div>';return arr.map(x=>`<div class="tx"><div><div class="txname">${esc(x.category)} <span class="pill">${esc(x.payment||"")}</span></div><div class="txmeta">${esc(x.date)}${x.note?" · "+esc(x.note):""}</div></div><div style="text-align:right"><div class="amount ${x.type==="income"?"income":"expense"}">${x.type==="income"?"+":"−"}${money(x.amount)}</div><div class="actions" style="justify-content:flex-end;margin-top:5px"><button class="secondary smallbtn" onclick="editTx('${x.id}')">Edit</button><button class="danger smallbtn" onclick="deleteTx('${x.id}')">Delete</button></div></div></div>`).join("")}
function renderHistory(){let m=$("historyMonth").value,t=$("historyType").value,q=$("searchTx").value.toLowerCase();let a=state.transactions.filter(x=>(!m||monthOf(x.date)===m)&&(t==="all"||x.type===t)&&[x.category,x.note,x.payment].join(" ").toLowerCase().includes(q)).sort((x,y)=>y.date.localeCompare(x.date));$("historyList").innerHTML=renderTx(a)}
function renderBudget(){let m=$("budgetMonth").value||monthStr(today),a=filtered(m),b=state.budgets[m]||{};let rows=Object.entries(b);$("budgetList").innerHTML=rows.length?rows.map(([c,limit])=>{let spent=a.filter(x=>x.type==="expense"&&x.category===c).reduce((s,x)=>s+Number(x.amount),0),pct=limit?spent/limit*100:0;return `<div class="catrow"><div class="catrowtop"><b>${esc(c)}</b><span>${money(spent)} / ${money(limit)}</span></div><div class="bar"><span style="width:${Math.min(100,pct)}%;background:${pct>100?"#dc2626":"#16a34a"}"></span></div><div class="row" style="margin-top:5px"><small class="muted">${pct>100?"Over budget by "+money(spent-limit):money(Math.max(0,limit-spent))+" remaining"}</small><button class="danger smallbtn" style="flex:0" onclick="removeBudget('${esc(c)}')">Remove</button></div></div>`}).join(""):'<div class="empty">No budgets set for this month.</div>'}
function renderReports(){let m=$("reportMonth").value||monthStr(today),a=filtered(m),i=sum(a,"income"),e=sum(a,"expense");$("reportSummary").innerHTML=`<div class="grid"><div class="metric"><small>Income</small><strong>${money(i)}</strong></div><div class="metric"><small>Expenses</small><strong>${money(e)}</strong></div><div class="metric"><small>Net balance</small><strong>${money(i-e)}</strong></div><div class="metric"><small>Transactions</small><strong>${a.length}</strong></div></div>`;
let y=$("reportYear").value||today.getFullYear(),months=Array.from({length:12},(_,n)=>`${y}-${String(n+1).padStart(2,"0")}`),rows=months.map(m=>{let z=filtered(m);return{m,i:sum(z,"income"),e:sum(z,"expense"),n:z.length}});$("yearSummary").innerHTML=rows.map(r=>`<div class="tx"><div><b>${new Date(r.m+"-02").toLocaleString("en-IN",{month:"long"})}</b><div class="txmeta">${r.n} transactions</div></div><div style="text-align:right"><div class="income">${money(r.i)}</div><div class="expense">${money(r.e)}</div></div></div>`).join("")}
function renderAll(){renderDashboard();renderHistory();renderBudget();renderReports();$("dataCount").textContent=`${state.transactions.length} transactions and ${Object.values(state.budgets).reduce((n,x)=>n+Object.keys(x).length,0)} budget entries stored on this device.`}
$("txForm").onsubmit=e=>{e.preventDefault();let id=$("txId").value||String(Date.now())+Math.random().toString(16).slice(2);let obj={id,type:$("txType").value,amount:Number($("txAmount").value),date:$("txDate").value,category:$("txCategory").value,payment:$("txPayment").value,note:$("txNote").value.trim()};if(!obj.amount||obj.amount<=0||!obj.date)return alert("Enter a valid amount and date.");let idx=state.transactions.findIndex(x=>x.id===id);if(idx>=0)state.transactions[idx]=obj;else state.transactions.push(obj);clearForm();save();page("transactions")};
function clearForm(){$("txForm").reset();$("txId").value="";$("txDate").value=dateStr(today);$("formTitle").textContent="Add transaction";cats()}
$("resetForm").onclick=clearForm;
window.editTx=id=>{let x=state.transactions.find(t=>t.id===id);if(!x)return;$("txId").value=x.id;$("txType").value=x.type;cats();$("txAmount").value=x.amount;$("txDate").value=x.date;$("txCategory").value=x.category;$("txPayment").value=x.payment;$("txNote").value=x.note||"";$("formTitle").textContent="Edit transaction";page("add")};
window.deleteTx=id=>{if(confirm("Delete this transaction?")){state.transactions=state.transactions.filter(x=>x.id!==id);save()}};
$("saveBudget").onclick=()=>{let m=$("budgetMonth").value,c=$("budgetCategory").value,v=Number($("budgetAmount").value);if(!m||!v||v<=0)return alert("Enter a month and valid budget amount.");state.budgets[m]??={};state.budgets[m][c]=v;$("budgetAmount").value="";save()};
window.removeBudget=c=>{let m=$("budgetMonth").value;delete state.budgets[m]?.[c];save()};
["dashMonth","historyMonth","historyType","searchTx","budgetMonth","reportMonth","reportYear"].forEach(id=>$(id).addEventListener("input",renderAll));
let ys=$("reportYear");for(let y=today.getFullYear()-5;y<=today.getFullYear()+1;y++)ys.add(new Option(y,y));ys.value=today.getFullYear();
function download(name,content,type){let blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("backupBtn").onclick=()=>download("expense-tracker-backup-"+dateStr(today)+".json",JSON.stringify({version:1,exportedAt:new Date().toISOString(),...state},null,2),"application/json");
$("restoreBtn").onclick=()=>$("restoreFile").click();
$("restoreFile").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.transactions)||typeof d.budgets!=="object")throw Error();if(!confirm("Restore this backup? Current app data will be replaced."))return;state={transactions:d.transactions,budgets:d.budgets};save();alert("Backup restored.")}catch{alert("This backup file is not valid.")}e.target.value=""};
$("clearData").onclick=()=>{if(confirm("Permanently delete all transactions and budgets from this browser? Download a backup first if needed.")){state={transactions:[],budgets:{}};save()}};
$("exportCsv").onclick=()=>{let rows=[["Date","Type","Amount INR","Category","Payment method","Note"],...state.transactions.map(x=>[x.date,x.type,x.amount,x.category,x.payment,x.note||""])];let csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");download("expense-transactions.csv","\ufeff"+csv,"text/csv;charset=utf-8")};
$("quickAdd").onclick=$("bottomAdd").onclick=()=>{clearForm();page("add")};
let deferredPrompt;$("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").hidden=true}};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});
if("serviceWorker"in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error));
renderAll();
