#!/bin/sh
# Brings the database up to the migrations in this image, then starts the site.
# Without a database the site still runs; it just records nothing.
if [ -n "$DATABASE_URL" ]; then
  # A failed migration is rolled back and reported, and the site starts anyway
  # on the schema it had: better to serve the site than to crash-loop.
  node prisma/migrate.mjs || echo "WARNING: migrations were NOT applied. Analytics may fail until it is fixed."
else
  echo "DATABASE_URL not set: analytics disabled."
fi
exec node server.js
