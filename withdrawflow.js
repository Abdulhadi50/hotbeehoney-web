// One withdrawal attempt (GRAM / Binance). `st` is the previous attempt state or null.
// A retry after a lost connection (status 0) keeps the same quote and idempotency key, so the server can never hold Stars twice.
// Any definite server answer returns st = null, so the next try starts fresh.
export async function attemptQuotedWithdraw(st, { m, n, d }, api) {
  if (!st || st.n !== n || st.d !== d) st = { n, d, key: api.newKey(), quote: null };
  try {
    if (!st.quote) st.quote = await api.quote(m, n);
    await api.withdrawQuoted(m, st.quote, d, st.key);
    return { ok: true, st: null };
  } catch (er) { return { ok: false, er, st: er?.status !== 0 ? null : st }; }
}
