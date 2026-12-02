import { motion } from 'motion/react';
import { useI18n } from '../lib/i18n';
import { useShop } from '../lib/shop';
import { productPath } from '../lib/slug';
import type { Product } from '../lib/types';
import { Icon, MButton, ProductVisual, Stars, useToast } from './ui';
import { useShopUI } from './ShopChrome';
import WishButton from './WishButton';

/** Productkaart voor de startpagina en de collectiepagina. */
export default function ProductCard({ p }: { p: Product }) {
  const { t, pName, category, locale } = useI18n();
  const { money, addToCart } = useShop();
  const { openProduct } = useShopUI();
  const toast = useToast();
  const discount = p.compare && p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0;
  const hasVariants = !!p.variants?.length;
  /* Maximaal twee labels per kaart, op volgorde van belang: uitverkocht, korting, weinig voorraad, snelle levering. */
  const all: { kind: 'soldout' | 'sale' | 'low' | 'fast'; text: string }[] = [];
  if (p.inStock === false) all.push({ kind: 'soldout', text: t('sold_out') });
  if (discount > 0) all.push({ kind: 'sale', text: '−' + discount + '%' });
  if (p.inStock !== false && p.stockLeft) all.push({ kind: 'low', text: t('low_stock', { n: p.stockLeft }) });
  if (p.inStock !== false && /EU|VS/.test(p.warehouse)) all.push({ kind: 'fast', text: t('fast') });
  const badges = all.slice(0, 2);
  const prices = p.variants?.map(v => v.price) ?? [];
  const varied = hasVariants && Math.min(...prices) !== Math.max(...prices);
  return (
    <motion.article className="product-card" layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
      <div className="media" onClick={() => openProduct(p)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') openProduct(p); }} aria-label={pName(p)}>
        <WishButton id={p.id} />
        {badges.map((b, i) => b.kind === 'soldout' ? <span key={b.kind} className="tag" style={{ background: 'var(--danger, #c0392b)', color: '#fff' }}>{b.text}</span> : <span key={b.kind} className={'tag' + (b.kind === 'fast' ? ' fast' : '')} style={b.kind === 'low' ? { top: 'auto', bottom: 10 } : i === 1 && b.kind === 'sale' ? { top: 42 } : undefined}>{b.text}</span>)}
        <ProductVisual p={p} />
      </div>
      <div className="body">
        <span className="cat">{category(p.category)}</span>
        <h3><a href={productPath(p)} onClick={e => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); openProduct(p); } }} style={{ color: 'inherit', textDecoration: 'none' }}>{pName(p)}</a></h3>
        {p.priceRef != null && !hasVariants && <span className="price-ref">{t('price_lowest', { price: money(p.priceRef) })}</span>}
        {p.reviews > 0 && <div className="rating"><Stars rating={p.rating} /><span>{p.rating.toLocaleString(locale)} ({p.reviews})</span></div>}
        <div className="price-row">
          <span className="price">{varied ? t('from_price', { price: money(Math.min(...prices)) }) : money(hasVariants ? p.variants![0].price : p.price)}{!hasVariants && p.compare && p.compare > p.price ? <small className="strike">{money(p.compare)}</small> : null}</span>
          <MButton className="btn btn-primary btn-sm" disabled={p.inStock === false} onClick={() => { if (hasVariants) { openProduct(p); return; } addToCart(p.id); toast(t('added', { name: pName(p) })); }}><Icon name={hasVariants ? 'arrow' : 'plus'} size={15} />{hasVariants ? t('choose_options') : t('add_to_cart')}</MButton>
        </div>
      </div>
    </motion.article>
  );
}
