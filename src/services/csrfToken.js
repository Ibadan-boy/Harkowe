// csrf.js
let cachedCsrfToken = null;

export async function getCsrfToken() {
  // Return the cached token if we already fetched it
  if (cachedCsrfToken) {
    return cachedCsrfToken;
  }

  const response = await fetch("http://localhost:3000/csrf_token", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Could not retrieve CSRF token");
  }

  const data = await response.json();
  cachedCsrfToken = data.csrf_token;

  return cachedCsrfToken;
}

// Synchronous getter to read the already-fetched token without calling the API again
export function getStoredCsrfToken() {
  return cachedCsrfToken;
}

// Optional: call this if you need to update the token after login or clear it on logout
export function setCsrfToken(token) {
  cachedCsrfToken = token;
}