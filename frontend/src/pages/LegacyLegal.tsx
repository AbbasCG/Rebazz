import { Navigate, useLocation } from 'react-router-dom';

/** Oude adres /juridisch#onderdeel: stuurt (ook oude links in e-mails en zoekmachines) door naar de aparte pagina. */
const MAP: Record<string, string> = { voorwaarden: '/voorwaarden', privacy: '/privacy', cookies: '/cookies', verzending: '/verzending', retour: '/retourneren', herroeping: '/herroeping', contact: '/contact' };

export default function LegacyLegal() {
  const { hash } = useLocation();
  return <Navigate to={MAP[hash.replace('#', '')] ?? '/voorwaarden'} replace />;
}
