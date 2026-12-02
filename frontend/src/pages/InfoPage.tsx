import { Link, Navigate } from 'react-router-dom';
import ShopChrome from '../components/ShopChrome';
import { WithdrawalForm } from '../components/WithdrawalForm';
import { Icon } from '../components/ui';
import { en } from '../data/legal/en';
import { nl } from '../data/legal/nl';
import type { Block, Doc, DocSet } from '../data/legal/types';
import { openCookieSettings } from '../lib/consent';
import { escapeHtml, useI18n } from '../lib/i18n';
import { usePageMeta } from '../lib/meta';
import { useShop } from '../lib/shop';

/** Volgorde en groepen van het zijmenu. */
const GROUPS: { id: Doc['group']; nl: string; en: string; slugs: string[] }[] = [
  { id: 'service', nl: 'Klantenservice', en: 'Customer service', slugs: ['verzending', 'retourneren', 'herroeping', 'faq'] },
  { id: 'legal', nl: 'Juridisch', en: 'Legal', slugs: ['voorwaarden', 'privacy', 'cookies'] },
  { id: 'company', nl: 'Over ons', en: 'About us', slugs: ['over-ons', 'contact'] }
];

/** Nederlands in het Nederlands; alle andere talen krijgen de Engelse versie (de teksten zijn alleen in die twee talen beschikbaar). */
const docsFor = (lang: string): DocSet => (lang === 'nl' ? nl : en);

const STORAGE: { name: string; purpose: [string, string]; kind: 'func' | 'analytics'; keep: [string, string] }[] = [
  { name: 'rebazz.cart.v1', purpose: ['Uw winkelwagen', 'Your shopping cart'], kind: 'func', keep: ['Tot u de wagen leegt', 'Until you empty the cart'] },
  { name: 'rebazz.lang · rebazz.currency · rebazz.country · rebazz.theme', purpose: ['Uw taal, valuta, land en lichte of donkere weergave', 'Your language, currency, country and light or dark display'], kind: 'func', keep: ['Tot u ze wist', 'Until you clear them'] },
  { name: 'rebazz.cookie.v1', purpose: ['Uw cookiekeuze', 'Your cookie choice'], kind: 'func', keep: ['Tot u uw keuze wijzigt', 'Until you change your choice'] },
  { name: 'rebazz.customer.token · rebazz.wish.v1', purpose: ['Ingelogd blijven op Mijn account en uw verlanglijst', 'Staying signed in to My account, and your wish list'], kind: 'func', keep: ['Tot u uitlogt', 'Until you sign out'] },
  { name: 'rebazz.recent', purpose: ['Onlangs bekeken producten (alleen deze sessie)', 'Recently viewed products (this session only)'], kind: 'func', keep: ['Sessie', 'Session'] },
  { name: 'XSRF-TOKEN', purpose: ['Beveiliging tegen misbruik van formulieren (cookie)', 'Protection against form misuse (cookie)'], kind: 'func', keep: ['Sessie', 'Session'] },
  { name: 'rebazz.vid · rebazz.sid · rebazz.attr · rebazz.purchase.*', purpose: ['Eigen bezoekstatistieken, zonder derden', 'Our own visit statistics, without third parties'], kind: 'analytics', keep: ['Bezoeker-id tot u toestemming intrekt; de rest per sessie', 'Visitor ID until you withdraw consent; the rest per session'] }
];

function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
}

/** Tekst met {email} als mailto-link. Alleen deze ene variabele wordt als HTML ingevoegd, en dan ge-escaped. */
function Rich({ text, vars }: { text: string; vars: Record<string, string> }) {
  const html = escapeHtml(fill(text, vars)).replace(vars.email ? escapeHtml(vars.email) : '\u0000', '<a href="mailto:' + escapeHtml(vars.email) + '">' + escapeHtml(vars.email) + '</a>');
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function Special({ kind, vars, nlLang }: { kind: NonNullable<Block['special']>; vars: Record<string, string>; nlLang: boolean }) {
  const { catalog, money } = useShop();
  const { list, locale } = useI18n();
  if (kind === 'zones') {
    const head = nlLang ? ['Regio', 'Verzendkosten', 'Gratis vanaf', 'Levertijd'] : ['Region', 'Shipping cost', 'Free from', 'Delivery time'];
    return (
      <div className="table-scroll"><table>
        <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{catalog.zones.map(z => (
          <tr key={z.name}><td>{z.name}</td><td>{money(z.rate, 'EUR', locale)}</td><td>{money(z.freeFrom, 'EUR', locale)}</td><td>{z.days[0]}–{z.days[1]} {nlLang ? 'werkdagen' : 'working days'}</td></tr>
        ))}</tbody>
      </table></div>
    );
  }
  if (kind === 'storage') {
    const i = nlLang ? 0 : 1;
    const head = nlLang ? ['Naam', 'Doel', 'Soort', 'Bewaartermijn'] : ['Name', 'Purpose', 'Type', 'Retention'];
    return (
      <div className="table-scroll"><table>
        <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{STORAGE.map(s => (
          <tr key={s.name}><td>{s.name.split(' · ').map(n => <div key={n} style={{ marginBottom: 4 }}><code>{n}</code></div>)}</td><td>{s.purpose[i]}</td>
            <td>{s.kind === 'func' ? (nlLang ? 'Functioneel · geen toestemming nodig' : 'Functional · no consent needed') : (nlLang ? 'Analytisch · alleen met toestemming' : 'Analytics · only with consent')}</td><td>{s.keep[i]}</td></tr>
        ))}</tbody>
      </table></div>
    );
  }
  if (kind === 'cookie-settings') {
    return <button className="btn btn-primary" type="button" onClick={() => openCookieSettings()}>{nlLang ? 'Cookievoorkeuren wijzigen' : 'Change cookie preferences'}</button>;
  }
  if (kind === 'withdrawal-form') return <div className="form-box"><WithdrawalForm /></div>;
  if (kind === 'contact-cards') {
    const rows: [string, string][] = nlLang
      ? [['E-mail', vars.email], ['Handelsnaam', vars.company], ['Vestigingsadres', vars.address], ['Retouradres', vars.returnAddress], ['KvK-nummer', vars.kvk], ['Btw-nummer', vars.btw]]
      : [['E-mail', vars.email], ['Trade name', vars.company], ['Address', vars.address], ['Return address', vars.returnAddress], ['Chamber of Commerce', vars.kvk], ['VAT number', vars.btw]];
    return (
      <dl className="info-facts">
        {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{k === 'E-mail' ? <a href={'mailto:' + v}>{v}</a> : v}</dd></div>)}
      </dl>
    );
  }
  const faq = list<[string, string][]>('faq');
  return <div className="faq">{faq.map(([q, a]) => <details key={q}><summary>{q}<Icon name="chevron" size={18} /></summary><p>{a}</p></details>)}</div>;
}

export default function InfoPage({ slug }: { slug: string }) {
  const { lang, locale } = useI18n();
  const { catalog } = useShop();
  const nlLang = lang === 'nl';
  const doc = docsFor(lang)[slug];
  const b = catalog.brand;
  const vars = { company: b.company, email: b.email, address: b.address, kvk: b.kvk, btw: b.btw, returnAddress: b.returnAddress, domain: b.domain };
  const title = doc ? fill(doc.title, vars) : '';
  usePageMeta('/' + slug, title ? title + ' — ' + b.name : '', false, { description: doc ? fill(doc.lead, vars) : undefined });
  if (!doc) return <Navigate to="/" replace />;
  const docs = docsFor(lang);
  const updated = doc.updated ? new Date(doc.updated).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <ShopChrome>
      <div className="container info-wrap">
        <nav className="info-nav" aria-label={nlLang ? 'Informatie' : 'Information'}>
          {GROUPS.map(g => (
            <div key={g.id}>
              <h2>{nlLang ? g.nl : g.en}</h2>
              {g.slugs.map(s => <Link key={s} to={'/' + s} aria-current={s === slug ? 'page' : undefined} className={s === slug ? 'active' : ''}>{fill(docs[s].title, vars)}</Link>)}
            </div>
          ))}
        </nav>
        <article className="info-doc">
          <header>
            <h1>{title}</h1>
            <p className="info-lead">{fill(doc.lead, vars)}</p>
            {updated && <p className="info-updated">{nlLang ? 'Laatst bijgewerkt: ' : 'Last updated: '}{updated}</p>}
          </header>
          {doc.blocks.map((blk, i) => (
            <section key={i}>
              {blk.h && <h2>{fill(blk.h, vars)}</h2>}
              {blk.p?.map((t, j) => <p key={j}><Rich text={t} vars={vars} /></p>)}
              {blk.ul && <ul>{blk.ul.map((t, j) => <li key={j}><Rich text={t} vars={vars} /></li>)}</ul>}
              {blk.special && <Special kind={blk.special} vars={vars} nlLang={nlLang} />}
            </section>
          ))}
          {slug !== 'contact' && (
            <aside className="info-help">
              <div><strong>{nlLang ? 'Staat uw vraag er niet bij?' : 'Can\'t find your answer?'}</strong><span>{nlLang ? 'Wij reageren op werkdagen binnen 24 uur.' : 'We reply within 24 hours on working days.'}</span></div>
              <Link to="/contact" className="btn btn-outline btn-sm">{nlLang ? 'Contact opnemen' : 'Contact us'}</Link>
            </aside>
          )}
        </article>
      </div>
    </ShopChrome>
  );
}
