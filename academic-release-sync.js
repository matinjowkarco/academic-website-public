(() => {
  "use strict";

  const meta = document.querySelector(
    'meta[name="academic-release"]'
  );

  if (!meta) return;

  const current = meta.content;
  const parameter = "_academic_release";

  let checking = false;
  let navigating = false;

  async function synchronize() {
    if (checking || navigating || document.hidden) return;
    checking = true;

    try {
      const response = await fetch("/academic-release.json", {
        cache: "no-store",
        credentials: "same-origin"
      });

      if (!response.ok) return;

      const data = await response.json();
      const latest = data.version;

      if (
        typeof latest !== "string" ||
        !/^[a-f0-9]{64}$/.test(latest)
      ) return;

      const url = new URL(location.href);

      if (latest === current) {
        if (url.searchParams.has(parameter)) {
          url.searchParams.delete(parameter);
          history.replaceState(history.state, "", url.href);
        }
        return;
      }

      // Prevent repeated reloads for the same release.
      if (url.searchParams.get(parameter) === latest) return;

      url.searchParams.set(parameter, latest);

      navigating = true;
      location.replace(url.href);

    } catch {
      // Keep the website usable when the network is unavailable.
    } finally {
      checking = false;
    }
  }

  window.addEventListener("pageshow", synchronize);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) synchronize();
  });

  synchronize();
})();