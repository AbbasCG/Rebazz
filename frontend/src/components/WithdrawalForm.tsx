import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';

/** Online herroepingsformulier (bevestiging per e-mail naar de klant, melding naar de winkel). Alle teksten komen uit de taalbestanden. */
export function WithdrawalForm() {
  const { t } = useI18n();
  const [f, setF] = useState({ name: '', email: '', order_no: '', items: '', message: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF(v => ({ ...v, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      await api.withdrawal(f);
      setState('done');
    } catch {
      setState('error');
    }
  };

  if (state === 'done') {
    return <p className="badge success plain" role="status" style={{ height: 'auto', padding: '12px 16px', whiteSpace: 'normal' }}>{t('wd_done')}</p>;
  }
  return (
    <form onSubmit={submit} className="wd-form" aria-label={t('wd_title')}>
      <h4>{t('wd_title')}</h4>
      <label><span>{t('wd_name')}</span><input className="input" required autoComplete="name" value={f.name} onChange={set('name')} maxLength={150} /></label>
      <label><span>{t('wd_email')}</span><input className="input" required type="email" autoComplete="email" value={f.email} onChange={set('email')} maxLength={200} /></label>
      <label><span>{t('wd_order')}</span><input className="input" required autoCapitalize="characters" value={f.order_no} onChange={set('order_no')} maxLength={30} /></label>
      <label><span>{t('wd_items')}</span><input className="input" required value={f.items} onChange={set('items')} maxLength={1000} /></label>
      <label><span>{t('wd_note')}</span><textarea className="input" value={f.message} onChange={set('message')} maxLength={2000} rows={3} /></label>
      <button className="btn btn-primary" type="submit" disabled={state === 'sending'}>{state === 'sending' ? t('wd_sending') : t('wd_send')}</button>
      {state === 'error' && <p className="badge danger plain" role="alert" style={{ height: 'auto', padding: '10px 14px', whiteSpace: 'normal' }}>{t('wd_error')}</p>}
    </form>
  );
}
