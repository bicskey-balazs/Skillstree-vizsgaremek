docker compose exec app composer require dedoc/scramble
docker compose exec app composer i
docker compose exec app php artisan migrate:fresh --seed
docker compose exec app bash
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache