import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ShopChrome from '../components/ShopChrome';
import { Icon, MButton } from '../components/ui';
import { ApiError, api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import type { ReviewItem } from '../lib/types';

/** Beoordelen via de link uit de uitnodigingsmail (/beoordelen?o=bestelnummer&t=code). De code staat alleen in de link, niet in de winkel. */
export default function ReviewWrite() {
  return <ShopChrome compact><Content /></ShopChrome>;
}

function Content() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const orderNo = params.get('o') ?? '';
  const token = params.get('t') ?? '';
  const [state, setState] = useState<'loading' | 'invalid' | 'ready'>('loading');
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [moderated, setModerated] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');

  useEffect(() => {
    if (!orderNo || !token) { setState('invalid'); return; }
    api.reviewOrder(orderNo, token).then(r => { setItems(r.items); setModerated(r.moderated); setState('ready'); }).catch(() => setState('invalid'));
  }, [orderNo, token]);

  const finished = (id: string, status: string) => {
    setItems(list => list.filter(i => i.id !== id));
    setDoneMsg(t(status === 'pending' ? 'rw_pending' : 'rw_done'));
  };

  return (
    <div className="account-login-wrap review-write">
      <div className="rw-card">
        <h1>{t('rw_title')}</h1>
        {state === 'loading' && <p className="muted">{t('co_loading')}</p>}
        {state === 'invalid' && <p className="badge danger plain" role="alert" style={{ height: 'auto', padding: '12px 16px', whiteSpace: 'normal' }}>{t('rw_invalid')}</p>}
        {state === 'ready' && (
          <>
            <p className="muted">{t(moderated ? 'rw_lead_mod' : 'rw_lead')}</p>
            {doneMsg && <p className="badge success plain" role="status" style={{ height: 'auto', padding: '12px 16px', whiteSpace: 'normal' }}>{doneMsg}</p>}
            {items.length === 0 && <p>{t('rw_all_done')}</p>}
            {items.map(i => <ReviewForm key={i.id} item={i} orderNo={orderNo} token={token} onDone={s => finished(i.id, s)} />)}
            <Link to="/collectie" className="btn btn-ghost btn-sm">{t('continue')}</Link>
          </>
        )}
      </div>
    </div>
  );
}

function ReviewForm({ item, orderNo, token, onDone }: { item: ReviewItem; orderNo: string; token: string; onDone: (status: string) => void }) {
  const { t } = useI18n();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rating) { setError(t('rw_need_rating')); return; }
    setBusy(true); setError('');
    try {
      const r = await api.submitReview({ order_no: orderNo, token, product_id: item.id, rating, title, body, name });
      onDone(r.status);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 422 ? t('rw_check') : t('rw_error'));
    } finally { setBusy(false); }
  };

  return (
    <form className="rw-form" onSubmit={submit}>
      <h2>{item.name}</h2>
      <fieldset className="rw-stars">
        <legend>{t('rw_rating')}</legend>
        <div role="radiogroup" aria-label={t('rw_rating')}>
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={t('rp_stars', { n })} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}><Icon name="star" size={26} /></button>
          ))}
        </div>
      </fieldset>
      <label><span>{t('rw_title_ph')}</span><input className="input" maxLength={120} value={title} onChange={e => setTitle(e.target.value)} /></label>
      <label><span>{t('rw_body')}</span><textarea className="input" required minLength={10} maxLength={2000} rows={5} value={body} onChange={e => setBody(e.target.value)} /></label>
      <label><span>{t('rw_name')}</span><input className="input" required minLength={2} maxLength={60} autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} /></label>
      {error && <p className="badge danger plain" role="alert" style={{ height: 'auto', padding: '10px 14px', whiteSpace: 'normal' }}>{error}</p>}
      <MButton className="btn btn-primary" type="submit" disabled={busy}>{t('rw_send')}</MButton>
    </form>
  );
}
