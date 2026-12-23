(() => {
  const owner = "kenhzgz";
  const repository = "el-cuadre-descargas";
  const api = `https://api.github.com/repos/${owner}/${repository}/releases/latest`;
  const downloadButton = document.getElementById("download-button");
  const releaseStatus = document.getElementById("release-status");
  const releaseVersion = document.getElementById("release-version");
  const releaseTitle = document.getElementById("release-title");
  const releaseDate = document.getElementById("release-date");
  const releaseNotes = document.getElementById("release-notes");
  const releaseLink = document.getElementById("release-link");
  document.getElementById("year").textContent = new Date().getFullYear();

  const dateFormat = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" });
  const cleanText = (value) => String(value || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

  async function loadLatestRelease() {
    try {
      const response = await fetch(api, { headers: { Accept: "application/vnd.github+json" } });
      if (response.status === 404) throw new Error("no-release");
      if (!response.ok) throw new Error("github-response");
      const release = await response.json();
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const apk = assets.find(asset => asset.name && asset.name.toLowerCase().endsWith(".apk"));

      const version = cleanText(release.tag_name || release.name || "Última versión");
      releaseVersion.textContent = version;
      releaseTitle.textContent = cleanText(release.name || `El Cuadre ${version}`);
      releaseDate.textContent = release.published_at
        ? `Publicado el ${dateFormat.format(new Date(release.published_at))}`
        : "Publicación oficial en GitHub";
      releaseNotes.textContent = cleanText(release.body || "Esta publicación no incluye notas de versión.");
      releaseLink.href = release.html_url || `https://github.com/${owner}/${repository}/releases`;
      releaseStatus.textContent = apk ? `${version} · APK listo para descargar` : `${version} · Consulta los archivos de la publicación`;

      if (apk && apk.browser_download_url) {
        downloadButton.href = apk.browser_download_url;
        downloadButton.textContent = "Descargar " + version + " ↓";
        downloadButton.setAttribute("download", apk.name);
        downloadButton.classList.remove("button-disabled");
        downloadButton.setAttribute("aria-label", `Descargar El Cuadre ${version}`);
      } else {
        downloadButton.href = releaseLink.href;
        downloadButton.textContent = "Ver archivos de la versión ↓";
      }
    } catch (error) {
      releaseVersion.textContent = "Próximamente";
      releaseTitle.textContent = "La próxima versión aparecerá aquí";
      if (error.message === "no-release") {
        releaseStatus.textContent = "Todavía no hay versiones publicadas.";
        releaseDate.textContent = "La descarga directa estará disponible cuando se publique el primer APK en GitHub Releases.";
        releaseNotes.textContent = "Estamos preparando las descargas oficiales de El Cuadre.";
      } else {
        releaseStatus.textContent = "No se pudo consultar GitHub en este momento.";
        releaseDate.textContent = "Puedes visitar la página de publicaciones para consultar las versiones disponibles.";
        releaseNotes.textContent = "Comprueba tu conexión e inténtalo de nuevo.";
      }
      downloadButton.href = `https://github.com/${owner}/${repository}/releases`;
      downloadButton.textContent = "Consultar publicaciones ↓";
    }
  }
  loadLatestRelease();
})();