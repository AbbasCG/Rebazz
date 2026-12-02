import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import NewsletterInline from '../components/NewsletterInline';
import ProductCard from '../components/ProductCard';
import ShopChrome from '../components/ShopChrome';
import { useI18n } from '../lib/i18n';
import { usePageMeta } from '../lib/meta';
import { useShop } from '../lib/shop';
import { categoryPath, slugify } from '../lib/slug';

type Sort = 'new' | 'price-asc' | 'price-desc';
const SORTS: Sort[] = ['new', 'price-asc', 'price-desc'];

/** Alle producten (/collectie) of één categorie (/collectie/<categorie>), met zoeken en sorteren. Zoeken en sorteren staan in het adres (?q=…&sort=…), dus delen en "terug" werken. */
export default function Collection() {
  return <ShopChrome><CollectionContent /></ShopChrome>;
}

function CollectionContent() {
  const { t, pName, category } = useI18n();
  const { catalog, loaded } = useShop();
  const { cat: slug } = useParams();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const sortParam = params.get('sort') as Sort | null;
  const sort: Sort = sortParam && SORTS.includes(sortParam) ? sortParam : 'new';

  const products = catalog.products.filter(p => p.status === 'active');
  const cats = [...new Set(products.map(p => p.category))];
  const active = slug ? cats.find(c => slugify(c) === slug) : undefined;
  const unknown = !!slug && loaded && !active;
  const title = active ? category(active) : t('coll_title');
  usePageMeta(slug ? '/collectie/' + slug : '/collectie', title + ' — ' + catalog.brand.name, unknown, { description: active ? t('cat_lead', { category: category(active) }) : t('coll_lead') });

  const update = (patch: Record<string, string>) => setParams(prev => {
    const next = new URLSearchParams(prev);
    for (const [k, v] of Object.entries(patch)) { if (!v || (k === 'sort' && v === 'new')) next.delete(k); else next.set(k, v); }
    return next;
  }, { replace: true });

  const noProducts = loaded && products.length === 0;
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = products.filter(p => (!active || p.category === active) && (!needle || (pName(p) + ' ' + p.name + ' ' + category(p.category)).toLowerCase().includes(needle)));
    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, active, q, sort, pName, category]);

  // Oude adressen /collectie?cat=Audio gaan door naar /collectie/audio (links in mails, bladwijzers en zoekmachines blijven werken).
  const legacy = params.get('cat');
  if (!slug && legacy) {
    const rest = new URLSearchParams(params);
    rest.delete('cat');
    return <Navigate to={(legacy === 'Alle' ? '/collectie' : categoryPath(legacy)) + (rest.toString() ? '?' + rest.toString() : '')} replace />;
  }

  const keep = (params.toString() ? '?' + params.toString() : '');
  return (
    <section className="section page-top">
      <div className="container">
        <nav className="crumbs" aria-label="breadcrumb">
          <Link to="/">Rebazz</Link><span aria-hidden="true">/</span>
          {active ? <><Link to="/collectie">{t('coll_title')}</Link><span aria-hidden="true">/</span><span>{title}</span></> : <span>{t('coll_title')}</span>}
        </nav>
        <div className="section-head">
          <div><h1 className="page-title">{title}</h1><p>{active ? t('cat_lead', { category: category(active) }) : t('coll_lead')}</p></div>
          {!noProducts && cats.length > 0 && (
            <nav className="chips" aria-label={t('coll_title')}>
              <Link className={'chip' + (!active ? ' active' : '')} aria-current={!active ? 'page' : undefined} to={'/collectie' + keep}>{t('cat_all')}</Link>
              {cats.map(c => (
                <Link key={c} className={'chip' + (c === active ? ' active' : '')} aria-current={c === active ? 'page' : undefined} to={categoryPath(c) + keep}>{category(c)}</Link>
              ))}
            </nav>
          )}
        </div>
        {!noProducts && !unknown && (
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
            {unknown && !noProducts && (
              <motion.div key="unknown" className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p>{t('no_results')}</p>
                <Link className="btn btn-outline btn-sm" to="/collectie">{t('cat_all')}</Link>
              </motion.div>
            )}
            {loaded && !noProducts && !unknown && shown.length === 0 && (
              <motion.div key="empty" className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p>{t('no_results')}</p>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => setParams({}, { replace: true })}>{t('clear_filters')}</button>
              </motion.div>
            )}
            {!unknown && shown.map(p => <ProductCard key={p.id} p={p} />)}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
