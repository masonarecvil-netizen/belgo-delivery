const overlay=document.getElementById('overlay'),form=document.getElementById('orderForm'),select=document.getElementById('serviceSelect'),toast=document.getElementById('toast');
function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(window.belgoToast);window.belgoToast=setTimeout(()=>toast.classList.remove('show'),2500)}
function openOrder(service='Магазины'){select.value=service;overlay.hidden=false;document.body.style.overflow='hidden'}
function closeOrder(){overlay.hidden=true;document.body.style.overflow=''}
document.querySelectorAll('[data-service]').forEach(x=>x.addEventListener('click',()=>openOrder(x.dataset.service)));
document.getElementById('catalogBtn').addEventListener('click',()=>document.getElementById('services').scrollIntoView({behavior:'smooth'}));
document.getElementById('closeModal').addEventListener('click',closeOrder);
overlay.addEventListener('click',e=>{if(e.target===overlay)closeOrder()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeOrder()});
form.addEventListener('submit',e=>{e.preventDefault();const orders=JSON.parse(localStorage.getItem('belgo_demo_orders')||'[]');orders.unshift({id:Date.now(),service:select.value,from:document.getElementById('fromAddress').value.trim(),to:document.getElementById('toAddress').value.trim(),comment:document.getElementById('comment').value.trim(),status:'Создан',createdAt:new Date().toLocaleString('ru-RU')});localStorage.setItem('belgo_demo_orders',JSON.stringify(orders));form.reset();closeOrder();notify('Тестовый заказ создан!')});
document.getElementById('ordersNav').addEventListener('click',()=>{const n=JSON.parse(localStorage.getItem('belgo_demo_orders')||'[]').length;notify(n?'Заказов в этом браузере: '+n:'Пока нет заказов')});
document.getElementById('favoritesNav').addEventListener('click',()=>notify('Избранное появится в следующей версии'));
document.getElementById('profileNav').addEventListener('click',()=>notify('Личный кабинет подключим следующим этапом'));
document.getElementById('profileBtn').addEventListener('click',()=>notify('Профиль появится в следующей версии'));
document.getElementById('locationBtn').addEventListener('click',()=>notify('Пока доступен Белоярский'));
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
