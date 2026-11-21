#!/bin/bash
set -e
cd /var/www/html

as_www() { su -s /bin/bash www-data -c "$1"; }

echo "[entrypoint] Preparing storage (persistent volume may be empty on first run)..."
mkdir -p storage/framework/{cache,sessions,views} storage/logs storage/app/public storage/app/private bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

echo "[entrypoint] Syncing public/ to shared volume for nginx..."
if [ -d /srv/public ]; then
  cp -a /var/www/html/public/. /srv/public/
fi

echo "[entrypoint] Clearing stale caches + package discovery..."
rm -f bootstrap/cache/config.php bootstrap/cache/routes-*.php bootstrap/cache/events.php
as_www "php artisan package:discover --ansi"

echo "[entrypoint] Running migrations..."
as_www "php artisan migrate --force"

echo "[entrypoint] storage:link..."
as_www "php artisan storage:link --force" || true

echo "[entrypoint] Caching config / events / views..."
# NOTE: route:cache intentionally skipped — duplicate route names
# (webhooks.tabby / webhooks.tamara / webhooks.myfatoorah in website.php + application.php)
as_www "php artisan config:cache"
as_www "php artisan event:cache"
as_www "php artisan view:cache"

echo "[entrypoint] Starting supervisord (php-fpm + queue + scheduler)..."
exec /usr/bin/supervisord -c /etc/supervisord.conf
