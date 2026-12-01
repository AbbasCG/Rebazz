# Automatisch uitrollen (GitHub Actions → productieserver)

## Hoe het werkt
1. Een pull request wordt gemerged in `main`.
2. De workflow **CI** draait op `main` (backendtests, lint en build).
3. Alleen als CI slaagt start **Deploy** (`.github/workflows/deploy.yml`): GitHub bouwt een pakket (`composer install --no-dev`, frontend-build) en stuurt dat via SSH naar de server.
4. Op de server voert `/usr/local/sbin/rebazz-deploy` (bron: `deploy/rebazz-deploy.sh`) uit: controle van het pakket → back-up van de database en de vorige code → onderhoudsmodus → code vervangen (`.env` en `storage/` blijven) → `migrate --force` → caches → online → gezondheidscontrole op `/up` en `/api/catalog`.
5. Mislukt iets (ook een migratie), dan zet het script automatisch de vorige code terug. **Databasemigraties worden niet teruggedraaid**; gebruik zo nodig de back-up `/var/backups/rebazz/pre-deploy-*.dump`.

## Veiligheid
- De SSH-sleutel van GitHub kan op de server **alleen dit ene script** starten (`command="…"`, geen shell, geen port-forwarding) en het script accepteert alleen een commit-sha als argument.
- De secrets (`DEPLOY_SSH_KEY`, `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS`) staan alleen in de GitHub-omgeving **production**, die uitrollen alleen vanaf `main` toestaat. Pull requests kunnen ze niet lezen. De host-sleutel van de server staat vast (`StrictHostKeyChecking=yes`).
- Het pakket bevat nooit een `.env`; geheimen blijven op de server (`/var/www/rebazz/backend/.env`, aanpassen met `rebazz-setenv`).

## Handmatig opnieuw uitrollen
GitHub → Actions → **Deploy** → *Run workflow* (kiest `main`).

## Uitschakelen / noodstop
- Tijdelijk: Actions → Deploy → `⋯` → *Disable workflow*.
- Volledig: verwijder op de server de regel met `rebazz-github-actions` uit `/root/.ssh/authorized_keys`.

## Sleutel vervangen (bijv. na verdenking van lekken)
1. `ssh-keygen -t ed25519 -N "" -C rebazz-github-actions -f deploy_key`
2. Vervang op de server de oude regel in `/root/.ssh/authorized_keys` door:
   `command="/usr/local/sbin/rebazz-deploy",no-port-forwarding,no-X11-forwarding,no-agent-forwarding,no-pty <inhoud deploy_key.pub>`
3. `gh secret set DEPLOY_SSH_KEY --env production < deploy_key`, verwijder daarna `deploy_key` lokaal.

## Het serverscript zelf bijwerken
Het script staat op de server en wordt niet door de uitrol vervangen. Na een wijziging in `deploy/rebazz-deploy.sh`:
`scp deploy/rebazz-deploy.sh root@<server>:/tmp/ && ssh root@<server> 'install -m 750 /tmp/rebazz-deploy.sh /usr/local/sbin/rebazz-deploy'`

## Eerste uitrol / volgorde van mergen
De server draait nu al de code van PR #1 (betaalstatus). Merge daarom **eerst PR #1** en daarna deze PR, zodat de eerste automatische uitrol die wijziging niet terugdraait.
