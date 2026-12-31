const icons={"WandSparkles":"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/><path d=\"m14 7 3 3\"/><path d=\"M5 6v4\"/><path d=\"M19 14v4\"/><path d=\"M10 2v2\"/><path d=\"M7 8H3\"/><path d=\"M21 16h-4\"/><path d=\"M11 3H9\"/>","NotebookPen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","FileText":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","Pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","Send":"<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\"/><path d=\"m21.854 2.147-10.94 10.939\"/>","Save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>","CircleHelp":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","CircleCheck":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","Check":"<path d=\"M20 6 9 17l-5-5\"/>","CheckCheck":"<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>","Sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","Plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","Minus":"<path d=\"M5 12h14\"/>","Trash2":"<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>","ClipboardPaste":"<path d=\"M11 14h10\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v1.344\"/><path d=\"m17 18 4-4-4-4\"/><path d=\"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113\"/><rect x=\"8\" y=\"2\" width=\"8\" height=\"4\" rx=\"1\"/>","UserRound":"<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>","Package":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><path d=\"m7.5 4.27 9 5.15\"/>","ShoppingBag":"<path d=\"M16 10a4 4 0 0 1-8 0\"/><path d=\"M3.103 6.034h17.794\"/><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"/>","ReceiptText":"<path d=\"M13 16H8\"/><path d=\"M14 8H8\"/><path d=\"M16 12H8\"/><path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\"/>","MapPin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","Store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\"/><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\"/><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\"/>","Truck":"<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M15 18H9\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>","ChevronDown":"<path d=\"m6 9 6 6 6-6\"/>","X":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","Copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","Search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","RotateCcw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>","BookOpen":"<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>","ClipboardList":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M12 11h4\"/><path d=\"M12 16h4\"/><path d=\"M8 11h.01\"/><path d=\"M8 16h.01\"/>","CircleAlert":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","TriangleAlert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","MessageCircleMore":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/><path d=\"M8 12h.01\"/><path d=\"M12 12h.01\"/><path d=\"M16 12h.01\"/>","UserRoundCheck":"<path d=\"M2 21a8 8 0 0 1 13.292-6\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"m16 19 2 2 4-4\"/>","ListRestart":"<path d=\"M21 5H3\"/><path d=\"M7 12H3\"/><path d=\"M7 19H3\"/><path d=\"M12 18a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L11 14\"/><path d=\"M11 10v4h4\"/>","ChevronRight":"<path d=\"m9 18 6-6-6-6\"/>","Eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","PackageCheck":"<path d=\"M12 22V12\"/><path d=\"m16 17 2 2 4-4\"/><path d=\"M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753\"/><path d=\"M3.29 7 12 12l8.71-5\"/><path d=\"m7.5 4.27 8.997 5.148\"/>","ScanText":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M7 8h8\"/><path d=\"M7 12h10\"/><path d=\"M7 16h6\"/>","History":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","MessageSquareText":"<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/><path d=\"M7 11h10\"/><path d=\"M7 15h6\"/><path d=\"M7 7h8\"/>","Link2":"<path d=\"M9 17H7A5 5 0 0 1 7 7h2\"/><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","FilePlus2":"<path d=\"M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M14 19h6\"/><path d=\"M17 16v6\"/>","ClipboardCheck":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"m9 14 2 2 4-4\"/>","BadgeCheck":"<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"m9 12 2 2 4-4\"/>","Inbox":"<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>","Wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>"};
const $=id=>document.getElementById(id), money=n=>'NT$'+n.toLocaleString('en-US'), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
const blank=()=>({name:'',phone:'',shop:'',addr:'',repeat:false,last:false,items:[],memo:'',source:'',id:null})
const modal=$('modal')
let state=blank(),saved=[],toastTimer,dirty=false,mode=0
// 與 lib/quickOrder/domain.ts 的後台下單驗證一致，跨層測試會核對此上限。
const MAX_QTY_PER_ITEM=99999
const unit=r=>r.id<0?0:catalog[r.id].v[r.v][1], max=r=>r.id<0?99:Math.min(catalog[r.id].v[r.v][2],MAX_QTY_PER_ITEM),total=()=>state.items.reduce((a,r)=>a+unit(r)*r.n,0)
const qty=()=>state.items.reduce((a,r)=>a+r.n,0),unresolved=()=>state.items.some(r=>r.quantityInput!==undefined||r.id<0||r.n>max(r))
const named=r=>r.id<0?r.title:catalog[r.id].name
const spec=r=>r.id<0?'請確認商品':catalog[r.id].v[r.v][0]
function displayPack(label){
 const m=/^(\d{1,3}|[單一二兩三四五六七八九十])\s*(瓶|盒|包|罐|入|支)(?:裝)?(?:\s*\([^()+＋]*\))?$/.exec(label.normalize('NFKC').trim())
 if(!m)return null
 const ch={單:1,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10}
 return {count:ch[m[1]]||Number(m[1]),unit:m[2]}
}
function packLine(r){
 if(r.id<0)return ''
 const p=displayPack(spec(r))
 return p&&p.count>0?'<small class="pack-total">實際數量 '+p.count*r.n+' '+p.unit+'</small>':''
}
function quantityWarning(r){
 if(r.quantityInput!==undefined)return '<small class="pending">請輸入大於 0 的整數</small>'
 if(r.id>=0&&r.n>MAX_QTY_PER_ITEM)return '<small class="pending">單項最多 '+MAX_QTY_PER_ITEM.toLocaleString('en-US')+' 件</small>'
 return r.n>max(r)?'<small class="pending">僅剩 '+max(r)+' 組</small>':''
}
function quantityCheck(r){return r.check?'<small class="pending">請核對原文「'+esc(r.title)+'」</small>':''}
function photo(id){
 if(id<0)return '<div class="photo pending">'+icon('CircleAlert')+'</div>'
 if(!catalog[id].img)return '<div class="photo">'+icon('Package')+'</div>'
 const c=catalog[id];return '<div class="photo"><img referrerpolicy="no-referrer" alt="'+esc(c.name)+'" src="'+esc(c.img)+'" onerror="this.hidden=true"></div>'
}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3100)}
function closeDialog(){modal.close()}
function openBox(title,body,actions=''){
 modal.innerHTML='<div class="dhead heading"><h2 id="dialogTitle">'+title+'</h2><button aria-label="關閉" onclick="closeDialog()">'+icon('X')+'</button></div><div class="dbody">'+body+'</div>'+(actions?'<div class="dfoot">'+actions+'</div>':'')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{if(busy)return;if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}}
function btn(label,action,cls='primary',ic=''){return '<button class="'+cls+'" onclick="'+action+'">'+(ic?icon(ic):'')+label+'</button>'}
function confirmChange(action){
 if(!dirty){action();return}
 openBox('保留目前的訂單？','目前有未儲存的內容，可以先放進草稿匣。',btn('捨棄變更','discard()','outline')+btn('先存草稿','keep()'))
 window.discard=()=>{closeDialog();action()}
 window.keep=()=>{saveDraft();closeDialog();action()}
}
function newOrder(){confirmChange(()=>{state=blank();dirty=false;mode=-1;$('msg').value='';render();window.scrollTo(0,0);$('msg').focus()})}
function updateStatus(){
 const changed=$('msg').value.trim()!==state.source
 const warn=unresolved()||changed
 $('status').className=warn?'pending':''
 const status=changed?'訊息已修改，請重新解析':unresolved()?'有商品待確認':state.items.length?'已整理 '+state.items.length+' 項商品'+(state.repeat?' · 回購客':''):state.source?'未辨識商品，請手動新增':'貼上後自動解析'
 $('status').innerHTML=icon(warn?'CircleAlert':state.items.length?'CircleCheck':'MessageSquareText')+status
 $('parse').classList.toggle('ready',changed||!state.source)
 $('parse').innerHTML=icon('Sparkles')+(state.source?'重新解析':'解析訊息')
 $('parse').disabled=!$('msg').value.trim()
}
$('msg').oninput=()=>{dirty=true;updateStatus()}
async function paste(){
 try {const value=await navigator.clipboard.readText();if(!value)throw Error();$('msg').value=value.slice(0,1500);$('msg').oninput();parseMessage()}
 catch{$('msg').focus();$('msg').select();toast('請長按訊息框貼上，或使用 Ctrl / ⌘ + V')}
}
function render(){
 updateStatus()
 $('channel').value=state.channel||'line_dm';renderWarnings()
 $('count').textContent=state.items.length
 $('lines').innerHTML=state.items.length?'<div class="tableHead"><span>商品／規格</span><span>數量</span><span>小計</span></div>'+state.items.map((r,i)=>{
 const n=esc(named(r));return '<div class="item"><div class="product">'+photo(r.id)+'<div class="desc"><b>'+n+'</b>'+'<span id="qty-check-'+i+'">'+quantityCheck(r)+'</span>'+'<button class="spec '+(r.id<0?'pending':'')+'" onclick="editItem('+i+')" aria-label="選擇 '+n+' 規格">'+esc(spec(r))+(r.id<0?'':' · '+money(unit(r)))+icon('ChevronDown')+'</button>'+'<span id="qty-pack-'+i+'">'+packLine(r)+'</span><span id="qty-warning-'+i+'">'+quantityWarning(r)+'</span>'+'</div></div><div class="quantity"><button id="qty-minus-'+i+'" type="button" aria-label="減少'+n+'" onclick="inc('+i+',-1)" '+(r.n<=1?'disabled':'')+'>'+icon('Minus')+'</button><input id="qty-'+i+'" class="qty-input" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="'+n+' 數量" aria-invalid="'+(r.quantityInput!==undefined)+'" value="'+esc(r.quantityInput??r.n)+'" onfocus="this.select()" oninput="editQuantity('+i+',this)" onblur="finishQuantity('+i+',this)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}"><button id="qty-plus-'+i+'" type="button" aria-label="增加'+n+'" onclick="inc('+i+',1)" '+(r.n>=max(r)?'disabled':'')+'>'+icon('Plus')+'</button></div><div class="amount" id="qty-amount-'+i+'">'+(r.id<0?'待確認':money(unit(r)*r.n))+'</div><button class="remove" aria-label="刪除'+n+'" onclick="removeItem('+i+')">'+icon('Trash2')+'</button></div>'
 }).join(''):'<div class="empty"><span class="emptyIcon">'+icon('ShoppingBag')+'</span>解析訊息，或手動新增商品</div>'
 $('memoBar').innerHTML=btn(esc(state.memo||'新增訂單備註'),'note()','','NotebookPen')
 renderContact()
 renderSummary()
 $('badge').textContent=saved.length||''
}
function renderSummary(){
 $('bill').innerHTML='<div class="billLine"><span>商品小計（'+qty()+' 件）</span><span>'+money(total())+'</span></div><div class="billLine"><span>結帳</span><span class="green">取貨時付款</span></div><div class="billLine"><span>付款方式</span><span>取貨付款</span></div><div class="between total"><span>'+(unresolved()?'暫計金額':'應付總額')+'</span><strong>'+money(total())+'</strong></div>'
 $('mobilePrice').innerHTML='<small>'+(unresolved()?'暫計':'合計')+' · '+qty()+' 件</small><b>'+money(total())+'</b>'
}
// Keep the input mounted while typing so the mobile keyboard and caret remain in place.
function setQuantity(i,n){
 const r=state.items[i]
 if(!r||!Number.isSafeInteger(n)||n<1)return
 if(r.n!==n){
  r.n=n
  if(r.requested_count){const p=r.id>=0&&displayPack(spec(r));r.check=!!r.check||!p||p.unit!==r.requested_unit||p.count*r.n!==r.requested_count;r.requested_count=null;r.requested_unit=null}
 }
 delete r.quantityInput
 dirty=true
}
function renderQuantity(i,input){
 const r=state.items[i]
 input.setAttribute('aria-invalid',String(r.quantityInput!==undefined))
 $('qty-minus-'+i).disabled=r.n<=1
 $('qty-plus-'+i).disabled=r.n>=max(r)
 $('qty-check-'+i).innerHTML=quantityCheck(r)
 $('qty-pack-'+i).innerHTML=packLine(r)
 $('qty-warning-'+i).innerHTML=quantityWarning(r)
 $('qty-amount-'+i).textContent=r.id<0?'待確認':money(unit(r)*r.n)
 updateStatus();renderSummary()
}
function editQuantity(i,input){
 const r=state.items[i], raw=input.value.normalize('NFKC')
 const n=Number(raw)
 if(/^\d+$/.test(raw)&&Number.isSafeInteger(n)&&n>=1){setQuantity(i,n)}
 else{r.quantityInput=input.value;dirty=true}
 renderQuantity(i,input)
}
function finishQuantity(i,input){
 const r=state.items[i]
 if(r.quantityInput===undefined)input.value=String(r.n)
}
function inc(i,n){
 const r=state.items[i],next=r.n+n
 if(next<1||(n>0&&next>max(r)))return
 setQuantity(i,next);render()
}
function removeItem(i){state.items.splice(i,1);dirty=true;render();toast('已從確認單移除')}
function note(){openBox('訂單備註','<textarea id="note" aria-label="訂單備註" rows="4" maxlength="200" placeholder="例如：方便的話，請一起寄出。">'+esc(state.memo)+'</textarea>',btn('儲存備註','saveNote()'))}
function saveNote(){state.memo=$('note').value.trim();dirty=true;closeDialog();render()}
function choose(index=-1,query=''){
 if(!catalog.length)return toast('商品尚未載入，請稍後再試或重新整理')
 openBox(index<0?'新增商品':'重新選擇商品','<input id="lookup" class="search" type="search" aria-label="搜尋商品" placeholder="輸入商品名稱，如魚油、鎂、維生素 C" value="'+esc(query)+'"><div id="found"></div>')
 function results(){
 const term=$('lookup').value.toLowerCase().replace(/\s/g,'').replace('胺','氨')
 $('found').innerHTML=ranked(index).filter(p=>norm([p.name,...p.v.flatMap(v=>[v[0],v[4]])].join(' ')).includes(norm(term))).map(p=>'<button class="picker" onclick="variants('+p.id+','+index+')">'+photo(p.id)+'<span class="selecttext">'+esc(p.name)+'<small>'+money(p.v[0][1])+(p.v.length>1?' 起':'')+'</small></span>'+icon('ChevronRight')+'</button>').join('')||'<div class="empty">目錄中沒有符合的商品</div>'
 }
 $('lookup').oninput=results;results()
}
function variants(id,index){
 const c=catalog[id],r=state.items[index]
 openBox('選擇商品規格','<div class="product">'+photo(id)+'<b>'+esc(c.name)+'</b></div><br>'+c.v.map(([label,price,stock],v)=>'<button '+(!stock?'disabled':'')+' class="picker '+(r?.id===id&&r.v===v?'chosen':'')+'" onclick="selectItem('+id+','+index+','+v+')"><span class="selecttext">'+esc(label)+'<small>'+(stock?'有庫存':'已售完')+'</small></span><strong>'+money(price)+'</strong>'+(r?.id===id&&r.v===v?icon('Check'):'')+'</button>').join('')+'<p class="muted" style="margin-top:16px">每個規格以一組計算。改選規格後，請核對組數。</p>',btn('改選其他商品','choose('+index+')','outline','Search'))
}
function selectItem(id,i,v){
 const previous=state.items[i]
 const item={id,v,n:previous?.n||1}
 if(previous?.requested_count){
   const pack=displayPack(catalog[id].v[v][0])
   const matches=pack&&pack.count>0&&pack.unit===previous.requested_unit&&previous.requested_count%pack.count===0
   item.n=matches?previous.requested_count/pack.count:1
   item.title=previous.title;item.requested_count=previous.requested_count;item.requested_unit=previous.requested_unit;item.check=!matches
 }
 if(i>=0&&state.items.some((r,k)=>k!==i&&r.id===id&&r.v===v))return openBox('已有相同規格','請直接調整原商品數量。',btn('返回','closeDialog()'))
 if(i<0){const existing=state.items.find(x=>x.id===id&&x.v===v);if(existing){if(existing.n>=max(existing)){openBox('已達庫存上限','請改選其他規格。',btn('返回','choose()'));return}existing.n++}else state.items.push(item)}
 else state.items[i]=item
 dirty=true;closeDialog();render()
}
function saveDraft(){
 if(!state.id)state.id=Date.now()
 saved=saved.filter(d=>d.id!==state.id)
 saved.unshift({...structuredClone(state),time:new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false}),message:$('msg').value})
 dirty=false;render();toast('已存入草稿匣，僅保留到本頁重新整理前')
}
function drafts(){
 openBox('草稿匣','<p class="muted">草稿只在本頁暫存，重新整理後會清除。</p>'+(saved.length?saved.map(d=>'<div class="row"><button class="picker" onclick="loadDraft('+d.id+')"><span class="selecttext">'+esc(d.name||'未命名顧客')+' · '+d.items.length+' 項商品<small>'+esc(d.message.substring(0,38))+'</small></span>'+d.time+'</button><button class="remove" aria-label="刪除草稿" onclick="deleteDraft('+d.id+')">'+icon('Trash2')+'</button></div>').join(''):'<div class="empty"><span class="emptyIcon">'+icon('Inbox')+'</span>尚無草稿</div>'))
}
function loadDraft(id){const copy=structuredClone(saved.find(x=>x.id===id));confirmChange(()=>{state=copy;$('msg').value=copy.message;dirty=false;render();closeDialog();window.scrollTo(0,0)})}
function deleteDraft(id){saved=saved.filter(s=>s.id!==id);if(state.id===id){state.id=null;dirty=true}drafts();render()}
function submitOrder(){
 if(busy)return
 if(state.source!==$('msg').value.trim())return openBox('訊息還沒解析','目前商品清單可能與最新訊息不同。請重新解析，或確認使用目前手動整理的清單。',btn('依目前清單建立訂單','useManual()')+($('msg').value.trim()?btn('重新解析','parseNow(false)','outline'):''))
 if(!state.items.length)return choose()
 const invalid=state.items.findIndex(x=>x.quantityInput!==undefined)
 if(invalid>=0){const input=$('qty-'+invalid);input.focus();input.scrollIntoView({block:'center',behavior:'smooth'});return toast('請先輸入正確的商品數量')}
 const k=state.items.findIndex(x=>x.id<0||x.n>max(x))
 if(k>=0){const r=state.items[k];return openBox('請先確認商品',esc(named(r))+(r.id<0?' 有多個可能選項，請確認顧客需要的商品。':r.n>MAX_QTY_PER_ITEM?' 超過單項數量上限 '+MAX_QTY_PER_ITEM.toLocaleString('en-US')+' 件，請先調整。':' 目前數量超出庫存，請先調整。'),r.id<0?btn('選擇商品','editItem('+k+')'):btn('返回清單','closeDialog()'))}
 if(!state.name.trim())return contact('receiver','請填寫收件人姓名')
 if(!/^09[0-9]{8}$/.test(state.phone))return contact('tel','手機需為 09 開頭的 10 碼')
 if(!state.store)return contact('searchStore','請選擇正確的取貨門市')
 return share()
}
function useManual(){state.source=$('msg').value.trim();render();submitOrder()}
let reply='',createdOrderUrl=''
function orderDetailUrl(result){
 const id=result?.order_id
 return id?'/admin/orders/'+encodeURIComponent(String(id)):'/admin/orders?search='+encodeURIComponent(String(result?.order_no||''))
}
function viewOrder(){if(createdOrderUrl)(window.top||window).location.assign(createdOrderUrl)}
async function copyReply(){try{await navigator.clipboard.writeText(reply);$('copied').textContent='已複製確認文字，未傳送訊息。'}catch{let range=document.createRange();range.selectNodeContents($('slip'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('copied').textContent='已選取文字，請長按複製。'}}
const catalog=[],root='/api/admin/quick-order'
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s-]/g,'').replaceAll('胺','氨').replaceAll('維他命','維生素')
function ranked(i){
 const ids=state.items[i]?.ids||[]
 return [...catalog.filter(p=>ids.includes(p.key)).sort((a,b)=>ids.indexOf(a.key)-ids.indexOf(b.key)),...catalog.filter(p=>!ids.includes(p.key))]
}
function editItem(i){const r=state.items[i];if(r.id<0)choose(i);else variants(r.id,i)}
async function api(url,body){
 const res=await fetch(url,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 const json=await res.json()
 if(!res.ok||!json.success)throw Error(json.error||'請重新登入後再試')
 return json.data
}
const ready=api(root+'/catalog').then(rows=>{
 for(const p of rows)catalog.push({id:catalog.length,key:p.id,name:p.product_name,img:p.cover_image_url,v:p.product_variants.map(v=>[v.variant_name,Number(v.sale_price),Number(v.stock_qty),v.id,v.sku_code])})
}).catch(e=>openBox('商品載入失敗',esc(e.message),btn('重新載入','location.reload()')))
$('channel').onchange=e=>{state.channel=e.target.value;dirty=true}
$('msg').onpaste=()=>setTimeout(()=>{if(!state.source&&!state.items.length&&!state.name)parseMessage()},0)
function parseMessage(){
 if(state.items.length||state.name||state.shop||state.phone)return openBox('重新解析訊息？','將替換目前的商品與收件資料，保留訂單備註。',btn('取消','closeDialog()','outline')+btn('重新解析','parseNow()'))
 return parseNow()
}
function assignStore(s,t){
 s.store=s.shop=s.addr=s.storeName=s.storeCode=''
 if(t){s.store=t.id;s.storeName=t.store_name;s.storeCode=t.store_code||'';s.shop=t.store_name+(t.store_code?' '+t.store_code:'');s.addr=t.address;s.query=t.store_name}
}
async function parseNow(){
 const text=$('msg').value.trim()
 if(!text)return
 openBox('解析中','正在比對商品與門市…')
 const token=modal.firstChild
 try{
 await ready
 if(!catalog.length)return openBox('無可用商品','請重新整理或確認權限。',btn('重新載入','location.reload()'));if(token!==modal.firstChild||!modal.open)return
 const d=await api(root+'/parse',{text})
 if(token!==modal.firstChild||!modal.open)return
 const s={...blank(),channel:state.channel,id:state.id,memo:state.memo,source:text,name:d.customer_name||'',phone:d.phone||'',stores:d.store_candidates||[],query:d.store_query||'',warnings:d.warnings||[]}
 assignStore(s,d.store)
 for(const row of d.items){
 const c=row.selected,p=c&&catalog.find(x=>x.key===c.product_id),v=p?.v.findIndex(x=>x[3]===c.variant_id)??-1
 const existing=v>=0&&s.items.find(x=>x.id===p.id&&x.v===v)
 if(existing){existing.n+=row.quantity;existing.check=true;existing.title+='、'+row.raw;if(existing.requested_unit&&existing.requested_unit===row.requested_unit)existing.requested_count+=row.requested_count;else{existing.requested_count=null;existing.requested_unit=null}continue}
 s.items.push({id:v<0?-1:p.id,v,n:row.quantity,title:row.raw,requested_count:row.requested_count,requested_unit:row.requested_unit,check:v>=0&&!row.confident,ids:(row.candidates||[]).map(x=>x.product_id)})
 }
 state=s;dirty=true;closeDialog();render()
 }catch(e){if(token===modal.firstChild&&modal.open)openBox('解析失敗',esc(e.message),btn('返回修改','closeDialog()'))}
}
let storeTimer,storeRequest=0,storeOwner
function renderWarnings(){
 const warnings=(state.warnings||[]).filter(w=>{
   if(state.store && /找不到門市|手動選擇|地址搜尋門市/.test(w))return false
   if(state.items.length && /沒有解析到商品|找不到商品/.test(w))return false
   return true
 })
 $('warnings').textContent=warnings.join(' · ')
}
function normalizePhone(value){
 return value.normalize('NFKC').replace(/\+886[\s-]?9/,'09').replace(/[\s-]/g,'')
}
function renderContact(){
 const changed=storeOwner!==state
 if(changed){
   storeOwner=state;clearTimeout(storeTimer);storeRequest++
   if(state.searching){state.searching=false}
 }
 $('receiver').value=state.name
 $('tel').value=state.phone
 $('searchStore').value=state.store?(state.storeName||state.shop):(state.query||'')
 renderStores()
 if(changed&&!state.store&&state.query&&!state.stores?.length)searchStores(true)
}
function renderStores(){
 $('storeSelected').innerHTML=state.store?'<div class="chosen-store">'+icon('CircleCheck')+'<div><b>'+esc(state.storeName||state.shop)+(state.storeCode?' · 店號 '+esc(state.storeCode):'')+'</b><small>'+esc(state.addr)+'</small></div></div>':''
 $('clearStore').hidden=!$('searchStore').value
 const rows=state.stores||[]
 $('stores').innerHTML=state.store?'':state.searching?'<p class="store-hint">搜尋中…</p>':rows.length?'<p class="store-hint">請點選取貨門市</p>'+rows.map((t,i)=>'<button type="button" class="picker" onclick="pickStore('+i+')"><span><b>'+esc(t.store_name)+' · '+esc(t.store_code)+'</b><small>'+esc(t.address)+'</small></span>'+icon('ChevronRight')+'</button>').join(''):state.query?'<p class="store-hint">'+esc(state.searchError||'尚未找到門市，請試試店名、6 碼店號或地址')+'</p>':''
}
function searchStores(immediate=false){
 const owner=state,q=(state.query||'').trim(),request=++storeRequest
 clearTimeout(storeTimer)
 state.searching=!!q;state.stores=[];state.searchError=''
 renderStores()
 if(!q)return
 storeTimer=setTimeout(async()=>{
   try{
     const rows=await api('/api/stores?limit=40&search='+encodeURIComponent(q))
     if(owner!==state||request!==storeRequest||state.store)return
     state.stores=Array.isArray(rows)?rows:[]
   }catch(e){
     if(owner!==state||request!==storeRequest)return
     state.searchError='查詢失敗，請重新輸入門市關鍵字'
   }finally{
     if(owner===state&&request===storeRequest){state.searching=false;renderStores()}
   }
 },immediate?0:220)
}
$('receiver').oninput=e=>{
 state.name=e.target.value;dirty=true
 state.warnings=(state.warnings||[]).filter(w=>!/^姓名取|找不到姓名/.test(w))
 $('err').textContent='';renderWarnings()
}
$('tel').oninput=e=>{
 state.phone=normalizePhone(e.target.value);dirty=true;$('err').textContent=''
}
$('tel').onblur=()=>{ $('tel').value=state.phone }
$('searchStore').oninput=e=>{
 assignStore(state,null);state.query=e.target.value;state.stores=[];dirty=true;$('err').textContent=''
 searchStores()
}
$('clearStore').onclick=()=>{
 assignStore(state,null);state.query='';state.stores=[];state.searchError='';state.searching=false;storeRequest++;clearTimeout(storeTimer);dirty=true
 $('searchStore').value='';$('err').textContent='';renderStores();$('searchStore').focus()
}
function pickStore(i){
 const t=state.stores?.[i];if(!t)return
 clearTimeout(storeTimer);storeRequest++
 assignStore(state,t);state.stores=[];state.searching=false;state.searchError='';dirty=true
 $('searchStore').value=state.storeName;$('err').textContent='';renderStores();renderWarnings()
}
function contact(field,message){
 closeDialog()
 $('err').textContent=message
 const input=$(field)
 input.focus({preventScroll:true});input.scrollIntoView({block:'center',behavior:'smooth'})
}
let busy=false
modal.oncancel=e=>{if(busy)e.preventDefault()}
async function share(){
 if(busy||!state.items.length||!state.store||!state.name.trim()||!/^09[0-9]{8}$/.test(state.phone)||unresolved())return
 busy=true;$('createOrder').disabled=true;openBox('建立中','請稍候…');modal.querySelector('button').disabled=true
 try{
 const result=await api(root,{customer_name:state.name.trim(),phone:state.phone,store_id:state.store,note:state.memo,source:state.channel||'line_dm',items:state.items.map(r=>({product_id:catalog[r.id].key,variant_id:catalog[r.id].v[r.v][3],quantity:r.n}))})
 reply=result.confirm_text||result.order_no
 createdOrderUrl=orderDetailUrl(result)
 saved=saved.filter(d=>d.id!==state.id);state=blank();dirty=false;$('msg').value='';render()
 openBox('訂單已建立 · '+esc(result.order_no),'<div id="slip" class="receipt-text">'+esc(reply)+'</div><p id="copied"></p>'+(result.source_recorded===false?'來源未記錄':''),btn('查看訂單','viewOrder()','outline')+btn('複製 LINE 確認單','copyReply()'))
 }catch(e){openBox('請核對訂單',esc(e.message)+'<p>若連線中斷，請先查訂單列表，避免重複建立。</p>',btn('返回','closeDialog()'))}
 finally{busy=false;$('createOrder').disabled=false}
}
render()
function help(){openBox('操作說明','<h3>貼上訊息</h3><p>新訂單貼上後自動解析。修改原文後，請按重新解析。</p><h3>核對訂單</h3><p>點規格可換商品或規格，點數字可直接輸入商品數量。橘色原文請特別核對。姓名、手機、門市可直接修改。門市辨識不確定時，從候選清單直接點選。</p><h3>送出與回覆</h3><p>核對商品與收件資料後，按「確認建立訂單」直接送出。複製確認單後請自行回覆顧客。草稿會在離開或重新整理時清除。</p>')}


