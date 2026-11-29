import { t, setLang, getLang, detectLang, LANGS, errKey, fmtNum, fmtStars, fmtDate } from './i18n.js';
import { api, tg, tgUser, isPreview } from './api.js';
import { CONFIG } from './config.js';
import { TonConnectUI } from '@tonconnect/ui';

const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
const state = { popup: false, page: null, sub: null, tab: 'home', bal: null, tasks: null, done: new Set(), err: null };
const COIN = 'assets/honey-coin-48.png';
const coin = () => h('img', { src: COIN, alt: '', width: 20, height: 20 });
const pts = n => h('span', { class: 'pts' }, '+' + fmtNum(n), coin());
const rewardOf = k => k.reward_account === 'stars' ? h('span', { class: 'pts' }, '+' + fmtStars(k.reward), starImg()) : pts(k.reward);   // admin picks Honey or Stars per task
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };
const fail = e => toast(t(e?.status === 0 ? 'e_network' : e?.status === 401 ? 'e_auth' : errKey(e?.message)));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const text = (row, f) => (row[f + '_i18n'] && row[f + '_i18n'][getLang()]) || row[f] || '';

function lottie(el, file, seg) {
  if (!window.lottie) return;
  // initialSegment: the animation never renders frames outside seg (the jar intro frames carry baked-in English text)
  const a = window.lottie.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: !reduced, path: file, ...(seg ? { initialSegment: seg } : {}) });
  if (reduced) a.addEventListener('DOMLoaded', () => a.goToAndStop(0, true));
}

const ICON = { draw: 'M4 8h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z', leaders: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3', home: 'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z', friends: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0112 0v1M17 11a3 3 0 100-6M22 21v-1a5 5 0 00-4-5', profile: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21v-1a8 8 0 0116 0v1' };
const svg = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
// The Draw tab appears only when the server flag public_draws_enabled is true (lottery stays OFF until legally and technically activated). The feature is fully implemented behind that flag.
let SHOW_DRAW = false;
const KIND_ICON = { join_channel: 'M4 4h16v12H8l-4 4zM8 9h8M8 12h5', open_link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1', start_bot: 'M7 8h10a2 2 0 012 2v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6a2 2 0 012-2zM12 8V4M9 13h.01M15 13h.01', partner: 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z', custom: 'M5 12l4 4 10-10' };
const NOTIFY_READY = true;   // flipped to true only after the notification DB migration and Worker route are live
const starImg = () => h('img', { class: 'stari', src: 'assets/stars-icon-48.png', alt: '' });
const TASKICO = kind => { const d = h('div', { class: 'ico' }); d.append(svg(KIND_ICON[kind] || KIND_ICON.custom)); return d; };

let NAV = null, NAVKEY = '';
function movePill(first) {
  if (!NAV) return; const pill = NAV.querySelector('.navpill'), b = NAV.querySelector('button.on'); if (!pill || !b) return;
  if (first) pill.style.transition = 'none';
  pill.style.width = b.offsetWidth + 'px'; pill.style.height = b.offsetHeight + 'px'; pill.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  if (first) { void pill.offsetWidth; pill.style.transition = ''; }
}
function nav() {
  const tabs = [...(SHOW_DRAW ? ['draw'] : []), 'leaders', 'home', 'friends', 'profile'];
  const key = tabs.join() + getLang();
  if (!NAV || NAVKEY !== key) {   // one persistent nav so the selected background can slide between tabs
    NAVKEY = key;
    NAV = h('nav', {}, h('i', { class: 'navpill' }), tabs.map(k => h('button', { 'data-k': k, onclick: () => { state.tab = k; state.sub = null; state.page = null; render(); } }, svg(ICON[k]), t('nav_' + k))));
    NAV.dataset.fresh = '1';
  }
  NAV.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === state.tab));
  return NAV;
}
const stateBox = (msg, retry) => h('div', { class: 'state' }, h('div', {}, msg), retry && h('button', { class: 'btn alt mt', onclick: retry }, t('retry')));
const skeleton = () => h('div', {}, [1, 2, 3].map(() => h('div', { class: 'skeleton' })));
const bal = a => Number((state.bal || []).find(x => x.account === a)?.balance || 0);

// Every former modal is now a full page: it shows under the native Telegram Back button and Back returns one step.
function sheet(title, body) { state.page = { title, body }; render(); window.scrollTo(0, 0); }
function popup(title, body, compact) {   // the Add task popup: a bottom sheet over the Advertising page. Native Back dismisses it first.
  const root = $('#sheet-root'); const close = () => { root.replaceChildren(); state.popup = false; updateBack(); }; state.popup = true; state.popupClose = close;
  root.replaceChildren(h('div', { class: 'sheet-bg', onclick: e => e.target.classList.contains('sheet-bg') && close() }, h('div', { class: 'sheet ' + (compact ? 'compact' : 'tall'), role: 'dialog' }, h('div', { class: 'handle' }), h('button', { class: 'sx', 'aria-label': t('close'), onclick: close }, '✕'), h('h3', { style: 'text-align:center' }, title), body(close))));
  updateBack();
}
function backStep() { if (state.popup) { state.popupClose(); return; } if (state.page) { state.page = null; render(); return; } if (state.sub) { state.sub = null; render(); return; } if (state.tab !== 'home') { state.tab = 'home'; render(); } }
function updateBack() { const b = tg?.BackButton; if (!b) return; const need = !!(state.popup || state.page || state.sub || state.tab !== 'home'); try { need ? b.show() : b.hide(); } catch {} }

async function loadBal() { try { state.bal = await api.balances(); } catch {} render(); }   // balances only: the one thing that refreshes right after an action
async function load() {
  try { const [b, tk, dn] = await Promise.all([api.balances(), api.tasks(), api.done()]); state.bal = b; state.tasks = tk; state.done = new Set(dn); state.err = null; }
  catch (e) { state.err = e; }
  render();
}

function home() {
  if (state.err) return stateBox(t(state.err.status === 0 ? 'e_network' : 'e_generic'), load);
  if (!state.bal) return skeleton();
  const jar = h('div', { class: 'slot' }); setTimeout(() => lottie(jar, 'assets/honey-jar-nohelp.lottie.json'), 0);   // the vector group named "help" (baked-in English letters) is removed from this derivative; the original .tgs is kept untouched
  return h('div', {},
    h('div', { class: 'card center' }, h('div', { class: 'mute' }, t('balance')), h('div', { class: 'bal' }, fmtStars(bal('stars')), starImg()), h('div', { class: 'mute' }, t('available')),
      h('button', { class: 'chip', style: 'border:0;color:inherit;font:inherit;font-weight:700;cursor:pointer', onclick: () => { state.sub = 'honey'; render(); } }, coin(), fmtNum(bal('points')), ' ', t('honey'), ' ', getLang() === 'ar' ? '‹' : '›'),
      h('div', { class: 'row mt' }, h('button', { class: 'btn', onclick: withdrawSheet }, t('withdraw')), h('button', { class: 'btn alt', onclick: historySheet }, t('history')))),
    h('div', { class: 'banner mt' }, jar, h('div', {}, h('b', {}, t('jarTitle')), h('div', { class: 'mute' }, t('jarSub')))),
    h('div', { class: 'card mt row', style: 'align-items:center;opacity:.7' }, h('div', {}, h('b', {}, t('adsTitle')), h('div', { class: 'mute' }, t('adsSub')))),
    h('h2', {}, t('tasks')), tasksList());
}
function tasksList() {
  if (!state.tasks.length) return stateBox(t('noTasks'));
  return h('div', { class: 'list' }, state.tasks.map(k => {
    const done = state.done.has(k.id);
    return h('div', { class: 'item', style: 'cursor:pointer', onclick: () => taskPopup(k) }, k.image_url ? h('img', { class: 'ico', src: k.image_url, alt: '', loading: 'lazy' }) : TASKICO(k.kind),
      h('div', { class: 'grow' }, h('div', { class: 'ttl' }, text(k, 'title') || t('t_' + k.kind)), h('div', { class: 'mute' }, t('t_' + k.kind))),
      h('div', {}, rewardOf(k)),
      h('button', { class: 'btn alt', style: 'padding:8px 12px', disabled: done, onclick: ev => { ev.stopPropagation(); taskPopup(k); } }, done ? t('done') : t('go')));
  }));
}

function taskPopup(k) {   // Home task detail: a bottom sheet (not a page). Claim starts disabled; the server decides if the reward is paid.
  const done = state.done.has(k.id);
  const link = k.target_url || (k.target_chat ? 'https://t.me/' + String(k.target_chat).replace(/^@/, '') : null);
  popup('', close => {
    const claim = h('button', { class: 'btn alt', style: 'width:100%', disabled: true }, done ? t('done') : t('claimReward'));
    const open = h('button', { class: 'btn', style: 'width:100%', disabled: done || !link, onclick: () => {
      (tg?.openTelegramLink && /^https:\/\/t\.me\//.test(link)) ? tg.openTelegramLink(link) : window.open(link, '_blank', 'noopener');
      claim.disabled = false; claim.textContent = t('claimReward'); } }, t('openTarget_' + k.kind));
    claim.onclick = async () => { claim.disabled = true; claim.textContent = t('verifying'); try { await api.claim(k.id); state.done.add(k.id); close(); await loadBal(); } catch (e) { claim.disabled = false; claim.textContent = t('claimReward'); fail(e); } };
    return h('div', { class: 'tpop' },
      k.image_url ? h('img', { class: 'timg', src: k.image_url, alt: '' }) : h('div', { class: 'timg ph' }, svg(KIND_ICON[k.kind] || KIND_ICON.custom)),
      h('h3', {}, text(k, 'title') || t('t_' + k.kind)), h('div', { class: 'mute' }, t('t_' + k.kind)),
      h('div', { class: 'treward' }, rewardOf(k)),
      h('div', { class: 'mute', style: 'margin:10px 0 16px' }, t('taskHow')), open, h('div', { style: 'height:8px' }), claim);
  }, true);
}
async function doTask(k, btn) {
  const link = k.target_url || (k.target_chat ? 'https://t.me/' + String(k.target_chat).replace(/^@/, '') : null);
  if (link && !btn.dataset.opened) { (tg?.openTelegramLink && /^https:\/\/t\.me\//.test(link)) ? tg.openTelegramLink(link) : window.open(link, '_blank', 'noopener'); btn.dataset.opened = 1; btn.textContent = t('verify'); return; }
  btn.disabled = true; btn.textContent = t('verifying');
  try { await api.claim(k.id); state.done.add(k.id); await loadBal(); } catch (e) { btn.disabled = false; btn.textContent = t('verify'); fail(e); }
}

const LB = { metric: 'referral', period: 'week' };
const avatar = (r, cls = '') => {
  const ini = () => h('div', { class: 'av ph ' + cls }, (r.name || '?').slice(0, 1).toUpperCase());
  if (!r.photo_url) return ini();
  const img = h('img', { class: 'av ' + cls, src: r.photo_url, alt: '', referrerpolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(ini()));
  return img;
};
function prizesSheet() { sheet(t('lbPrizesTitle'), close => h('div', {}, h('div', { class: 'mute' }, t('lbPrizesNote')), h('div', { class: 'list mt' }, [1, 2, 3].map(n => h('div', { class: 'item' }, h('div', { class: 'grow' }, t('place', { n: fmtNum(n) })), h('b', {}, t('notSet'))))), h('button', { class: 'btn mt', style: 'width:100%', onclick: close }, t('gotIt')))); }
function leaders() {
  const box = h('div', {}, skeleton());
  const seg = (items, cur, set) => h('div', { class: 'seg' }, items.map(([k, label]) => h('button', { class: cur === k ? 'on' : '', onclick: () => { set(k); render(); } }, label)));
  api.leaders(LB.metric, LB.period).then(rows => {
    const top = rows.slice(0, 3), me = rows.find(r => r.me); const unit = t('lbUnit_' + (LB.metric === 'referral' ? 'ref' : 'tasks'));
    const pod = (r, n) => r ? h('div', { class: 'pod p' + n }, avatar(r), h('div', { class: 'pn' }, r.me ? t('you') : r.name), h('div', { class: 'mute' }, fmtNum(r.value) + ' ' + unit), h('div', { class: 'pr' }, t('podiumReward'))) : h('div', { class: 'pod p' + n + ' empty' });
    box.replaceChildren(
      h('div', { class: 'mute', style: 'margin:8px 0' }, t(LB.metric === 'referral' ? 'lbSubRef' : 'lbSubTasks')),
      h('div', { class: 'card prize', onclick: prizesSheet, style: 'cursor:pointer;display:flex;align-items:center;gap:10px' }, h('b', { class: 'grow' }, t('lbPrizes')), h('span', { class: 'mute' }, t('notSet'))),
      !rows.length ? stateBox(t('lbNone')) : h('div', {}, h('div', { class: 'podium' }, pod(top[1], 2), pod(top[0], 1), pod(top[2], 3)),
        rows.length > 3 && h('div', { class: 'list mt' }, rows.slice(3).map(r => h('div', { class: 'item' }, h('b', { style: 'width:34px' }, '#' + fmtNum(r.rank)), avatar(r, 'sm'), h('div', { class: 'grow' }, r.me ? t('you') : r.name), h('span', { class: 'pts' }, fmtNum(r.value), ' ' + unit))))),
      h('div', { class: 'card stats mt', style: 'padding:0' }, h('div', {}, h('b', {}, me ? t('place', { n: fmtNum(me.rank) }) : t('noRank')), h('span', { class: 'mute' }, t('lbPlace'))), h('div', {}, h('b', {}, me ? fmtNum(me.value) : '0'), h('span', { class: 'mute' }, unit))));
  }).catch(() => box.replaceChildren(stateBox(t('leadersEmpty'), render)));
  return h('div', {}, h('h2', {}, t('leaders')), seg([['referral', t('lbRef')], ['tasks', t('lbTasks')]], LB.metric, k => LB.metric = k), seg([['week', t('pWeek')], ['month', t('pMonth')], ['all', t('pAll')]], LB.period, k => LB.period = k), box);
}

function drawScreen() {
  const box = h('div', {}, skeleton());
  api.draw().then(d => {
    if (!d) { box.replaceChildren(stateBox(t('drawNone'))); return; }
    const price = d.ticket_price_points == null ? t('notSet') : fmtNum(d.ticket_price_points);
    const qty = h('input', { type: 'number', min: 1, step: 1, value: 1, inputmode: 'numeric', dir: 'ltr' });
    const row = (k, v) => h('div', { class: 'item' }, h('div', { class: 'grow' }, k), h('b', {}, v));
    box.replaceChildren(h('div', { class: 'card center' }, h('div', { style: 'font-size:20px;font-weight:800' }, t('drawTitle'))),
      h('div', { class: 'list mt' }, row(t('drawTicketPrice'), price), row(t('drawPrize'), d.prize_stars == null ? t('notSet') : h('span', { class: 'pts' }, fmtStars(d.prize_stars), starImg())), row(t('drawWinners'), d.winners_count == null ? t('notSet') : fmtNum(d.winners_count)), row(t('drawCloses'), d.closes_at ? fmtDate(d.closes_at) : t('notSet')), row(t('drawMyTickets'), fmtNum(d.my))),
      h('label', {}, t('drawQty')), qty,
      h('button', { class: 'btn mt', style: 'width:100%', disabled: d.ticket_price_points == null, onclick: async e => { e.currentTarget.disabled = true; try { await api.buyTickets(d.id, Number(qty.value)); toast(t('drawBought')); loadBal(); } catch (er) { fail(er); e.currentTarget.disabled = false; } } }, t('drawBuy')));
  }).catch(() => box.replaceChildren(stateBox(t('drawOff'))));
  return h('div', {}, h('h2', {}, t('draw')), box);
}

function friends() {
  const u = tgUser(); const link = `https://t.me/${CONFIG.BOT_USERNAME}?start=ref_${u?.id ?? ''}`;
  const hero = h('div', { class: 'hero' }); setTimeout(() => lottie(hero, 'assets/friends-hero.lottie.json', [64, 233]), 0);
  const inv = h('b', {}, '…'), earn = h('b', {}, '…');
  const flist = h('div', { class: 'list', style: 'text-align:start' }, h('div', { class: 'item mute' }, '…'));
  api.referralFriends().then(fs => { flist.replaceChildren(...(fs.length ? fs.map(f => h('div', { class: 'item' }, avatar({ name: f.name }), h('div', { class: 'grow' }, h('div', { class: 'ttl' }, f.name), h('div', { class: 'mute' }, f.rewarded ? t('refReceived') : t('refProgress', { n: f.done }))), f.rewarded && h('div', { style: 'text-align:end' }, h('b', { class: 'gold' }, '+1', starImg()), f.bonus && h('div', { class: 'gold', style: 'font-size:12px' }, '+5', starImg(), ' ' + t('refBonusTag'))))) : [h('div', { class: 'item mute' }, t('noFriends'))])); fs.slice(0, 30).forEach((f, i) => api.friendPhoto(i).then(u => { const old = u && flist.children[i] && flist.children[i].querySelector('.av'); if (old) old.replaceWith(avatar({ name: f.name, photo_url: u })); })); }).catch(() => { flist.replaceChildren(h('div', { class: 'item mute' }, t('unavailable'))); });
  api.referrals().then(r => { inv.textContent = fmtNum(r.invited); earn.replaceChildren(fmtStars(r.earned), starImg()); }).catch(() => { inv.textContent = earn.textContent = t('unavailable'); });
  return h('div', { class: 'center' }, hero, h('h2', { style: 'text-align:center;font-size:24px' }, t('inviteTitle')), h('div', { class: 'mute' }, t('inviteSub')),
    h('div', { class: 'linkbox mt' }, h('button', { class: 'btn alt', style: 'padding:10px', onclick: async () => { try { await navigator.clipboard.writeText(link); toast(t('copied')); } catch { fail(); } } }, t('copy')), h('span', {}, link.replace('https://', ''))),
    h('button', { class: 'btn mt', style: 'width:100%', onclick: () => { const u2 = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(t('shareText'))}`; tg?.openTelegramLink ? tg.openTelegramLink(u2) : window.open(u2, '_blank', 'noopener'); } }, t('invite')),
    h('div', { class: 'card stats mt', style: 'padding:0' }, h('div', {}, inv, h('span', { class: 'mute' }, t('invited'))), h('div', {}, earn, h('span', { class: 'mute' }, t('earnings')))),
    h('h2', { style: 'text-align:start' }, t('whatYouGet')),
    h('div', { class: 'list', style: 'text-align:start' },
      h('div', { class: 'item' }, h('div', { class: 'grow' }, h('b', {}, t('perFriend')), h('div', { class: 'mute' }, t('refAt10'))), h('b', { class: 'gold' }, '+1 ⭐')),
      h('div', { class: 'item' }, h('div', { class: 'grow' }, h('b', {}, t('refBonus')), h('div', { class: 'mute' }, t('refAt50'))), h('b', { class: 'gold' }, '+5 ⭐'))),
    h('h2', { style: 'text-align:start' }, t('friends')), flist);
}
function profile() {
  const u = tgUser(); const row = (label, fn) => h('div', { class: 'item', style: 'cursor:pointer', onclick: fn }, h('div', { class: 'grow' }, label), h('span', { class: 'mute chev' }, getLang() === 'ar' ? '‹' : '›'));
  const balEl = h('b', {}, '…'), since = h('b', {}, '…');
  api.profileStats().then(s => { since.textContent = s.joined_at ? new Intl.DateTimeFormat(getLang() === 'ar' ? 'ar-u-nu-latn' : getLang(), { dateStyle: 'medium' }).format(new Date(s.joined_at)) : t('unavailable'); balEl.replaceChildren(fmtStars(bal('stars')), starImg()); }).catch(() => { since.textContent = balEl.textContent = t('unavailable'); });
  const sw = h('button', { class: 'switch', role: 'switch', 'aria-checked': 'false', 'aria-label': t('notifNewTasks') });
  const setSw = on => { sw.classList.toggle('on', on); sw.setAttribute('aria-checked', String(on)); };
  if (!NOTIFY_READY) sw.disabled = true; else api.notify().then(setSw).catch(() => {});
  sw.onclick = async () => { const next = !sw.classList.contains('on'); setSw(next); sw.disabled = true; try { setSw(await api.notify(next)); } catch (e) { setSw(!next); fail(e); } sw.disabled = false; };
  const dir = document.documentElement.dir;
  return h('div', {}, h('div', { class: 'pbox' }, avatar({ photo_url: u?.photo_url, name: u?.first_name }, 'lg'), h('div', { class: 'pname', dir }, h('div', { class: 'pn' }, u?.first_name || ''), u?.username && h('div', { class: 'mute', dir: 'ltr', style: 'text-align:' + (dir === 'rtl' ? 'right' : 'left') }, '@' + u.username))),
    h('div', { class: 'card stats mt', style: 'padding:0' }, h('div', {}, balEl, h('span', { class: 'mute' }, t('starsBalance'))), h('div', {}, since, h('span', { class: 'mute' }, t('memberSince')))),
    h('div', { class: 'list mt' }, row(t('promo'), promoSheet), row(t('historyRow'), historySheet), row(t('advertising'), () => { state.sub = 'ads'; render(); }), row(t('language') + ' · ' + LANGS[getLang()], langSheet)),
    h('h2', {}, t('notifications')), h('div', { class: 'list' }, h('div', { class: 'item' }, h('div', { class: 'grow' }, h('div', { class: 'ttl' }, t('notifNewTasks')), h('div', { class: 'mute' }, t(NOTIFY_READY ? 'notifNewTasksSub' : 'notifSoon'))), sw)));
}

function langSheet() { popup(t('language'), close => h('div', { class: 'list' }, Object.entries(LANGS).map(([k, n]) => h('div', { class: 'item', style: 'cursor:pointer', onclick: () => { setLang(k); close(); render(); } }, h('div', { class: 'grow' }, n), getLang() === k && '✓'))), true); }
function notifSheet() { sheet(t('notifications'), () => h('div', {}, h('div', { class: 'mute' }, t('notifHint')))); }
function promoSheet() {
  popup(t('promoTitle'), close => { const i = h('input', { placeholder: t('promoPlaceholder'), maxlength: 40, autocapitalize: 'characters', dir: 'ltr' }); const b = h('button', { class: 'btn mt', style: 'width:100%', onclick: async () => { b.disabled = true; try { const r = await api.promo(i.value); toast(t('promoOk', { n: fmtNum(r.reward) })); close(); loadBal(); } catch (e) { fail(e); b.disabled = false; } } }, t('redeem')); return h('div', {}, i, b); }, true);
}
function historySheet() {
  const box = h('div', {}, skeleton());
  popup(t('history'), () => box);
  Promise.all([api.ledger(), api.withdrawals()]).then(([l, w]) => {
    const rows = [...l.map(x => ({ at: x.created_at, label: t('k_' + x.kind), amt: Number(x.amount), acc: x.account })), ...w.map(x => ({ at: x.created_at, label: t('wTitle') + ' · ' + t('s_' + x.status), amt: -Number(x.stars_held), acc: 'stars', st: x.status }))].sort((a, b) => new Date(b.at) - new Date(a.at));
    box.replaceChildren(!rows.length ? stateBox(t('hEmpty')) : h('div', { class: 'list' }, rows.map(r => h('div', { class: 'item' }, h('div', { class: 'grow' }, h('div', { class: 'ttl' }, r.label), h('div', { class: 'mute' }, fmtDate(r.at))), h('b', { style: 'direction:ltr', class: r.acc === 'points' ? 'pts' : '' }, (r.amt > 0 ? '+' : '') + (r.acc === 'points' ? fmtNum(r.amt) : fmtStars(r.amt)), r.acc === 'points' ? coin() : starImg())))));
  }).catch(e => box.replaceChildren(stateBox(t('e_generic'), historySheet)));
}
let tonUI = null;   // TON Connect: connection only. No sendTransaction anywhere, the wallet address is not stored or sent to our server.
function getTon() {
  if (tonUI) return tonUI;
  try {
    tonUI = new TonConnectUI({ manifestUrl: new URL('tonconnect-manifest.json', location.href).href, uiPreferences: { theme: 'DARK' }, actionsConfiguration: { twaReturnUrl: 'https://t.me/hotbeehoneybot', returnStrategy: 'back' } });   // twaReturnUrl belongs in actionsConfiguration (the SDK ignores it under uiPreferences)
    // One listener for the whole app session: when the wallet answers, close the modal (it can stay on its loading screen after the app is resumed) and repaint every open view.
    tonUI.onStatusChange(w => { if (w) { try { tonUI.closeModal(); } catch {} } tonPaints.forEach(f => { try { f(); } catch {} }); });
    // Coming back from the wallet app: ask the SDK to re-read the saved session and reopen its bridge connection.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && tonUI) { try { tonUI.connector.restoreConnection(); } catch {} } });
  } catch { tonUI = null; }
  return tonUI;
}
const tonPaints = new Set();
const shortAddr = a => (a || '').length > 14 ? a.slice(0, 6) + '…' + a.slice(-6) : (a || '');
const STARS_TOPUP_READY = false;   // flipped only after the Worker flag STARS_TOPUP=on is set and a live invoice has been verified
let topTab = 'ton';
function topUpSheet() {
  popup(t('tuTitle'), () => {
    const wrap = h('div', {});
    const row = (l, v) => h('div', { class: 'item' }, h('div', { class: 'grow' }, l), h('b', { style: 'direction:ltr' }, v));
    const draw = () => {
      const tabs = h('div', { class: 'tabs' }, [['ton', 'tuTabTon'], ['stars', 'tuTabStars']].map(([k, lbl]) => h('button', { class: topTab === k ? 'on' : '', onclick: () => { topTab = k; draw(); } }, t(lbl))));
      const summary = topTab === 'ton'
        ? h('div', { class: 'list mt' }, row(t('tuRate'), t('notSetYet')), row(t('tuMin'), t('notSetYet')))
        : h('div', { class: 'list mt' }, row(t('tuRate'), h('span', {}, fmtNum(1), starImg(), ' = ', fmtNum(1), starImg())), row(t('tuMin'), h('span', {}, fmtNum(1), starImg())));
      let details;
      if (topTab === 'ton') {
        const walletBox = h('div', { class: 'mt' });
        const paint = () => {
          const ui = getTon(); const acc = ui && ui.account;
          walletBox.replaceChildren(acc
            ? h('div', { class: 'item' }, h('div', { class: 'grow' }, h('div', { class: 'ttl' }, t('tuConnected')), h('div', { class: 'mute', dir: 'ltr' }, shortAddr(acc.address))), h('button', { class: 'btn alt', style: 'padding:8px 12px', onclick: async () => { try { await ui.disconnect(); } catch {} paint(); } }, t('tuDisconnect')))
            : h('button', { class: 'btn', style: 'width:100%', onclick: async () => { const u = getTon(); if (!u) return toast(t('tuWalletErr')); try { await u.openModal(); } catch { toast(t('tuWalletErr')); } } }, t('tuConnect')));
        };
        getTon(); tonPaints.add(paint); paint();
        details = h('div', {}, h('div', { class: 'mute mt' }, t('tuTonNote')), walletBox,
          h('label', {}, t('tuAmountTon')), h('input', { type: 'number', inputmode: 'decimal', dir: 'ltr', disabled: true, placeholder: '0' }),
          h('button', { class: 'btn alt mt', style: 'width:100%', disabled: true }, t('tuTopBtn')), h('div', { class: 'mute mt' }, t('tuOff')));
      } else {
        const amt = h('input', { type: 'number', inputmode: 'numeric', min: 1, step: 1, dir: 'ltr', placeholder: '1' });
        const pay = h('button', { class: 'btn mt', style: 'width:100%', disabled: !STARS_TOPUP_READY, onclick: async () => {
          const n = Number(amt.value); if (!Number.isInteger(n) || n < 1) return toast(t('tuMinErr'));
          pay.disabled = true;
          try { const r = await api.topupInvoice(n); if (!tg?.openInvoice) throw new Error('x'); tg.openInvoice(r.link, st => { if (st === 'paid') { toast(t('tuPaid')); loadBal(); } pay.disabled = false; }); } catch (e) { fail(e); pay.disabled = false; }
        } }, t('tuStars'));
        details = h('div', {}, h('label', {}, t('tuAmountStars')), amt, pay, !STARS_TOPUP_READY && h('div', { class: 'mute mt' }, t('tuStarsOff')));
      }
      wrap.replaceChildren(h('div', { class: 'card center' }, h('div', { class: 'mute' }, t('adBalance')), h('div', { class: 'bal' }, fmtStars(0), starImg())), tabs, summary, details);
    };
    draw(); return wrap;
  });
}
function newTaskSheet() {
  popup(t('newTask').replace('+ ', ''), close => {
    const wrap = h('div', {}); let tab = 'channel'; let tl = getLang(); let showTr = false;
    const TABS = [['channel', 'tabChannel', 'join_channel'], ['link', 'tabLink', 'open_link'], ['bot', 'tabBot', 'start_bot']];
    const langs = Object.keys(LANGS);
    const titleIn = {}, descIn = {}; for (const l of langs) { titleIn[l] = h('input', { maxlength: 80, dir: l === 'ar' ? 'rtl' : 'ltr' }); descIn[l] = h('textarea', { maxlength: 300, rows: 2, dir: l === 'ar' ? 'rtl' : 'ltr' }); }
    const target = h('input', { dir: 'ltr' }), image = h('input', { dir: 'ltr', placeholder: 'https://' });
    const L = (k, el) => [h('label', {}, k), el];
    const draw = () => {
      target.placeholder = tab === 'channel' ? '@channel' : tab === 'bot' ? 'https://t.me/your_bot' : 'https://';
      const tabs = h('div', { class: 'tabs' }, TABS.map(([k, lbl]) => h('button', { class: tab === k ? 'on' : '', onclick: () => { tab = k; draw(); } }, t(lbl))));
      const langSel = h('div', { class: 'seg' }, langs.map(l => h('button', { class: tl === l ? 'on' : '', onclick: () => { tl = l; draw(); } }, LANGS[l])));
      const others = langs.filter(l => l !== tl);
      const b = h('button', { class: 'btn mt', style: 'width:100%', onclick: async () => {
        const T = {}, D2 = {}; for (const l of langs) { const v = titleIn[l].value.trim(); if (v) T[l] = v; const d = descIn[l].value.trim(); if (d) D2[l] = d; }
        if (!T[tl]) { toast(t('adNeedTitle')); titleIn[tl].focus(); return; }
        const tv = target.value.trim(); if (!tv) { toast(t('e_rejected')); target.focus(); return; }
        b.disabled = true;
        try { await api.submitTask({ title_lang: tl, title: T, description: Object.keys(D2).length ? D2 : null, kind: TABS.find(x => x[0] === tab)[2], target_url: tab === 'channel' ? null : tv, target_chat: tab === 'channel' ? tv : null, image_url: image.value.trim() || null }); toast(t('adSent')); close(); } catch (e) { fail(e); b.disabled = false; } } }, t('adCreate'));
      wrap.replaceChildren(...[tabs,
        ...L(t(tab === 'channel' ? 'fChannel' : tab === 'bot' ? 'fBotLink' : 'fLink'), target), tab === 'channel' && h('div', { class: 'mute', style: 'margin-top:6px' }, t('fChannelHint')),
        tab !== 'channel' && h('div', { class: 'warn' }, t('adDraftNote')),
        ...L(t('fNameLang'), langSel), ...L(t('fName') + ' (' + LANGS[tl] + ')', titleIn[tl]), ...L(t('fDesc'), descIn[tl]),
        h('button', { class: 'btn alt mt', style: 'width:100%', onclick: () => { showTr = !showTr; draw(); } }, t('fTrans') + (showTr ? ' ▲' : ' ▼')),
        showTr && h('div', {}, h('div', { class: 'mute', style: 'margin-top:8px' }, t('fTransNote')), ...others.flatMap(l => [...L(t('fName') + ' (' + LANGS[l] + ')', titleIn[l]), ...L(t('fDesc') + ' (' + LANGS[l] + ')', descIn[l])])),
        ...L(t('adImage'), image),
        h('div', { class: 'card mt' }, ...[['fPrice', t('notSetYet')], ['fCount', t('notSetYet')], ['total', t('notSetYet')], ['adBalance', h('span', { class: 'pts' }, fmtStars(0), starImg())]].map(([k, v]) => h('div', { class: 'kv' }, h('span', { class: 'mute' }, t(k)), h('b', {}, v)))),
        h('div', { class: 'mute', style: 'margin-top:8px' }, t('adReviewNote')), b].filter(Boolean));
    };
    draw(); return wrap;
  });
}
function adsPage() {
  return h('div', {}, pageHead(t('advertising')),
    h('div', { class: 'card center' }, h('div', { class: 'mute' }, t('adBalance')), h('div', { class: 'bal' }, fmtStars(0), starImg()),
      h('div', { class: 'row mt' }, h('button', { class: 'btn alt', onclick: topUpSheet }, t('topUp')), h('button', { class: 'btn', onclick: newTaskSheet }, t('newTask')))),
    h('div', { class: 'mute mt', style: 'padding:0 6px' }, t('adExplain')));
}
function pageHead(title) { return h('div', { class: 'phead' }, h('button', { class: 'back' + (tg?.BackButton ? ' native' : ''), 'aria-label': t('close'), onclick: backStep }, getLang() === 'ar' ? '›' : '‹'), h('h2', { style: 'margin:0' }, title)); }
function honeyPage() {
  const box = h('div', {}, skeleton());
  api.ledger().then(l => {
    const rows = l.filter(x => x.account === 'points');
    box.replaceChildren(!rows.length ? stateBox(t('hEmpty')) : h('div', { class: 'list' }, rows.map(x => h('div', { class: 'item' }, h('div', { class: 'grow' }, h('div', { class: 'ttl' }, t('k_' + x.kind)), h('div', { class: 'mute' }, fmtDate(x.created_at))), h('b', { class: 'pts', style: 'direction:ltr' }, (Number(x.amount) > 0 ? '+' : '') + fmtNum(Number(x.amount)), coin())))));
  }).catch(() => box.replaceChildren(stateBox(t('e_generic'), render)));
  const earn = (ico, k, sub, on) => h('div', { class: 'item', style: on ? 'cursor:pointer' : 'opacity:.6', onclick: on }, TASKICO(ico), h('div', { class: 'grow' }, h('b', {}, t(k)), h('div', { class: 'mute' }, t(sub))));
  return h('div', {}, pageHead(t('honeyTitle')),
    h('div', { class: 'card center' }, h('div', { class: 'mute' }, t('honeyBal')), h('div', { class: 'bal' }, coin2(), fmtNum(bal('points')))),
    h('h2', {}, t('honeyEarn')), h('div', { class: 'list' }, earn('custom', 'eTask', 'eTaskSub', () => { state.sub = null; state.tab = 'home'; render(); }), earn('partner', 'ePartner', 'ePartnerSub', () => { state.sub = null; state.tab = 'home'; render(); }), earn('open_link', 'eAd', 'eAdSub')),
    h('h2', {}, t('honeyUse')), h('div', { class: 'list' }, h('div', { class: 'item' }, TASKICO('custom'), h('div', { class: 'grow' }, h('b', {}, t('uTickets')), h('div', { class: 'mute' }, t('uTicketsSub'))))),
    h('div', { class: 'mute mt', style: 'padding:0 6px' }, t('honeyNote')),
    h('h2', {}, t('honeyHist')), box);
}
const coin2 = () => h('img', { src: COIN, alt: '', width: 36, height: 36, style: 'width:36px;height:36px' });

// Full screen, safe areas and the gap under Telegram's own close and menu buttons.
function insets() {
  if (!tg) return;
  const s = tg.safeAreaInset || {}, c = tg.contentSafeAreaInset || {};
  const fs = !!tg.isFullscreen; let top = (s.top || 0) + (c.top || 0);
  if (fs && top < 56) top = 56;                       // fallback when a client reports no content inset: roughly the height of the native control row
  const r = document.documentElement.style;
  r.setProperty('--hb-top', top + 'px'); r.setProperty('--hb-gap', (fs ? 18 : 12) + 'px');
  r.setProperty('--hb-bottom', (s.bottom || 0) + (c.bottom || 0) + 'px'); r.setProperty('--hb-left', (s.left || 0) + (c.left || 0) + 'px'); r.setProperty('--hb-right', (s.right || 0) + (c.right || 0) + 'px');
}
function setupTelegram() {
  if (!tg) return;
  tg.ready?.(); tg.expand?.();
  try { tg.setHeaderColor?.('#000000'); tg.setBackgroundColor?.('#000000'); tg.setBottomBarColor?.('#000000'); } catch {}
  const modern = typeof tg.isVersionAtLeast === 'function' && tg.isVersionAtLeast('8.0') && typeof tg.requestFullscreen === 'function';
  if (modern && /^(android|ios)/.test(tg.platform || '') && !tg.isFullscreen) { try { tg.requestFullscreen(); } catch {} }   // mobile only; desktop keeps the normal window. If it fails, expand() above is the fallback.
  for (const ev of ['safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged', 'fullscreenFailed', 'viewportChanged']) tg.onEvent?.(ev, insets);
  insets();
}
const row2 = (l, v) => h('div', { class: 'item' }, h('div', { class: 'grow' }, l), h('b', { style: 'direction:ltr' }, v));
function withdrawSheet() {
  sheet(t('wTitle'), close => {
    const wrap = h('div', {}); let m = 'stars';
    const draw = () => {
      const tabs = h('div', { class: 'tabs' }, [['gram_ton', 'wGram'], ['binance', 'wBinance'], ['stars', 'wStars']].map(([k, l]) => h('button', { class: m === k ? 'on' : '', onclick: () => { m = k; draw(); } }, t(l))));
      const body = h('div', {});
      if (m === 'stars') {
        const amt = h('input', { type: 'number', inputmode: 'numeric', step: 1, min: 1, dir: 'ltr' });
        const me = tgUser(); let tries = null;   // one idempotency key per attempt: a retry after a lost connection reuses it, so the server can never create a second request
        const go = async e => {
          const btn = e.currentTarget; btn.disabled = true; const n = Number(amt.value);
          if (!tries || tries.n !== n) tries = { n, key: api.newKey() };
          try { await api.withdrawStars(n, tries.key); toast(t('wSent')); close(); loadBal(); }
          catch (er) { fail(er); if (er?.status !== 0) tries = null; btn.disabled = false; }   // network uncertainty keeps the key; a definite server answer starts fresh
        };
        body.append(h('div', { class: 'mute mt' }, t('wStarsNote', { min: 50 })), h('label', {}, t('wAmount')), amt,
          h('div', { class: 'mute mt' }, t('wTo'), ' ', h('b', { dir: 'ltr' }, (me?.username ? '@' + me.username + ' · ' : '') + 'ID ' + (me?.id ?? '-'))),
          h('button', { class: 'btn mt', style: 'width:100%', onclick: go }, t('wSubmit')));
      } else {
        body.append(h('div', { class: 'state' }, t('loading')));
        api.rates().then(rs => {
          const r = (rs || []).find(x => x.payout_method === m);
          if (!r) { body.replaceChildren(h('div', { class: 'state' }, t('wUnavailable')), h('div', { class: 'mute' }, t('wMinUnset'))); return; }
          const rate = Number(r.stars_per_unit), minU = Number(r.min_units), asset = r.asset || '';
          const cost = n => Math.ceil(n * rate * 1e6) / 1e6;   // same rounding as the server quote
          const units = h('input', { type: 'number', inputmode: 'decimal', step: 'any', min: 0, dir: 'ltr' });
          const dest = h('input', { dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, placeholder: m === 'binance' ? '' : 'UQ…' });
          const costEl = h('span', {}, '–'); const upd = () => { const n = Number(units.value); costEl.replaceChildren(...(n > 0 ? [fmtStars(cost(n)), starImg()] : ['–'])); }; units.addEventListener('input', upd);
          let tries = null;   // one idempotency key + quote per attempt: a retry after a lost connection reuses both, so the server can never hold Stars twice
          const go = async e => {
            const btn = e.currentTarget; const n = Number(units.value); const d = dest.value.trim();
            if (!(n >= minU) || Math.round(n * 1000) / 1000 !== n) return toast(t('wMinMsg', { min: fmtNum(minU), asset }));
            if (m === 'binance' ? !/^[0-9]{5,15}$/.test(d) : d.length < 48) return toast(t('wDestBad'));
            btn.disabled = true;
            if (!tries || tries.n !== n || tries.d !== d) tries = { n, d, key: api.newKey(), quote: null };
            try {
              if (!tries.quote) tries.quote = await api.quote(m, n);
              await api.withdrawQuoted(m, tries.quote, d, tries.key);
              toast(t('wSent')); close(); loadBal();
            } catch (er) { fail(er); if (er?.status !== 0) tries = null; btn.disabled = false; }
          };
          body.replaceChildren(
            h('div', { class: 'list mt' }, row2(t('wRate'), h('span', {}, fmtNum(rate), starImg(), ' = 1 ' + asset)), row2(t('wMin'), h('span', {}, fmtNum(minU) + ' ' + asset + ' = ', fmtStars(cost(minU)), starImg()))),
            h('label', {}, t('wUnitsIn', { asset })), units,
            h('label', {}, m === 'binance' ? t('wPayId') : t('wAddr')), dest,
            h('div', { class: 'mute mt' }, t('wCost'), ' ', h('b', {}, costEl)),
            h('button', { class: 'btn mt', style: 'width:100%', onclick: go }, t('wSubmit')));
        }).catch(() => body.replaceChildren(h('div', { class: 'state' }, t('unavailable'))));
      }
      wrap.replaceChildren(tabs, body, h('div', { class: 'mute mt' }, t('wReview')));
    };
    draw(); return wrap;
  });
}

function afterNav() { const f = NAV.dataset.fresh; delete NAV.dataset.fresh; movePill(!!f); if (!f) requestAnimationFrame(() => movePill(false)); }
window.addEventListener('resize', () => movePill(true));
// Segmented controls (.tabs, .seg): the selected background is one pill that slides to the chosen button. Controls are rebuilt on every change, so the last position is remembered per control (same buttons) and the pill animates from it.
const SEGPOS = {};
function enhanceSeg(el) {
  if (el.dataset.sp) return; el.dataset.sp = '1';
  const btns = [...el.querySelectorAll(':scope > button')]; if (!btns.length) return;
  const key = el.className + '|' + btns.map(b => b.textContent).join('/');
  const pill = h('i', { class: 'segpill' }); el.prepend(pill);
  const place = () => { const b = el.querySelector(':scope > button.on'); if (!b) { pill.style.opacity = 0; return null; } pill.style.opacity = 1; return { l: b.offsetLeft, w: b.offsetWidth, h: b.offsetHeight, t: b.offsetTop }; };
  requestAnimationFrame(() => {
    const now = place(); if (!now) return; const prev = SEGPOS[key];
    pill.style.top = now.t + 'px'; pill.style.height = now.h + 'px';
    const set = p => { pill.style.width = p.w + 'px'; pill.style.transform = 'translateX(' + p.l + 'px)'; };
    pill.style.transition = 'none'; set(prev || now); void pill.offsetWidth; pill.style.transition = ''; requestAnimationFrame(() => set(now));
    SEGPOS[key] = now;
    if (window.ResizeObserver) new ResizeObserver(() => { const n = place(); if (n) { pill.style.transition = 'none'; pill.style.top = n.t + 'px'; pill.style.height = n.h + 'px'; set(n); void pill.offsetWidth; pill.style.transition = ''; SEGPOS[key] = n; } }).observe(el);   // keeps the pill inside the control after layout changes
  });
}
new MutationObserver(() => document.querySelectorAll('.tabs:not([data-sp]),.seg:not([data-sp])').forEach(enhanceSeg)).observe(document.body, { childList: true, subtree: true });

function render() {
  const app = $('#app'); app.replaceChildren(); app.setAttribute('data-ready', '1'); app.removeAttribute('style');
  if (isPreview()) app.append(h('div', { class: 'banner-preview' }, t('preview')));
  if (!tgUser()) { app.append(stateBox(t('openInTelegram'))); return; }
  if (state.page) { const close = () => { state.page = null; render(); }; app.append(pageHead(state.page.title), state.page.body(close)); app.append(nav()); afterNav(); updateBack(); return; }
  if (state.sub) { app.append(state.sub === 'honey' ? honeyPage() : adsPage()); app.append(nav()); afterNav(); updateBack(); return; }
  const v = state.tab === 'home' ? home() : state.tab === 'friends' ? friends() : state.tab === 'profile' ? profile() : null;
  if (v) app.append(v); else if (state.tab === 'draw') app.append(drawScreen()); else app.append(leaders());
  app.append(nav()); afterNav(); updateBack();
}
const u0 = tgUser(); setLang(detectLang(u0?.language_code)); setupTelegram(); try { tg?.BackButton?.onClick?.(backStep); } catch {}
{ const q = new URLSearchParams(location.search); if (['friends', 'leaders', 'profile'].includes(q.get('tab'))) state.tab = q.get('tab'); }
if (isPreview()) { const q = new URLSearchParams(location.search); if (q.get('tab')) state.tab = q.get('tab'); if (q.get('sub')) state.sub = q.get('sub'); }   // preview-only hooks used for screenshots
if (!isPreview()) setTimeout(getTon, 0);   // start TON Connect early so a saved wallet session is restored before the user opens Top up
render(); if (isPreview()) { const sh = new URLSearchParams(location.search).get('sheet'); const S = { withdraw: withdrawSheet, history: historySheet, promo: promoSheet, ad: newTaskSheet, lang: langSheet, notif: notifSheet, topup: topUpSheet }[sh]; if (S) setTimeout(S, 300); }
if (u0) { load(); api.drawEnabled().then(v => { if (v !== SHOW_DRAW) { SHOW_DRAW = v; render(); } }); }
