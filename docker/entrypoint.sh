#!/bin/sh
set -eu

if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
    database_path="${DB_DATABASE:-/var/www/html/storage/app/database.sqlite}"
    mkdir -p "$(dirname "$database_path")"
    touch "$database_path"
    chown www-data:www-data "$database_path" "$(dirname "$database_path")"
    su-exec www-data php artisan migrate --force
fi

exec "$@"
