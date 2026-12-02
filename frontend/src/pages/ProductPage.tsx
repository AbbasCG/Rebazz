import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductRail from '../components/ProductRail';
import ProductReviews from '../components/ProductReviews';
import ShopChrome, { ProductDetail, useShopUI } from '../components/ShopChrome';
import { useI18n } from '../lib/i18n';
import { usePageMeta } from '../lib/meta';
import { getRecent, pushRecent } from '../lib/recent';
import { useShop } from '../lib/shop';
import { productPath } from '../lib/slug';
import NotFound from './NotFound';

function Inner({ id }: { id: string }) {
  const { t, pName, pDesc, category } = useI18n();
  const { catalog, loaded } = useShop();
  const { openCart } = useShopUI();
  const p = catalog.products.find(x => x.id === id && x.status === 'active');
  const path = p ? productPath(p) : '/product/' + id;
  const desc = p ? pDesc(p).slice(0, 300) : '';
  const origin = window.location.origin;
  const image = p?.image ? (p.image.startsWith('/') ? origin + p.image : p.image) : undefined;
  usePageMeta(path, p ? `${pName(p)} — Rebazz` : '', !p, {
    description: desc || undefined,
    image,
    jsonLd: p ? {
      '@context': 'https://schema.org', '@type': 'Product', name: pName(p), description: desc, sku: p.sku, ...(image ? { image } : {}),
      brand: { '@type': 'Brand', name: 'Rebazz' },
      ...(p.reviews > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviews } } : {}),
      offers: { '@type': 'Offer', url: origin + path, priceCurrency: 'EUR', price: p.price.toFixed(2), availability: p.inStock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition' }
    } : undefined
  });

  // Onthoud dit product voor "onlangs bekeken" (alleen deze sessie); het huidige product wordt hieronder uit de lijst gelaten.
  const previous = getRecent();
  useEffect(() => { if (p) pushRecent(p.id); }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const active = catalog.products.filter(x => x.status === 'active' && x.id !== id);
  const related = useMemo(() => {
    if (!p) return [];
    const same = active.filter(x => x.category === p.category);
    const rest = active.filter(x => x.category !== p.category);
    return [...same, ...rest].slice(0, 4);
  }, [p, active]); // eslint-disable-line react-hooks/exhaustive-deps
  const recent = previous.map(rid => active.find(x => x.id === rid)).filter((x): x is NonNullable<typeof x> => !!x && !related.some(r => r.id === x.id)).slice(0, 4);

  if (!p) return loaded ? <NotFound /> : <div style={{ minHeight: '60vh' }} />; // tijdens het laden nog niet "niet gevonden" tonen
  return (
    <div className="container product-page">
      <nav className="crumbs" aria-label="breadcrumb">
        <Link to="/">Rebazz</Link><span aria-hidden="true">/</span>
        <Link to="/collectie">{t('coll_title')}</Link><span aria-hidden="true">/</span>
        <Link to={'/collectie?cat=' + encodeURIComponent(p.category)}>{category(p.category)}</Link><span aria-hidden="true">/</span>
        <span>{pName(p)}</span>
      </nav>
      <ProductDetail p={p} onAdded={openCart} />
      <ProductReviews productId={p.id} />
      <ProductRail title={t('rail_related')} products={related} />
      <ProductRail title={t('rail_recent')} products={recent} />
      <p style={{ marginTop: 28 }}><Link to="/collectie" className="btn btn-outline btn-sm">{t('co_to_collection')}</Link></p>
    </div>
  );
}

export default function ProductPage() {
  const { id = '' } = useParams();
  return <ShopChrome><Inner id={decodeURIComponent(id)} /></ShopChrome>;
}
