import { useState, type FormEvent } from 'react';
import { MButton, useToast } from '../../components/ui';
import { api } from '../../lib/api';
import type { StaffMe } from '../../lib/types';

export const ROLE_LABEL: Record<StaffMe['role'], string> = { owner: 'Eigenaar', manager: 'Manager', support: 'Klantenservice', marketing: 'Marketing' };

const group = (s: string) => s.replace(/(.{4})/g, '$1 ').trim();

/** Eigen account: profiel, tweestapsverificatie (authenticator-app + herstelcodes) en wachtwoord. Ook het scherm dat verplichte 2FA afdwingt (forced). */
export default function Account({ me, onMe, forced = false }: { me: StaffMe; onMe: (m: StaffMe) => void; forced?: boolean }) {
  const toast = useToast();
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [code, setCode] = useState('');
  const [codes, setCodes] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [mode, setMode] = useState<'' | 'disable' | 'recovery'>('');
  const [confirmPw, setConfirmPw] = useState('');
  const [confirmCode, setConfirmCode] = useState('');

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  };
  const start = () => run(async () => { setSetup(await api.admin.twoFactorSetup()); setCode(''); });
  const enable = (e: FormEvent) => { e.preventDefault(); void run(async () => { const r = await api.admin.twoFactorEnable(code.trim()); setCodes(r.recoveryCodes); setSetup(null); onMe(r); toast('Tweestapsverificatie staat aan'); }); };
  const confirm = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      if (mode === 'disable') { onMe(await api.admin.twoFactorDisable(confirmPw, confirmCode.trim())); toast('Tweestapsverificatie staat uit'); }
      else { const r = await api.admin.twoFactorRecovery(confirmPw, confirmCode.trim()); setCodes(r.recoveryCodes); onMe(r); toast('Nieuwe herstelcodes aangemaakt'); }
      setMode(''); setConfirmPw(''); setConfirmCode('');
    });
  };
  const changePw = (e: FormEvent) => { e.preventDefault(); void run(async () => { await api.admin.changePassword(cur, next); setCur(''); setNext(''); toast('Wachtwoord gewijzigd; andere sessies zijn uitgelogd'); }); };
  const download = () => {
    const url = URL.createObjectURL(new Blob(['Rebazz beheer: herstelcodes voor ' + me.email + '\nElke code werkt één keer.\n\n' + (codes ?? []).join('\n') + '\n'], { type: 'text/plain' }));
    const a = document.createElement('a'); a.href = url; a.download = 'rebazz-herstelcodes.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const tf = me.twoFactor;

  const twoFactor = (
    <div className="card">
      <div className="card-head">
        <div><h3>Tweestapsverificatie</h3><p>{tf.enabled ? 'Aan' + (tf.since ? ' sinds ' + new Date(tf.since).toLocaleDateString('nl-NL') : '') + ' · ' + tf.recoveryLeft + ' herstelcode(s) over' : 'Extra beveiliging bij het inloggen met een code uit een authenticator-app'}</p></div>
        <span className={'badge ' + (tf.enabled ? 'success' : 'warn')}>{tf.enabled ? 'Aan' : 'Uit'}</span>
      </div>
      <div className="card-body" style={{ display: 'grid', gap: 16, fontSize: 14 }}>
        {codes && (
          <div className="card" style={{ background: 'var(--surface-2)' }} role="status">
            <div className="card-body" style={{ display: 'grid', gap: 10 }}>
              <div><b>Bewaar deze herstelcodes nu veilig.</b> <span className="muted">Ze worden maar één keer getoond; elke code werkt één keer als u uw telefoon kwijt bent.</span></div>
              <pre style={{ margin: 0, fontSize: 15, lineHeight: 1.7, userSelect: 'all' }}>{codes.join('\n')}</pre>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-outline btn-sm" type="button" onClick={download}>Downloaden</button>
                <button className="btn btn-ghost btn-sm" type="button" onClick={() => setCodes(null)}>Ik heb ze bewaard</button>
              </div>
            </div>
          </div>
        )}

        {!tf.enabled && !setup && (
          <div style={{ display: 'grid', gap: 10, justifyItems: 'start' }}>
            <MButton className="btn btn-primary" onClick={() => void start()} disabled={busy}>Instellen</MButton>
            <p className="hint">Raakt u uw telefoon kwijt, dan kan de eigenaar 2FA voor u terugzetten; bewaar daarom ook de herstelcodes.</p>
          </div>
        )}

        {setup && (
          <form onSubmit={enable} style={{ display: 'grid', gap: 14 }}>
            <ol style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 8 }}>
              <li>Open een authenticator-app (Google Authenticator, Microsoft Authenticator, 1Password, Authy…).</li>
              <li>Kies <i>Account toevoegen → Sleutel handmatig invoeren</i> en typ deze sleutel (op een telefoon opent <a href={setup.uri}>deze link</a> de app):<br />
                <code style={{ fontSize: 16, letterSpacing: 1, userSelect: 'all' }}>{group(setup.secret)}</code></li>
              <li>Voer hieronder de code van 6 cijfers uit de app in.</li>
            </ol>
            <div className="field"><label htmlFor="tf-code">Code uit de app</label><input id="tf-code" className="input" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required value={code} onChange={e => setCode(e.target.value.replace(/[^\d ]/g, ''))} style={{ maxWidth: 220 }} /></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <MButton className="btn btn-primary" type="submit" disabled={busy || code.replace(/\s/g, '').length !== 6}>Bevestigen en inschakelen</MButton>
              <button className="btn btn-ghost" type="button" onClick={() => setSetup(null)}>Annuleren</button>
            </div>
          </form>
        )}

        {tf.enabled && !mode && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" type="button" onClick={() => setMode('recovery')}>Nieuwe herstelcodes</button>
            {!me.require2fa && <button className="btn btn-outline" type="button" onClick={() => setMode('disable')}>Uitzetten</button>}
          </div>
        )}
        {mode && (
          <form onSubmit={confirm} style={{ display: 'grid', gap: 14 }}>
            <p className="muted">{mode === 'disable' ? 'Bevestig met uw wachtwoord en een code om tweestapsverificatie uit te zetten.' : 'Bevestig met uw wachtwoord en een code; de oude herstelcodes vervallen.'}</p>
            <div className="form-grid">
              <div className="field"><label htmlFor="tf-pw">Wachtwoord</label><input id="tf-pw" className="input" type="password" autoComplete="current-password" required value={confirmPw} onChange={e => setConfirmPw(e.target.value)} /></div>
              <div className="field"><label htmlFor="tf-c2">Code uit de app (of herstelcode)</label><input id="tf-c2" className="input" autoComplete="one-time-code" required value={confirmCode} onChange={e => setConfirmCode(e.target.value)} /></div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <MButton className="btn btn-primary" type="submit" disabled={busy}>Bevestigen</MButton>
              <button className="btn btn-ghost" type="button" onClick={() => setMode('')}>Annuleren</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  const profile = (
    <div className="card">
      <div className="card-head"><div><h3>Profiel</h3><p>Zo bent u ingelogd in het beheer</p></div></div>
      <div className="card-body">
        <div className="kv">
          <span>Naam</span><b>{me.name}</b>
          <span>E-mail</span><b>{me.email}</b>
          <span>Rol</span><span><span className="badge plain">{ROLE_LABEL[me.role]}</span></span>
          <span>2FA</span><span><span className={'badge ' + (tf.enabled ? 'success' : 'warn')}>{tf.enabled ? 'Aan' : 'Uit'}</span></span>
        </div>
      </div>
    </div>
  );

  const password = (
    <div className="card">
      <div className="card-head"><div><h3>Wachtwoord wijzigen</h3><p>{me.breakGlass ? 'Eigenaarswachtwoord' : 'Minimaal 12 tekens; andere sessies worden uitgelogd'}</p></div></div>
      <div className="card-body">
        {me.breakGlass ? (
          <p className="muted" style={{ fontSize: 13.5 }}>Het wachtwoord van de eigenaar wijzigt u op de server via <code>ADMIN_PASSWORD</code> in het .env-bestand (met <code>rebazz-setenv ADMIN_PASSWORD</code>).</p>
        ) : (
          <form onSubmit={changePw} style={{ display: 'grid', gap: 14 }}>
            <div className="field"><label htmlFor="pw-cur">Huidig wachtwoord</label><input id="pw-cur" className="input" type="password" autoComplete="current-password" required value={cur} onChange={e => setCur(e.target.value)} /></div>
            <div className="field"><label htmlFor="pw-new">Nieuw wachtwoord</label><input id="pw-new" className="input" type="password" autoComplete="new-password" minLength={12} required value={next} onChange={e => setNext(e.target.value)} /></div>
            <div><MButton className="btn btn-primary" type="submit" disabled={busy || next.length < 12 || !cur}>Wijzigen</MButton></div>
          </form>
        )}
      </div>
    </div>
  );

  if (forced) {
    return (
      <div className="stack-20">
        <p className="badge warn plain" style={{ height: 'auto', padding: '12px 16px', whiteSpace: 'normal' }} role="alert">Voor dit beheer is tweestapsverificatie verplicht. Stel het eerst in om verder te gaan.</p>
        {twoFactor}
        {profile}
      </div>
    );
  }
  return (
    <>
      <div className="page-intro"><p>Uw eigen account: beveilig het met tweestapsverificatie en wijzig uw wachtwoord.</p></div>
      <div className="grid-main top">
        {twoFactor}
        <div className="stack-20">{profile}{password}</div>
      </div>
    </>
  );
}
