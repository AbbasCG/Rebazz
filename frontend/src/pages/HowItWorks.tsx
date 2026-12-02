import { Link } from 'react-router-dom';
import ShopChrome, { useShopUI } from '../components/ShopChrome';
import { Icon } from '../components/ui';
import { useI18n } from '../lib/i18n';
import { usePageMeta } from '../lib/meta';
import { useShop } from '../lib/shop';

/** "Zo werkt het": de drie stappen van bestelling tot aflevering, met doorverwijzing naar de details (adres: /zo-werkt-het). */
export default function HowItWorks() {
  return <ShopChrome><HowContent /></ShopChrome>;
}

function HowContent() {
  const { t } = useI18n();
  const { catalog } = useShop();
  const { openTrack } = useShopUI();
  usePageMeta('/zo-werkt-het', t('how_title') + ' — ' + catalog.brand.name, false, { description: t('how_lead') });
  const links: { to?: string; icon: 'truck' | 'refresh' | 'message' | 'search'; label: string; onClick?: () => void }[] = [
    { to: '/verzending', icon: 'truck', label: t('f_shipping') },
    { to: '/retourneren', icon: 'refresh', label: t('f_returns') },
    { icon: 'search', label: t('nav_track'), onClick: openTrack },
    { to: '/faq', icon: 'message', label: t('f_faq') }
  ];
  return (
    <section className="section page-top">
      <div className="container">
        <nav className="crumbs" aria-label="breadcrumb"><Link to="/">Rebazz</Link><span aria-hidden="true">/</span><span>{t('how_title')}</span></nav>
        <div className="section-head"><div><h1 className="page-title">{t('how_title')}</h1><p>{t('how_lead')}</p></div></div>
        <div className="steps">
          {['s1', 's2', 's3'].map((s, i) => <div className="step" key={s}><div className="num">0{i + 1}</div><h3>{t(s + '_t')}</h3><p>{t(s + '_d')}</p></div>)}
        </div>
        <div className="how-links">
          {links.map(l => l.to
            ? <Link key={l.label} to={l.to} className="how-link"><Icon name={l.icon} size={20} /><span>{l.label}</span><Icon name="arrow" size={16} /></Link>
            : <button key={l.label} type="button" className="how-link" onClick={l.onClick}><Icon name={l.icon} size={20} /><span>{l.label}</span><Icon name="arrow" size={16} /></button>)}
        </div>
        <div className="how-cta"><Link to="/collectie" className="btn btn-primary btn-lg">{t('cta_shop')}</Link></div>
      </div>
    </section>
  );
}
