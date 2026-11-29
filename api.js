import { CONFIG } from './config.js';
const tg = window.Telegram?.WebApp;
export const isPreview = () => CONFIG.PREVIEW_ALLOWED && new URLSearchParams(location.search).has('preview');
export const tgUser = () => tg?.initDataUnsafe?.user || (isPreview() ? { id: 100001, first_name: 'Sample', username: 'sample_user', language_code: new URLSearchParams(location.search).get('lang') || 'en' } : null);
let jwt = null, jwtExp = 0;
class ApiError extends Error { constructor(m, status) { super(m); this.status = status; } }
async function worker(path, body) {
  let r; try { r = await fetch(CONFIG.WORKER_URL + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-init-data': tg?.initData || '' }, body: JSON.stringify(body || {}) }); } catch { throw new ApiError('network', 0); }
  const j = await r.json().catch(() => ({})); if (!r.ok || j.ok === false) throw new ApiError(j.error || 'rejected', r.status); return j;
}
let jwtP = null;   // share one in-flight sign-in so parallel reads at startup make a single /api/auth call
async function token() { if (jwt && Date.now() < jwtExp - 30000) return jwt; return jwtP ||= (async () => { const j = await worker('/api/auth'); jwt = j.jwt; jwtExp = Date.now() + 14 * 60000; return jwt; })().finally(() => { jwtP = null; }); }
async function read(path) {
  let r; try { r = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: CONFIG.SUPABASE_ANON_KEY, authorization: 'Bearer ' + await token() } }); } catch (e) { if (e instanceof ApiError) throw e; throw new ApiError('network', 0); }
  if (!r.ok) throw new ApiError('rejected', r.status); return r.json();
}
const uid = () => { const b = new Uint8Array(16); (crypto.getRandomValues ? crypto.getRandomValues(b) : b.forEach((_, i) => b[i] = Math.random() * 256)); return Array.from(b, x => (x < 16 ? '0' : '') + x.toString(16)).join(''); };
// ---- synthetic preview data (only with ?preview=1; clearly labelled in the UI, never real) ----
const P = {
  balances: [{ account: 'stars', balance: 12 }, { account: 'points', balance: 240 }],
  tasks: [{ id: 't1', kind: 'join_channel', title: 'Sample channel task', title_i18n: { en: 'Sample channel task', ar: 'مهمة قناة تجريبية بعنوان طويل جداً لاختبار التفاف النص في سطرين', tr: 'Örnek kanal görevi' }, reward: 30, image_url: null }, { id: 't2', kind: 'start_bot', title: 'Sample bot task', title_i18n: { en: 'Sample bot task', ar: 'مهمة بوت تجريبية', tr: 'Örnek bot görevi' }, reward: 20, image_url: null }, { id: 't3', kind: 'open_link', title: 'Sample link task', title_i18n: { en: 'Sample link task', ar: 'مهمة رابط تجريبية', tr: 'Örnek bağlantı görevi' }, reward: 10, image_url: null }],
  ledger: [{ id: 3, account: 'points', amount: 30, kind: 'task', created_at: '2026-11-29T10:00:00Z' }, { id: 2, account: 'stars', amount: 2, kind: 'referral_reward', created_at: '2026-11-28T10:00:00Z' }, { id: 1, account: 'points', amount: -50, kind: 'ticket_purchase', created_at: '2026-11-27T10:00:00Z' }],
  leaders: [{ rank: 1, name: 'A', value: 19 }, { rank: 2, name: 'B', value: 7 }, { rank: 3, name: 'C', value: 6 }, { rank: 4, name: 'D', value: 4 }, { rank: 5, name: 'E', value: 3, me: true }],
  draw: { id: 'd1', title: 'Preview', ticket_price_points: null, prize_stars: null, winners_count: null, closes_at: null, my: 0 },
  referrals: { invited: 3, earned: 6 }
};
// Session cache: data is fetched once per app open and reused while navigating. A page reload or reopening the app starts empty. Balances are never cached. Every action (claim, promo, withdraw, top-up) is still verified by the server.
const _c = new Map();
const memo = (k, fn) => { if (_c.has(k)) return _c.get(k); const p = Promise.resolve().then(fn).catch(e => { _c.delete(k); throw e; }); _c.set(k, p); return p; };
export const api = {
  async balances() { return isPreview() ? P.balances : read('my_balances?select=account,balance'); },
  async tasks() { return memo('tasks', async () => { return isPreview() ? P.tasks : read('tasks?select=id,kind,title,title_i18n,description,description_i18n,reward,reward_account,image_url,target_url,target_chat&active=eq.true&order=created_at.desc');  }); },
  async done() { return memo('done', async () => { return isPreview() ? [] : (await read('task_completions?select=task_id')).map(x => x.task_id);  }); },
  async ledger() { return memo('ledger', async () => { return isPreview() ? P.ledger : read('ledger?select=id,account,amount,kind,created_at&order=id.desc&limit=100');  }); },
  async withdrawals() { return memo('withdrawals', async () => { return isPreview() ? [] : read('withdrawals?select=id,payout_method,settlement_amount,stars_held,status,created_at&order=created_at.desc&limit=50');  }); },
  async rates() { return memo('rates', async () => { return isPreview() ? [] : read('withdrawal_rates?select=payout_method,asset,stars_per_unit,min_units,version&order=version.desc&limit=20');  }); },
  async mySubs() { return memo('mySubs', async () => { return isPreview() ? [] : read('task_submissions?select=id,title,status,created_at&order=created_at.desc&limit=20');  }); },
  async leaders(metric, period) { return memo('leaders:' + metric + ':' + period, async () => isPreview() ? P.leaders : (await worker('/api/leaders', { metric, period })).rows); },
  async profileStats() { return memo('profileStats', async () => { return isPreview() ? { tasks_done: 4, invited: 2, points_earned: 20, joined_at: '2026-10-25T00:00:00Z' } : worker('/api/profile');  }); },
  async friendPhoto(i) { if (isPreview()) return null; try { const r = await fetch(CONFIG.WORKER_URL + '/api/friend-photo', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-init-data': tg?.initData || '' }, body: JSON.stringify({ i }) }); if (!r.ok) return null; return URL.createObjectURL(await r.blob()); } catch { return null; } },
  async referralFriends() { return memo('referralFriends', async () => { if (isPreview()) return [{ name: 'Sample friend', done: 10, rewarded: true, bonus: false }, { name: 'Another friend', done: 4, rewarded: false, bonus: false }]; const r = await worker('/api/referral-friends'); return r.friends || [];  }); },
  async referrals() { return memo('referrals', async () => { return isPreview() ? P.referrals : (await worker('/api/referrals'));  }); },
  async drawEnabled() { return memo('drawEnabled', async () => { if (isPreview()) return new URLSearchParams(location.search).has('draws'); try { return (await read('public_settings?select=value&key=eq.public_draws_enabled'))[0]?.value === true; } catch { return false; }  }); },
  async draw() { return memo('draw', async () => { if (isPreview()) return P.draw; const d = (await read('draws?select=id,title,ticket_price_points,prize_stars,winners_count,closes_at,status&status=eq.open&order=created_at.desc&limit=1'))[0]; if (!d) return null; const my = await read(`draw_tickets?select=id&draw_id=eq.${d.id}`); return { ...d, my: my.length };  }); },
  async buyTickets(draw, qty) { if (isPreview()) throw new ApiError('draw not open', 409); return worker('/api/draw/buy', { draw_id: draw, qty, idempotency_key: uid() }); },
  async claim(id) { if (isPreview()) throw new ApiError('verification not implemented', 501); return worker('/api/tasks/claim', { task_id: id }); },
  async promo(code) { if (isPreview()) throw new ApiError('code unavailable', 400); return worker('/api/promo', { code }); },
  newKey: () => uid(),
  async quote(method, units) { if (isPreview()) throw new ApiError('rejected', 400); return (await worker('/api/quote', { method, units })).quote_id; },
  async withdrawQuoted(method, quote_id, destination, key) { if (isPreview()) throw new ApiError('rejected', 400); return worker('/api/withdraw', { method, quote_id, destination, idempotency_key: key }); },
  async withdrawStars(amount, key) { if (isPreview()) throw new ApiError('rejected', 400); return worker('/api/withdraw', { method: 'stars', amount, idempotency_key: key }); },
  async quote(method, units) { if (isPreview()) throw new ApiError('unavailable', 409); return worker('/api/quote', { method, units }); },
  async topupInvoice(amount) { if (isPreview()) throw new ApiError('rejected', 400); return worker('/api/topup/invoice', { amount }); },
  async notify(on) { if (isPreview()) return on === undefined ? false : on; const r = await worker('/api/notify', on === undefined ? {} : { on, lang: localStorage.getItem('hbh_lang') }); return r.on === true; },
  async submitTask(b) { if (isPreview()) throw new ApiError('rejected', 400); return worker('/api/tasks/submit', { ...b, idempotency_key: uid() }); }
};
export { tg, ApiError };
