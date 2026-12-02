/**
 * Generates the Content Security Policy (CSP) string based on the environment.
 * @param {boolean} isDev - Whether the environment is development.
 * @param {string} [apiUrl] - The API URL to allow connections to.
 * @returns {string} The CSP string.
 */
export function getCsp(isDev, apiUrl) {
  const apiOrigin = apiUrl ? new URL(apiUrl).origin : "";
  const connectSrc = `connect-src 'self' ${apiOrigin}${
    isDev ? " http://localhost:8080 ws://localhost:*" : ""
  }`;
  // Uploaded images (partner logos, user photos) are served by the API. In
  // production that is https and `https:` covers it; the local API is plain
  // http, so dev allows it explicitly and skips upgrade-insecure-requests,
  // which would rewrite those requests to https://localhost and break them.
  const imgSrc = `img-src 'self' data: blob: https:${isDev ? " http://localhost:8080" : ""}`;
  const upgrade = isDev ? "" : " upgrade-insecure-requests;";
  return `default-src 'self'; script-src 'self' 'unsafe-inline'${
    isDev ? " 'unsafe-eval'" : ""
  }; style-src 'self' 'unsafe-inline'; ${imgSrc}; font-src 'self' data:; ${connectSrc}; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self';${upgrade}`;
}
