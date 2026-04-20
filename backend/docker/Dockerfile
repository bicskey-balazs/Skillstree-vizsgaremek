FROM php:8.4-apache

ENV APP_ENV=local
# Only for testing
ENV APP_DEBUG=true
ENV APP_URL=http://localhost
ENV POSTGRES_PASSWORD=postgres
ENV APACHE_DOCUMENT_ROOT /var/www/html/public

RUN apt-get update && apt-get install -y \
    git zip unzip libpq-dev libonig-dev libxml2-dev libzip-dev

RUN docker-php-ext-install pdo pdo_pgsql mbstring bcmath xml zip

RUN a2enmod rewrite

RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' \
    /etc/apache2/sites-available/*.conf \
    /etc/apache2/apache2.conf \
    /etc/apache2/conf-available/*.conf

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY . .

RUN composer install
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
RUN chown -R www-data:www-data storage bootstrap/cache

# docker compose exec app php artisan migrate:fresh --seed
# docker compose exec app bash
# permission-ök
# chown -R www-data:www-data storage bootstrap/cache
# chmod -R 775 storage bootstrap/cache
# !! .env: DB_HOST=db és DB_DATABASE=skillstree
