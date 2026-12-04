const backdrop=document.getElementById('modalBackdrop');
const form=document.getElementById('orderForm');
const select=document.getElementById('serviceSelect');
const toast=document.getElementById('toast');
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>toast.classList.remove('show'),2600)}
function openOrder(service='Магазины'){select.value=service;backdrop.hidden=false;document.body.style.overflow='hidden'}
function closeOrder(){backdrop.hidden=true;document.body.style.overflow=''}
document.querySelectorAll('[data-service]').forEach(card=>card.addEventListener('click',()=>openOrder(card.dataset.service)));
document.getElementById('catalogBtn').addEventListener('click',()=>document.getElementById('services').scrollIntoView({behavior:'smooth'}));
document.getElementById('modalClose').addEventListener('click',closeOrder);
backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeOrder()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeOrder()});
form.addEventListener('submit',e=>{
 e.preventDefault();
 const orders=JSON.parse(localStorage.getItem('belgo_demo_orders')||'[]');
 const order={id:Date.now(),service:select.value,from:document.getElementById('fromAddress').value.trim(),to:document.getElementById('toAddress').value.trim(),comment:document.getElementById('comment').value.trim(),status:'Создан',createdAt:new Date().toLocaleString('ru-RU')};
 orders.unshift(order);localStorage.setItem('belgo_demo_orders',JSON.stringify(orders));
 form.reset();closeOrder();notify('Тестовый заказ создан!'); 
});
document.getElementById('ordersNav').addEventListener('click',()=>{
 const orders=JSON.parse(localStorage.getItem('belgo_demo_orders')||'[]');
 if(!orders.length){notify('Пока нет заказов');return}
 notify('Заказов в этом браузере: '+orders.length);
});
document.getElementById('profileNav').addEventListener('click',()=>notify('Личный кабинет подключим следующим этапом'));
document.getElementById('profileBtn').addEventListener('click',()=>notify('Профиль появится в следующей версии'));
document.getElementById('locationBtn').addEventListener('click',()=>notify('Пока работаем в Белоярском'));
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
