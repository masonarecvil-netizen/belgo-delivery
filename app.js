'use strict';

const $ = (id) => document.getElementById(id);
const overlay = $('overlay');
const form = $('orderForm');
const select = $('serviceSelect');
const toast = $('toast');
const STORAGE = { orders: 'belgo_demo_orders', favorites: 'belgo_demo_favorites' };
let toastTimer;

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (_) { return []; }
}
function writeList(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (_) { notify('Не удалось сохранить данные. Проверьте память браузера.'); return false; }
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
function openOrder(service = 'Магазины') {
  select.value = service;
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  $('fromAddress').focus({ preventScroll: true });
}
function closeOrder() {
  overlay.hidden = true;
  document.body.style.overflow = '';
}
function openInfoSheet(title, body) {
  const old = $('infoOverlay');
  if (old) old.remove();
  const layer = document.createElement('div');
  layer.className = 'overlay';
  layer.id = 'infoOverlay';
  layer.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="infoTitle"><button class="close" type="button" aria-label="Закрыть">×</button><div class="kicker">BELGO • ЛИЧНЫЙ РАЗДЕЛ</div><h2 id="infoTitle">${escapeHTML(title)}</h2><div class="info-content">${body}</div></section>`;
  document.body.appendChild(layer);
  document.body.style.overflow = 'hidden';
  const close = () => { layer.remove(); document.body.style.overflow = ''; };
  layer.querySelector('.close').addEventListener('click', close);
  layer.addEventListener('click', (event) => { if (event.target === layer) close(); });
  layer.querySelectorAll('[data-remove-order]').forEach((button) => button.addEventListener('click', () => {
    const id = Number(button.dataset.removeOrder);
    writeList(STORAGE.orders, readList(STORAGE.orders).filter((order) => order.id !== id));
    close(); showOrders();
  }));
  layer.querySelectorAll('[data-remove-favorite]').forEach((button) => button.addEventListener('click', () => {
    const service = button.dataset.removeFavorite;
    writeList(STORAGE.favorites, readList(STORAGE.favorites).filter((item) => item !== service));
    close(); showFavorites();
  }));
  layer.querySelector('[data-close-sheet]')?.addEventListener('click', close);
}
function showOrders() {
  const orders = readList(STORAGE.orders);
  const body = orders.length ? `<div class="saved-list">${orders.map((order) => `<article class="saved-card"><div class="saved-card-top"><b>${escapeHTML(order.service)}</b><span>${escapeHTML(order.status || 'Создан')}</span></div><p><strong>Откуда:</strong> ${escapeHTML(order.from)}</p><p><strong>Куда:</strong> ${escapeHTML(order.to)}</p>${order.comment ? `<p>${escapeHTML(order.comment)}</p>` : ''}<small>${escapeHTML(order.createdAt || '')}</small><button class="text-action" type="button" data-remove-order="${Number(order.id)}">Удалить из истории</button></article>`).join('')}</div>` : '<div class="empty-state"><span>▤</span><b>Пока нет заказов</b><p>Оформленные на этом устройстве тестовые заказы появятся здесь.</p><button class="submit" type="button" data-close-sheet>Понятно</button></div>';
  openInfoSheet('Мои заказы', body);
}
function showFavorites() {
  const favorites = readList(STORAGE.favorites);
  const body = favorites.length ? `<div class="saved-list">${favorites.map((service) => `<article class="saved-card favorite-card"><b>${escapeHTML(service)}</b><button class="text-action" type="button" data-remove-favorite="${escapeHTML(service)}">Убрать из избранного</button><button class="submit" type="button" data-order-favorite="${escapeHTML(service)}">Заказать →</button></article>`).join('')}</div>` : '<div class="empty-state"><span>♡</span><b>Избранное пока пустое</b><p>Добавьте услугу в избранное при оформлении заказа.</p><button class="submit" type="button" data-close-sheet>Понятно</button></div>';
  openInfoSheet('Избранное', body);
  $('infoOverlay').querySelectorAll('[data-order-favorite]').forEach((button) => button.addEventListener('click', () => { const service = button.dataset.orderFavorite; $('infoOverlay').remove(); document.body.style.overflow = ''; openOrder(service); }));
}
function showProfile() {
  const count = readList(STORAGE.orders).length;
  openInfoSheet('Профиль', `<div class="profile-summary"><div class="profile-avatar">Е</div><div><b>Гость BELGO</b><p>Профиль на этом устройстве</p></div></div><div class="saved-card"><p><strong>Тестовых заказов:</strong> ${count}</p><p>Регистрация, телефон и общий аккаунт пока не подключены.</p></div><p class="demo">Данные этого прототипа хранятся только в браузере устройства.</p><button class="submit" type="button" data-close-sheet>Понятно</button>`);
}

document.querySelectorAll('[data-service]').forEach((button) => button.addEventListener('click', () => openOrder(button.dataset.service)));
$('catalogBtn').addEventListener('click', () => $('services').scrollIntoView({ behavior: 'smooth', block: 'start' }));
$('closeModal').addEventListener('click', closeOrder);
overlay.addEventListener('click', (event) => { if (event.target === overlay) closeOrder(); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { if (!overlay.hidden) closeOrder(); const info = $('infoOverlay'); if (info) { info.remove(); document.body.style.overflow = ''; } }
});
$('ordersNav').addEventListener('click', showOrders);
$('favoritesNav').addEventListener('click', showFavorites);
$('profileNav').addEventListener('click', showProfile);
$('profileBtn').addEventListener('click', showProfile);
$('locationBtn').addEventListener('click', () => notify('Сейчас BELGO работает в тестовом режиме в Белоярском.'));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const from = $('fromAddress').value.trim();
  const to = $('toAddress').value.trim();
  if (from.length < 3 || to.length < 3) { notify('Укажите адрес подробнее — минимум 3 символа.'); return; }
  const orders = readList(STORAGE.orders);
  const order = { id: Date.now(), service: select.value, from, to, comment: $('comment').value.trim(), status: 'Создан · демо', createdAt: new Date().toLocaleString('ru-RU') };
  if (!writeList(STORAGE.orders, [order, ...orders].slice(0, 50))) return;
  const favorites = readList(STORAGE.favorites);
  if (!favorites.includes(order.service)) writeList(STORAGE.favorites, [...favorites, order.service]);
  form.reset();
  closeOrder();
  notify('Тестовый заказ сохранён на этом устройстве.');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => notify('Офлайн-режим пока недоступен.')));
}
const authPhone = document.getElementById('authPhone');
const sendCodeBtn = document.getElementById('sendCodeBtn');

if (authPhone && sendCodeBtn) {
  sendCodeBtn.addEventListener('click', () => {
    const phone = authPhone.value.trim();

    if (!/^\+7\d{10}$/.test(phone)) {
      alert('Введите номер в формате +79001234567');
      return;
    }

    const authScreen = document.getElementById('authScreen');
    const app = document.querySelector('.app');

    if (authScreen) authScreen.style.display = 'none';
    if (app) app.style.display = 'block';
  });
}


if (authPhone && sendCodeBtn) {
  sendCodeBtn.addEventListener('click', () => {
    const phone = authPhone.value.trim();

    if (!/^\+7\d{10}$/.test(phone)) {
      alert('Введите номер в формате +79001234567');
      return;
    }

document.getElementById('authScreen').style.display = 'none';
document.querySelector('.app').style.display = 'block';
  });
}
