#!/usr/bin/env bash
# Rebazz: automatische uitrol. Staat op de server als /usr/local/sbin/rebazz-deploy en wordt ALLEEN aangeroepen door de GitHub-actie,
# via een SSH-sleutel die in /root/.ssh/authorized_keys is vastgezet op dit script (command="...", geen pty, geen port-forwarding).
#
# Aanroep (door de actie):   tar czf - backend | ssh <sleutel> root@server <40-teken commit-sha>
#   - het argument komt binnen als SSH_ORIGINAL_COMMAND en moet een commit-sha zijn (niets anders wordt uitgevoerd);
#   - stdin is een tar.gz met backend/ (inclusief vendor/ en public/app/, zonder .env en storage/), gebouwd door GitHub.
# Stappen: controleren -> database-back-up -> onderhoudsmodus -> code vervangen (.env en storage blijven) -> migreren -> caches -> online ->
#          gezondheidscontrole; bij falen automatisch terug naar de vorige versie (migraties worden niet teruggedraaid).
set -euo pipefail

APP=/var/www/rebazz
LIVE="$APP/backend"
REL=/var/www/rebazz-releases
LOG=/var/log/rebazz-deploy.log
HOST_HEADER=rebazz.com
SHA="${SSH_ORIGINAL_COMMAND:-}"

log() { echo "[$(date '+%F %T')] $*" | tee -a "$LOG"; }
[[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || { echo "Ongeldige aanroep: verwacht een commit-sha." >&2; exit 2; }

exec 9>/var/lock/rebazz-deploy.lock
flock -n 9 || { echo "Er loopt al een uitrol." >&2; exit 3; }

TS="$(date +%Y%m%d-%H%M%S)"
NEW="$REL/$TS-${SHA:0:8}"
PREV="$REL/previous"
mkdir -p "$NEW" "$REL"
log "Start uitrol $SHA"

# 1. Pakket ontvangen (maximaal 300 MB) en controleren
head -c 300000000 | tar -xz -C "$NEW" --no-same-owner
for f in backend/artisan backend/vendor/autoload.php backend/public/app/index.html backend/composer.json; do
  [ -e "$NEW/$f" ] || { log "FOUT: $f ontbreekt in het pakket. Niets gewijzigd."; rm -rf "$NEW"; exit 4; }
done
if find "$NEW/backend" -maxdepth 1 -name '.env' | grep -q .; then log "FOUT: pakket bevat een .env. Afgebroken."; rm -rf "$NEW"; exit 4; fi
[ -f "$LIVE/.env" ] || { log "FOUT: $LIVE/.env bestaat niet."; rm -rf "$NEW"; exit 4; }

# 2. Back-up van de database vóór migraties + volledige kopie van de huidige code (voor terugdraaien)
mkdir -p /var/backups/rebazz && chmod 700 /var/backups/rebazz
DB="$(grep -E '^DB_DATABASE=' "$LIVE/.env" | head -1 | cut -d= -f2- | sed -E 's/[[:space:]]+#.*$//; s/^"//; s/"$//')"
sudo -u postgres pg_dump -Fc "$DB" > "/var/backups/rebazz/pre-deploy-$TS-${SHA:0:8}.dump"
rm -rf "$PREV"; mkdir -p "$PREV"
rsync -a --exclude=/.env --exclude=/storage/ "$LIVE/" "$PREV/"
log "Back-up gemaakt (database + vorige code)."

rollback() {
  log "FOUT: gezondheidscontrole mislukt. Terug naar de vorige versie."
  rsync -a --delete --exclude=/.env --exclude=/storage/ --exclude=/bootstrap/cache/ "$PREV/" "$LIVE/"
  chown -R rebazz:rebazz "$LIVE" 2>/dev/null || true
  chown root:rebazz "$LIVE/.env"; chmod 640 "$LIVE/.env"
  ( cd "$LIVE" && sudo -u rebazz php8.4 artisan config:cache >/dev/null 2>&1 && sudo -u rebazz php8.4 artisan route:cache >/dev/null 2>&1 && sudo -u rebazz php8.4 artisan view:cache >/dev/null 2>&1; sudo -u rebazz php8.4 artisan up >/dev/null 2>&1 ) || true
  systemctl reload php8.4-fpm || true
  log "Terugdraaien klaar (let op: database-migraties zijn niet teruggedraaid; back-up: /var/backups/rebazz/pre-deploy-$TS-${SHA:0:8}.dump)."
  exit 5
}

# 3. Onderhoudsmodus, code vervangen, migreren, caches
cd "$LIVE"
sudo -u rebazz php8.4 artisan down --retry=15 >/dev/null 2>&1 || true
rsync -a --delete --exclude=/.env --exclude=/storage/ --exclude=/bootstrap/cache/ "$NEW/backend/" "$LIVE/"
chown -R rebazz:rebazz "$LIVE"
chown root:rebazz "$LIVE/.env"; chmod 640 "$LIVE/.env"

cd "$LIVE"
if ! sudo -u rebazz php8.4 artisan migrate --force; then log "FOUT: migratie mislukt."; rollback; fi
sudo -u rebazz php8.4 artisan config:cache >/dev/null
sudo -u rebazz php8.4 artisan route:cache >/dev/null
sudo -u rebazz php8.4 artisan event:cache >/dev/null
sudo -u rebazz php8.4 artisan view:cache >/dev/null
sudo -u rebazz php8.4 artisan cache:forget shop.catalog >/dev/null 2>&1 || true
sudo -u rebazz php8.4 artisan up >/dev/null
systemctl reload php8.4-fpm

# 4. Gezondheidscontrole (lokaal via https, zonder de buitenwereld; certificaat wordt hier niet gecontroleerd); opruimen
ok=1
for p in /up /api/catalog; do
  code="$(curl -sk -o /dev/null -m 20 -w '%{http_code}' --resolve "$HOST_HEADER:443:127.0.0.1" "https://$HOST_HEADER$p" || echo 000)"
  [ "$code" = 200 ] || { log "Controle $p -> $code"; ok=0; }
done
[ "$ok" = 1 ] || rollback

# Bewaar de laatste 3 uitgepakte pakketten
ls -1dt "$REL"/20* 2>/dev/null | tail -n +4 | xargs -r rm -rf
log "Uitrol geslaagd: $SHA"
