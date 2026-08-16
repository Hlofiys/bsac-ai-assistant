#!/usr/bin/env sh

# Generates a Caddy-compatible bcrypt password hash.
# Uses Podman if available, otherwise falls back to Docker.

if [ -z "$1" ]; then
  echo "Usage: ./scripts/generate-caddy-password.sh 'YOUR_PASSWORD'"
  exit 1
fi

if command -v podman >/dev/null 2>&1; then
  podman run --rm -it docker.io/library/caddy:2-alpine caddy hash-password --plaintext "$1"
  exit $?
fi

if command -v docker >/dev/null 2>&1; then
  docker run --rm -it docker.io/library/caddy:2-alpine caddy hash-password --plaintext "$1"
  exit $?
fi

echo "Error: neither podman nor docker was found on this system."
exit 1