import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import NewsletterInline from '../components/NewsletterInline';
import ProductCard from '../components/ProductCard';
import ShopChrome, { useShopUI } from '../components/ShopChrome';
import { Icon, MButton, ProductVisual, Stars, useToast } from '../components/ui';
import { api } from '../lib/api';
import { escapeHtml, useI18n } from '../lib/i18n';
import { useShop } from '../lib/shop';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Home() {
  return (
    <ShopChrome>
      <HomeContent />
    </ShopChrome>
  );
}

function HomeContent() {
  const { t, list, pName, country, locale } = useI18n();
  const { catalog, money, loaded } = useShop();
  const { openProduct } = useShopUI();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const scope = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();

  // Links als /#nieuwsbrief vanaf een andere pagina: na het laden naar het onderdeel scrollen.
  useEffect(() => {
    if (!hash) return;
    const timer = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 200);
    return () => clearTimeout(timer);
  }, [hash]);

  // Terug van de link in de bevestigingsmail van de nieuwsbrief (?newsletter=confirmed).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nl = params.get('newsletter');
    if (nl === 'confirmed' || nl === 'unsubscribed') {
      toast(t(nl === 'confirmed' ? 'nl_confirmed' : 'nl_unsub'));
      params.delete('newsletter');
      const qs = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const products = catalog.products.filter(p => p.status === 'active');
  const noProducts = loaded && products.length === 0; // nog niets in de winkel (en klaar met laden): toon "binnenkort"
  const preview = products.slice(0, 4); // de volledige collectie staat op /collectie
  const hero = products.slice(0, 2);
  const titleWords = t('hero_title').split(/(<em>.*?<\/em>|\s+)/).filter(s => s && !/^\s+$/.test(s));

  /* ---------- Intro en scroll-onthulling: rustig en kort (één beweging per onderdeel), los van de producten ---------- */
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.from('.hero .eyebrow', { y: 8, opacity: 0, duration: 0.4 })
        .from('.hero h1 .w', { y: 14, opacity: 0, stagger: 0.04, duration: 0.5 }, '-=0.2')
        .from('.hero .lead, .hero-cta, .hero-stats, .hero-panel', { y: 10, opacity: 0, stagger: 0.06, duration: 0.45 }, '-=0.35');

      ScrollTrigger.batch('.reveal', {
        start: 'top 90%',
        once: true,
        onEnter: els => gsap.fromTo(els, { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.4, ease: 'power2.out', overwrite: true })
      });
    });
    return () => mm.revert();
  }, { scope });

  /* De kaarten in de hero komen pas binnen als de producten geladen zijn. */
  useGSAP(() => {
    if (hero.length === 0) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero-card', { y: 20, opacity: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' });
      gsap.from('.hero-badge', { opacity: 0, duration: 0.4, delay: 0.3 });
    });
    return () => mm.revert();
  }, { scope, dependencies: [hero.length] });

  const subscribe = async (e: FormEvent) => {
    e.preventDefault();
    try { await api.newsletter(email, locale); setEmail(''); toast(t('nl_check')); }
    catch { toast(t('co_error'), 'error'); }
  };

  return (
    <div ref={scope}>
      <section className="hero">
        <div className="container">
          <div>
            <span className="eyebrow">{t('hero_eyebrow')}</span>
            <h1>
              {titleWords.map((w, i) => <span key={i}><span className="w" dangerouslySetInnerHTML={{ __html: w }} />{' '}</span>)}
            </h1>
            <p className="lead">{t('hero_lead')}</p>
            <div className="hero-cta">
              <Link to="/collectie" className="btn btn-primary btn-lg">{t('cta_shop')}</Link>
              <Link to="/zo-werkt-het" className="btn btn-outline btn-lg">{t('cta_how')}</Link>
            </div>
            <div className="hero-stats">
              <div><strong>{t('stat_countries_val')}</strong><span>{t('stat_countries')}</span></div>
              <div><strong>{t('st_ret_val')}</strong><span>{t('st_ret')}</span></div>
              <div><strong>8</strong><span>{t('st_lang')}</span></div>
            </div>
          </div>
          <div>
            {!loaded ? <div className="hero-visual" aria-hidden="true" /> : hero.length === 0 ? (
              <div className="hero-panel">
                <span className="eyebrow">{t('coll_soon_t')}</span>
                <h2>{t('nl_title')}</h2>
                <p>{t('coll_soon_d')}</p>
                <NewsletterInline />
              </div>
            ) : (
              <>
                <div className="hero-glow" aria-hidden="true" />
                <div className="hero-visual">
                  {hero.map(p => (
                    <button key={p.id} className="hero-card" style={{ cursor: 'pointer', border: 0, textAlign: 'start', font: 'inherit', color: 'inherit' }} onClick={() => openProduct(p)}>
                      <ProductVisual p={p} />
                      <div className="meta"><b>{pName(p)}</b><span>{money(p.price)}</span></div>
                    </button>
                  ))}
                  <div className="hero-badge"><div className="ic"><Icon name="truck" size={18} /></div><div><b>{t('hero_badge_t')}</b><br /><span className="muted">{t('hero_badge_d')}</span></div></div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="usp">
        <div className="container">
          {([['globe', 'usp1'], ['lock', 'usp2'], ['refresh', 'usp3'], ['message', 'usp4']] as const).map(([ic, k]) => (
            <div className="usp-item reveal" key={k}><div className="ic"><Icon name={ic} size={20} /></div><div><strong>{t(k + '_t')}</strong><span>{t(k + '_d')}</span></div></div>
          ))}
        </div>
      </div>

      <section className="section" id="collectie">
        <div className="container">
          <div className="section-head">
            <div><h2>{t('coll_title')}</h2><p>{t('coll_lead')}</p></div>
            {!noProducts && <Link to="/collectie" className="btn btn-outline">{t('btn_all_products')}<Icon name="arrow" size={16} /></Link>}
          </div>
          <div className="grid">
            {noProducts && (
              <div className="empty-state soon">
                <h3>{t('coll_soon_t')}</h3>
                <p>{t('coll_soon_d')}</p>
                <a className="btn btn-primary" href="#nieuwsbrief">{t('nl_title')}</a>
              </div>
            )}
            {preview.map(p => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      <section className="section" id="werkwijze" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head"><div><h2>{t('how_title')}</h2><p>{t('how_lead')}</p></div></div>
          <div className="steps">
            {['s1', 's2', 's3'].map((s, i) => <div className="step reveal" key={s}><div className="num">0{i + 1}</div><h3>{t(s + '_t')}</h3><p>{t(s + '_d')}</p></div>)}
          </div>
          <div className="section-more"><Link to="/zo-werkt-het" className="btn btn-outline">{t('how_more')}<Icon name="arrow" size={16} /></Link></div>
        </div>
      </section>

      {catalog.reviews.length > 0 && (
        <section className="section reviews" id="reviews">
          <div className="container">
            <div className="section-head"><div><h2>{t('rev_title')}</h2><p>{t('rev_lead')}</p></div></div>
            <div className="review-grid">
              {catalog.reviews.map((r, i) => (
                <article className="review reveal" key={i}>
                  <Stars rating={r.rating ?? 5} /><p>“{r.text}”</p>
                  <div className="who"><div className="avatar">{r.name[0]}</div><div>{r.name}<span>{r.city}{r.country ? ', ' + country(r.country) : ''} · {t('verified')}</span></div></div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" id="faq">
        <div className="container">
          <div className="section-head" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div><h2>{t('faq_title')}</h2><p style={{ marginInline: 'auto' }} dangerouslySetInnerHTML={{ __html: t('faq_lead', { email: '<a href="mailto:' + escapeHtml(catalog.brand.email) + '">' + escapeHtml(catalog.brand.email) + '</a>' }) }} /></div>
          </div>
          <div className="faq">
            {list<[string, string][]>('faq').slice(0, 3).map(([q, a]) => (
              <details key={q} className="reveal"><summary>{q}<Icon name="chevron" size={18} /></summary><p>{a}</p></details>
            ))}
          </div>
          <div className="section-more"><Link to="/faq" className="btn btn-outline">{t('faq_all')}<Icon name="arrow" size={16} /></Link></div>
        </div>
      </section>

      <section className="container" id="nieuwsbrief">
        <div className="newsletter reveal">
          <div><h2>{t('nl_title')}</h2><p>{t('nl_lead')}</p></div>
          <form onSubmit={subscribe}>
            <input className="input" id="nlEmail" type="email" required placeholder={t('nl_ph')} aria-label={t('nl_ph')} value={email} onChange={e => setEmail(e.target.value)} />
            <MButton className="btn btn-primary btn-lg" type="submit">{t('nl_btn')}</MButton>
            <span className="hint" dangerouslySetInnerHTML={{ __html: t('nl_hint') + ' ' + t('nl_age') }} />
          </form>
        </div>
      </section>
    </div>
  );
}
