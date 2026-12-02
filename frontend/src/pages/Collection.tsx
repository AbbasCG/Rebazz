import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import NewsletterInline from '../components/NewsletterInline';
import ProductCard from '../components/ProductCard';
import ShopChrome from '../components/ShopChrome';
import { useI18n } from '../lib/i18n';
import { usePageMeta } from '../lib/meta';
import { useShop } from '../lib/shop';

type Sort = 'new' | 'price-asc' | 'price-desc';
const SORTS: Sort[] = ['new', 'price-asc', 'price-desc'];

/** Alle producten met categoriefilter, zoeken en sorteren. De keuzes staan in het adres (/collectie?q=…&cat=…&sort=…), dus delen en "terug" werken. */
export default function Collection() {
  return <ShopChrome><CollectionContent /></ShopChrome>;
}

function CollectionContent() {
  const { t, pName, category } = useI18n();
  const { catalog, loaded } = useShop();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? 'Alle';
  const q = params.get('q') ?? '';
  const sortParam = params.get('sort') as Sort | null;
  const sort: Sort = sortParam && SORTS.includes(sortParam) ? sortParam : 'new';
  usePageMeta('/collectie', t('coll_title') + ' — ' + catalog.brand.name, false, { description: t('coll_lead') });

  const update = (patch: Record<string, string>) => setParams(prev => {
    const next = new URLSearchParams(prev);
    for (const [k, v] of Object.entries(patch)) { if (!v || v === 'Alle' || (k === 'sort' && v === 'new')) next.delete(k); else next.set(k, v); }
    return next;
  }, { replace: true });

  const products = catalog.products.filter(p => p.status === 'active');
  const cats = ['Alle', ...new Set(products.map(p => p.category))];
  const noProducts = loaded && products.length === 0;
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = products.filter(p => (cat === 'Alle' || p.category === cat) && (!needle || (pName(p) + ' ' + p.name + ' ' + category(p.category)).toLowerCase().includes(needle)));
    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, cat, q, sort, pName, category]);

  return (
    <section className="section page-top">
      <div className="container">
        <nav className="crumbs" aria-label="breadcrumb"><Link to="/">Rebazz</Link><span aria-hidden="true">/</span><span>{t('coll_title')}</span></nav>
        <div className="section-head">
          <div><h1 className="page-title">{t('coll_title')}</h1><p>{t('coll_lead')}</p></div>
          {!noProducts && (
            <div className="chips" role="tablist">
              {cats.map(c => (
                <motion.button key={c} className={'chip' + (c === cat ? ' active' : '')} role="tab" aria-selected={c === cat} onClick={() => update({ cat: c })} whileTap={{ scale: 0.95 }}>
                  {c === 'Alle' ? t('cat_all') : category(c)}
                </motion.button>
              ))}
            </div>
          )}
        </div>
        {!noProducts && (
          <div className="coll-tools">
            <input className="input coll-search" type="search" placeholder={t('search_ph')} aria-label={t('search_ph')} value={q} onChange={e => update({ q: e.target.value })} />
            <label className="coll-sort"><span>{t('sort_label')}</span>
              <select className="select" value={sort} onChange={e => update({ sort: e.target.value })}>
                {SORTS.map(s => <option key={s} value={s}>{t(s === 'new' ? 'sort_new' : s === 'price-asc' ? 'sort_price_asc' : 'sort_price_desc')}</option>)}
              </select>
            </label>
            {loaded && <span className="coll-count" role="status">{t('coll_count', { n: shown.length })}</span>}
          </div>
        )}
        <motion.div className="grid" layout>
          <AnimatePresence mode="popLayout">
            {noProducts && (
              <motion.div key="soon" className="empty-state soon" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h3>{t('coll_soon_t')}</h3>
                <p>{t('coll_soon_d')}</p>
                <NewsletterInline />
              </motion.div>
            )}
            {loaded && !noProducts && shown.length === 0 && (
              <motion.div key="empty" className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p>{t('no_results')}</p>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => setParams({}, { replace: true })}>{t('clear_filters')}</button>
              </motion.div>
            )}
            {shown.map(p => <ProductCard key={p.id} p={p} />)}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
