const statusText = document.querySelector("#service-status");
const pulse = document.querySelector(".pulse");
const runtimeList = document.querySelector("#runtime-list");
const uptime = document.querySelector("#uptime");

function formatRuntime(info) {
  return `
    <div><dt>Environment</dt><dd>${info.environment}</dd></div>
    <div><dt>Node</dt><dd>${info.nodeVersion}</dd></div>
    <div><dt>Host</dt><dd>${info.hostname}</dd></div>
  `;
}

async function refresh() {
  try {
    const [healthResponse, infoResponse] = await Promise.all([
      fetch("/health", { cache: "no-store" }),
      fetch("/api/info", { cache: "no-store" })
    ]);

    if (!healthResponse.ok || !infoResponse.ok) {
      throw new Error("Service check failed");
    }

    const health = await healthResponse.json();
    const info = await infoResponse.json();

    statusText.textContent = "Healthy";
    pulse.classList.add("ok");
    runtimeList.innerHTML = formatRuntime(info);
    uptime.textContent = health.uptimeSeconds.toLocaleString();
  } catch {
    statusText.textContent = "Unavailable";
    pulse.classList.remove("ok");
  }
}

refresh();
setInterval(refresh, 5000);
