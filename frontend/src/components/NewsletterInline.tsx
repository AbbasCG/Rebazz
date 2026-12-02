import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { MButton, useToast } from './ui';

/** Korte aanmeldregel voor de nieuwsbrief (dubbele opt-in via de bevestigingsmail); wordt gebruikt waar de winkel nog leeg is. */
export default function NewsletterInline() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await api.newsletter(email, locale); setEmail(''); toast(t('nl_check')); }
    catch { toast(t('co_error'), 'error'); }
    finally { setBusy(false); }
  };
  return (
    <form className="nl-inline" onSubmit={submit}>
      <input className="input" type="email" required autoComplete="email" placeholder={t('nl_ph')} aria-label={t('nl_ph')} value={email} onChange={e => setEmail(e.target.value)} />
      <MButton className="btn btn-primary" type="submit" disabled={busy}>{t('nl_btn')}</MButton>
      <span className="hint" dangerouslySetInnerHTML={{ __html: t('nl_hint') + ' ' + t('nl_age') }} />
    </form>
  );
}
