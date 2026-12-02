import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import ShopChrome, { useShopUI } from '../components/ShopChrome';
import { useI18n } from '../lib/i18n';
import { usePageMeta } from '../lib/meta';
import { useShop } from '../lib/shop';

/** Alle producten met categoriefilter en zoeken (adres: /collectie, ook /collectie?q=…&cat=…). */
export default function Collection() {
  return <ShopChrome><CollectionContent /></ShopChrome>;
}

function CollectionContent() {
  const { t, pName, category } = useI18n();
  const { catalog, loaded } = useShop();
  const { query, setQuery } = useShopUI();
  const params = new URLSearchParams(window.location.search);
  const [cat, setCat] = useState(params.get('cat') ?? 'Alle');
  usePageMeta('/collectie', t('coll_title') + ' — ' + catalog.brand.name, false, { description: t('coll_lead') });

  // Zoekterm uit het adres (de zoekbalk in de kop stuurt hierheen).
  useEffect(() => { const q = new URLSearchParams(window.location.search).get('q'); if (q) setQuery(q); }, [setQuery]);

  const products = catalog.products.filter(p => p.status === 'active');
  const cats = ['Alle', ...new Set(products.map(p => p.category))];
  const noProducts = loaded && products.length === 0;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(p => (cat === 'Alle' || p.category === cat) && (!q || (pName(p) + ' ' + p.name + ' ' + category(p.category)).toLowerCase().includes(q)));
  }, [products, cat, query, pName, category]);

  return (
    <section className="section page-top">
      <div className="container">
        <nav className="crumbs" aria-label="breadcrumb"><Link to="/">Rebazz</Link><span aria-hidden="true">/</span><span>{t('coll_title')}</span></nav>
        <div className="section-head">
          <div><h1 className="page-title">{t('coll_title')}</h1><p>{t('coll_lead')}</p></div>
          {!noProducts && (
            <div className="chips" role="tablist">
              {cats.map(c => (
                <motion.button key={c} className={'chip' + (c === cat ? ' active' : '')} role="tab" aria-selected={c === cat} onClick={() => setCat(c)} whileTap={{ scale: 0.95 }}>
                  {c === 'Alle' ? t('cat_all') : category(c)}
                </motion.button>
              ))}
            </div>
          )}
        </div>
        <input className="input coll-search" type="search" placeholder={t('search_ph')} aria-label={t('search_ph')} value={query} onChange={e => setQuery(e.target.value)} />
        <motion.div className="grid" layout>
          <AnimatePresence mode="popLayout">
            {noProducts && (
              <motion.div key="soon" className="empty-state soon" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h3>{t('coll_soon_t')}</h3>
                <p>{t('coll_soon_d')}</p>
                <Link className="btn btn-primary" to="/#nieuwsbrief">{t('nl_title')}</Link>
              </motion.div>
            )}
            {loaded && !noProducts && shown.length === 0 && <motion.div key="empty" className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{t('no_results')}</motion.div>}
            {shown.map(p => <ProductCard key={p.id} p={p} />)}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
