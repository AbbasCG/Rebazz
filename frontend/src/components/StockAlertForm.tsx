import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { MButton, useToast } from './ui';

/** "Mail mij als het weer op voorraad is" op een uitverkocht product: één eenmalige e-mail, zonder account of nieuwsbrief. */
export default function StockAlertForm({ productId, variantId }: { productId: string; variantId?: number }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await api.stockAlert(productId, variantId ?? null, email, locale); setDone(true); }
    catch { toast(t('co_error'), 'error'); }
    finally { setBusy(false); }
  };
  if (done) return <p className="badge ok plain" role="status" style={{ height: 'auto', padding: '8px 12px', whiteSpace: 'normal', alignSelf: 'flex-start' }}>{t('stock_notify_ok')}</p>;
  return (
    <form className="nl-inline stock-alert" onSubmit={submit}>
      <label className="hint" htmlFor={'sa-' + productId}>{t('stock_notify')}</label>
      <input id={'sa-' + productId} className="input" type="email" required autoComplete="email" placeholder={t('nl_ph')} value={email} onChange={e => setEmail(e.target.value)} />
      <MButton className="btn btn-primary" type="submit" disabled={busy}>{t('stock_notify_btn')}</MButton>
      <span className="hint">{t('stock_notify_hint')}</span>
    </form>
  );
}
