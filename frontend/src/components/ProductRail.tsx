import type { Product } from '../lib/types';
import ProductCard from './ProductCard';

/** Een rij productkaarten met een titel (gerelateerde en onlangs bekeken producten). */
export default function ProductRail({ title, products }: { title: string; products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="rail" aria-label={title}>
      <h2>{title}</h2>
      <div className="grid">{products.map(p => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}
