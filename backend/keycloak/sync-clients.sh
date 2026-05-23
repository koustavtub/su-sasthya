#!/usr/bin/env bash
# Ensures OIDC clients from realm-hospital.json exist (import only runs on first boot).
set -euo pipefail

KEYCLOAK_URL="${KEYCLOAK_URL:-http://localhost:8081}"
REALM="${KEYCLOAK_REALM:-hospital}"
ADMIN_USER="${KC_BOOTSTRAP_ADMIN_USERNAME:-admin}"
ADMIN_PASS="${KC_BOOTSTRAP_ADMIN_PASSWORD:-admin}"

echo "Waiting for Keycloak at ${KEYCLOAK_URL}..."
for _ in $(seq 1 60); do
  if curl -fsS "${KEYCLOAK_URL}/realms/${REALM}/.well-known/openid-configuration" >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

ADMIN_TOKEN="$(
  curl -fsS -X POST "${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token" \
    -d "client_id=admin-cli" \
    -d "username=${ADMIN_USER}" \
    -d "password=${ADMIN_PASS}" \
    -d "grant_type=password" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])'
)"

existing="$(
  curl -fsS "${KEYCLOAK_URL}/admin/realms/${REALM}/clients?clientId=hospital-web" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}"
)"

if [ "$(python3 -c 'import json,sys; print(len(json.load(sys.stdin)))' <<<"${existing}")" -gt 0 ]; then
  echo "Keycloak client hospital-web already exists."
  exit 0
fi

echo "Creating missing Keycloak client hospital-web..."
curl -fsS -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/clients" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": "hospital-web",
    "name": "Hospital Web App",
    "enabled": true,
    "publicClient": true,
    "directAccessGrantsEnabled": true,
    "standardFlowEnabled": true,
    "implicitFlowEnabled": false,
    "redirectUris": ["http://localhost:3000/*", "http://127.0.0.1:3000/*"],
    "webOrigins": ["http://localhost:3000", "http://127.0.0.1:3000", "+"],
    "protocol": "openid-connect",
    "attributes": {
      "post.logout.redirect.uris": "http://localhost:3000/login"
    }
  }' >/dev/null

echo "Created hospital-web client."
