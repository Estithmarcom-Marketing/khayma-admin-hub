# syntax=docker/dockerfile:1.7
# ============================================================
# Khayma API — Laravel 12 / PHP 8.4 (php-fpm + queue + scheduler via supervisord)
# ============================================================
FROM php:8.4-fpm-alpine

# ---- System packages + PHP extensions ----
# gd/zip/exif: mpdf, phpspreadsheet, medialibrary | bcmath: money math | pcntl: queue signals
RUN apk add --no-cache \
        bash supervisor tzdata \
        freetype libjpeg-turbo libpng libwebp libzip icu-libs \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS freetype-dev libjpeg-turbo-dev libpng-dev libwebp-dev libzip-dev icu-dev linux-headers \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" \
        pdo_mysql gd zip exif bcmath pcntl intl opcache \
    && apk del .build-deps \
    && rm -rf /tmp/* /var/cache/apk/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
ENV COMPOSER_ALLOW_SUPERUSER=1

COPY docker/php.ini /usr/local/etc/php/conf.d/zz-khayma.ini
COPY docker/supervisord.conf /etc/supervisord.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

WORKDIR /var/www/html

# ---- Dependencies first (better layer caching) ----
COPY composer.json composer.lock ./
RUN --mount=type=cache,target=/root/.composer/cache \
    composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --no-progress

# ---- Application code ----
COPY . .
RUN composer dump-autoload --optimize --no-dev --no-interaction \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 9000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
