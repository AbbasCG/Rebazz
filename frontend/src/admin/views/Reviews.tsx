import { useCallback, useEffect, useState } from 'react';
import { MButton, Stars, useToast } from '../../components/ui';
import { api } from '../../lib/api';
import type { AdminReview } from '../../lib/types';
import { Modal } from '../parts';

const STATUS: Record<AdminReview['status'], [string, string]> = { published: ['Gepubliceerd', 'success'], pending: ['Wacht op controle', 'warn'], hidden: ['Verborgen', 'danger'] };
const FILTERS: [string, string][] = [['', 'Alle'], ['pending', 'Wacht op controle'], ['published', 'Gepubliceerd'], ['hidden', 'Verborgen']];
const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

/** Beoordelingen van echte kopers. Verbergen mag alleen bij onwettige of kwetsende inhoud, nooit vanwege een lage score (consumentenrecht). */
export default function Reviews() {
  const toast = useToast();
  const [list, setList] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [flags, setFlags] = useState({ moderated: false, requests: true });
  const [loading, setLoading] = useState(true);
  const [hide, setHide] = useState<AdminReview | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (status: string, p: number, append: boolean) => {
    try {
      const r = await api.admin.reviews(status, p);
      setList(l => (append ? [...l, ...r.reviews] : r.reviews));
      setHasMore(r.hasMore); setCounts(r.counts); setFlags({ moderated: r.moderated, requests: r.requests });
    } catch (e) { toast('Beoordelingen laden mislukt: ' + (e as Error).message, 'error'); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { setLoading(true); setPage(1); void load(filter, 1, false); }, [filter, load]);

  const update = async (r: AdminReview, status: 'published' | 'hidden', why?: string) => {
    setBusy(true);
    try {
      await api.admin.moderateReview(r.id, { status, hidden_reason: why });
      setList(l => l.map(x => (x.id === r.id ? { ...x, status, hiddenReason: status === 'hidden' ? why ?? null : null } : x)));
      toast(status === 'published' ? 'Beoordeling gepubliceerd' : 'Beoordeling verborgen');
      setHide(null); setReason('');
      void load(filter, 1, false);
    } catch (e) { toast((e as Error).message, 'error'); }
    finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-intro">
        <p>Alleen klanten met een afgeleverde bestelling kunnen een beoordeling schrijven; een week na aflevering krijgen ze eenmalig een uitnodiging per e-mail ({flags.requests ? <b>staat aan</b> : <b>staat uit</b>}, <code>SHOP_REVIEW_REQUESTS</code>). Nieuwe beoordelingen {flags.moderated ? <b>wachten op uw controle</b> : <b>verschijnen direct</b>} (<code>SHOP_REVIEWS_MODERATION</code>). Verberg alleen onwettige of kwetsende inhoud, nooit een beoordeling vanwege de score.</p>
      </div>

      <div className="card">
        <div className="tabs" role="tablist">
          {FILTERS.map(([id, label]) => (
            <button key={id} className={'tab' + (filter === id ? ' active' : '')} role="tab" aria-selected={filter === id} onClick={() => setFilter(id)}>
              {label}{id && counts[id] != null && <span className="c">{counts[id]}</span>}
            </button>
          ))}
        </div>
        <div className="table-wrap"><table className="t">
          <thead><tr><th>Product</th><th>Score</th><th>Beoordeling</th><th>Status</th><th /></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={5}><div className="skeleton" style={{ height: 40 }} /></td></tr>}
            {!loading && list.length === 0 && <tr><td colSpan={5} className="muted" style={{ textAlign: 'center', padding: 28 }}>Nog geen beoordelingen.</td></tr>}
            {list.map(r => (
              <tr key={r.id}>
                <td><b>{r.product}</b><br /><span className="muted" style={{ fontSize: 12 }}>{r.orderNo} · {fmt(r.date)}</span></td>
                <td><Stars rating={r.rating} /></td>
                <td style={{ maxWidth: 420 }}>{r.title && <b>{r.title}<br /></b>}<span style={{ whiteSpace: 'pre-wrap' }}>{r.body}</span><br /><span className="muted" style={{ fontSize: 12 }}>{r.name}{r.hiddenReason ? ' · reden: ' + r.hiddenReason : ''}</span></td>
                <td><span className={'badge ' + STATUS[r.status][1]}>{STATUS[r.status][0]}</span></td>
                <td style={{ whiteSpace: 'nowrap', textAlign: 'end' }}>
                  {r.status !== 'published' && <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void update(r, 'published')}>Publiceren</button>}
                  {r.status !== 'hidden' && <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => { setHide(r); setReason(''); }}>Verbergen…</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {hasMore && <div style={{ padding: 16, textAlign: 'center' }}><button className="btn btn-outline btn-sm" onClick={() => { const n = page + 1; setPage(n); void load(filter, n, true); }}>Meer laden</button></div>}
      </div>

      <Modal title="Beoordeling verbergen" open={!!hide} onClose={() => setHide(null)}
        footer={<><button className="btn btn-ghost" onClick={() => setHide(null)}>Annuleren</button><MButton className="btn btn-primary" disabled={busy || reason.trim().length < 3} onClick={() => hide && void update(hide, 'hidden', reason.trim())}>Verbergen</MButton></>}>
        <div style={{ display: 'grid', gap: 12, fontSize: 14 }}>
          <p className="muted">Verberg alleen onwettige of kwetsende inhoud (bijvoorbeeld scheldwoorden of persoonsgegevens van anderen). Een kritische maar eerlijke beoordeling blijft staan.</p>
          <div className="field"><label htmlFor="rv-reason">Reden (wordt bewaard in het logboek)</label><input id="rv-reason" className="input" maxLength={200} value={reason} onChange={e => setReason(e.target.value)} /></div>
        </div>
      </Modal>
    </>
  );
}
