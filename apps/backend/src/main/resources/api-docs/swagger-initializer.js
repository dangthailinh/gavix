"use strict";

async function gavixSwaggerRequest(request) {
  const url = new URL(request.url, window.location.origin);
  if (url.origin !== window.location.origin) {
    throw new Error("Swagger requests must stay on the GAVIX origin.");
  }
  request.credentials = "same-origin";
  const method = (request.method || "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    if (!url.pathname.startsWith("/api/v1/")) {
      throw new Error("Only GAVIX API mutations are supported.");
    }
    // Login/logout rotate the session. Fetch a fresh masked token for every mutation.
    const response = await fetch("/api/v1/auth/csrf", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Cannot obtain a CSRF token. Retry after checking the backend.");
    const csrf = await response.json();
    if (csrf.headerName !== "X-CSRF-TOKEN" || typeof csrf.token !== "string" || !csrf.token) {
      throw new Error("Invalid CSRF response.");
    }
    request.headers = request.headers || {};
    // Replace even a differently-cased header entered manually in Try it out.
    for (const name of Object.keys(request.headers)) {
      if (["x-csrf-token", "origin"].includes(name.toLowerCase())) delete request.headers[name];
    }
    request.headers[csrf.headerName] = csrf.token;
  }
  return request;
}

function gavixSwaggerHeaders() {
  const { specSelectors, specActions } = window.ui;
  const spec = specSelectors.specJson().toJS();
  // Satisfy Swagger's required-header validation before the interceptor runs.
  // The browser supplies Origin; the interceptor replaces the CSRF placeholder.
  for (const [path, item] of Object.entries(spec.paths || {})) {
    for (const method of ["post", "put", "patch", "delete"]) {
      if (!item[method]) continue;
      for (const entry of [...(item.parameters || []), ...(item[method].parameters || [])]) {
        const parameter = entry.$ref?.startsWith("#/components/parameters/")
          ? spec.components?.parameters?.[entry.$ref.split("/").pop()]
          : entry;
        if (parameter?.in !== "header") continue;
        const value = parameter.name === "Origin" ? window.location.origin
          : parameter.name === "X-CSRF-TOKEN" ? "automatically-generated-before-request" : null;
        if (value !== null) specActions.changeParam([path, method], parameter.name, "header", value);
      }
    }
  }
}

window.ui = SwaggerUIBundle({
  url: "/v3/api-docs.yaml",
  dom_id: "#swagger-ui",
  deepLinking: true,
  displayRequestDuration: true,
  filter: true,
  presets: [SwaggerUIBundle.presets.apis],
  layout: "BaseLayout",
  queryConfigEnabled: false,
  validatorUrl: null,
  persistAuthorization: false,
  requestInterceptor: gavixSwaggerRequest,
  onComplete: gavixSwaggerHeaders,
  // Avoid rendering the injected CSRF token in generated curl snippets.
  showMutatedRequest: false,
});
