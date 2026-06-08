// utils/setPageMeta.js
export function setPageMeta(title, faviconPath = null) {
  document.title = title;

  if (faviconPath) {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = faviconPath;
  }
}
