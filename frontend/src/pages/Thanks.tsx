import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/ui';
import { api } from '../lib/api';
import { trackPurchase } from '../lib/analytics';
import { useI18n } from '../lib/i18n';
import { deliveryWindow, useShop } from '../lib/shop';
import { zoneFor } from '../lib/quote';

interface Confirmed { order_no: string; total: number; email: string; country: string }

export default function Thanks() {
  const { t, locale, country: countryName } = useI18n();
  const { clearCart, catalog, money } = useShop();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [msg, setMsg] = useState<string>(t('co_loading'));
  const [order, setOrder] = useState<Confirmed | null>(null);

  useEffect(() => {
    const id = params.get('session_id') ?? '';
    api.confirm(id)
      .then(o => {
        const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
        if (o.paid) { trackPurchase(o.order_no, o.total); clearCart(); setOrder(o); setMsg(t('th_text', { id: esc(o.order_no), email: esc(o.email) })); }
        else setMsg(t('th_pending'));
      })
      .catch(() => setMsg(t('th_unknown')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Volgen: nummer en e-mail gaan via sessionStorage naar het volgvenster (niet via het adres), zodat het vooraf is ingevuld.
  const track = () => {
    if (order) { try { sessionStorage.setItem('rebazz.track', JSON.stringify({ code: order.order_no, email: order.email })); } catch { /* geen opslag */ } }
    navigate('/#volgen');
  };
  const zone = order ? zoneFor(catalog.zones, order.country) : undefined;

  return (
    <>
      <header className="simple-header"><div className="container"><Link to="/" className="logo"><span className="logo-mark">R</span>Rebazz</Link></div></header>
      <main className="container">
        <motion.div className="confirm" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <motion.div className="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}><Icon name="check" size={30} /></motion.div>
          <h1>{t('co_thanks')}</h1>
          <p className="muted" style={{ margin: '12px 0 24px' }} dangerouslySetInnerHTML={{ __html: msg }} />
          {order && (
            <dl className="th-summary">
              <div><dt>{t('th_order')}</dt><dd>{order.order_no}</dd></div>
              <div><dt>{t('th_total')}</dt><dd>{money(order.total, 'EUR', locale)}</dd></div>
              {zone && <div><dt>{t('th_delivery')}</dt><dd>{deliveryWindow(zone.days, locale)} · {countryName(order.country)}</dd></div>}
              <div><dt>{t('th_email')}</dt><dd>{order.email}</dd></div>
            </dl>
          )}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" type="button" onClick={track}>{t('nav_track')}</button>
            <Link className="btn btn-outline" to="/collectie">{t('continue')}</Link>
          </div>
          {order && (
            <aside className="th-account">
              <strong>{t('th_account_t')}</strong>
              <span>{t('th_account_d')}</span>
              <Link className="btn btn-ghost btn-sm" to="/account">{t('th_account_btn')}</Link>
            </aside>
          )}
        </motion.div>
      </main>
    </>
  );
}
