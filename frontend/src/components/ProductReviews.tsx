import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import type { ProductReviewList, PublicReview } from '../lib/types';
import { Icon, Stars } from './ui';

/** Beoordelingen van echte kopers onder een product: gemiddelde, verdeling per ster, de lijst en uitleg over hoe ze tot stand komen. */
export default function ProductReviews({ productId }: { productId: string }) {
  const { t, locale } = useI18n();
  const [data, setData] = useState<ProductReviewList | null>(null);
  const [more, setMore] = useState<PublicReview[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    setData(null); setMore([]); setPage(1); setError(false);
    api.reviews(productId, 1).then(d => { if (alive) { setData(d); setHasMore(d.hasMore); } }).catch(() => { if (alive) setError(true); });
    return () => { alive = false; };
  }, [productId]);

  const loadMore = async () => {
    const next = page + 1;
    try { const d = await api.reviews(productId, next); setMore(m => [...m, ...d.reviews]); setPage(next); setHasMore(d.hasMore); } catch { setError(true); }
  };

  if (error && !data) return null; // zonder beoordelingen-API (bijv. de deelversie) tonen we niets
  if (!data) return null;
  const { summary } = data;
  const reviews = [...data.reviews, ...more];
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <section className="reviews-block" id="beoordelingen" aria-labelledby="rp-title">
      <h2 id="rp-title">{t('rp_title')}</h2>
      {summary.count === 0 ? (
        <p className="muted">{t('rp_none')}</p>
      ) : (
        <div className="rp-summary">
          <div className="rp-avg">
            <strong>{summary.average.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong>
            <Stars rating={summary.average} />
            <span className="muted">{t('rp_count', { n: summary.count })}</span>
          </div>
          <ul className="rp-hist" aria-label={t('rp_title')}>
            {([5, 4, 3, 2, 1] as const).map(star => (
              <li key={star}>
                <span>{t('rp_stars', { n: star })}</span>
                <span className="bar"><i style={{ width: (summary.count ? (summary.histogram[star] / summary.count) * 100 : 0) + '%' }} /></span>
                <span className="n">{summary.histogram[star]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {reviews.length > 0 && (
        <ul className="rp-list">
          {reviews.map(r => (
            <li key={r.id}>
              <div className="rp-head"><Stars rating={r.rating} /><span className="badge success plain"><Icon name="check" size={13} />{t('rp_verified')}</span></div>
              {r.title && <h3>{r.title}</h3>}
              <p>{r.body}</p>
              <span className="muted rp-by">{r.name} · {date(r.date)}</span>
            </li>
          ))}
        </ul>
      )}
      {hasMore && <button className="btn btn-outline" type="button" onClick={() => void loadMore()}>{t('rp_more')}</button>}
      <p className="hint rp-policy">{t(data.moderated ? 'rp_how_mod' : 'rp_how')}</p>
    </section>
  );
}
