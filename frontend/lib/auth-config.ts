export const authConfig = {
  keycloakUrl: process.env.NEXT_PUBLIC_KEYCLOAK_URL ?? "http://localhost:8081",
  realm: process.env.NEXT_PUBLIC_KEYCLOAK_REALM ?? "hospital",
  clientId: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID ?? "hospital-web",
};

export const tokenUrl = `${authConfig.keycloakUrl}/realms/${authConfig.realm}/protocol/openid-connect/token`;
export const logoutUrl = `${authConfig.keycloakUrl}/realms/${authConfig.realm}/protocol/openid-connect/logout`;
