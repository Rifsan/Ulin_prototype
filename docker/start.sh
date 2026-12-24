#!/usr/bin/env sh
set -e

mkdir -p database storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache
touch database/database.sqlite

if [ -z "${APP_KEY:-}" ]; then
  php artisan key:generate --force
fi

php artisan migrate --force

COUNT=$(php -r "require 'vendor/autoload.php'; \$app=require 'bootstrap/app.php'; \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo App\Models\EmergencyRequest::count();")
if [ "${COUNT:-0}" = "0" ]; then
  php artisan db:seed --force
fi

exec php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"
