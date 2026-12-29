const viewer = document.getElementById("md-viewer");
const content = document.getElementById("md-content");
const titleBadge = document.getElementById("md-title");
const closeBtn = document.getElementById("close-md");

async function loadMarkdown(filePath, label) {
  viewer.classList.remove("hidden");
  titleBadge.textContent = label || filePath;
  content.innerHTML = "<p>Загружаю...</p>";

  try {
    const res = await fetch(filePath);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const md = await res.text();
    content.innerHTML = marked.parse(md);
    viewer.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    content.innerHTML = `<p>Не удалось загрузить <code>${filePath}</code> (${err.message}). Запусти локальный сервер вроде <code>python3 -m http.server</code> или проверь наличие файла.</p>`;
  }
}

for (const btn of document.querySelectorAll(".project-pill[data-md]")) {
  btn.addEventListener("click", () => {
    const file = btn.getAttribute("data-md");
    loadMarkdown(file, btn.textContent.trim());
  });
}

closeBtn.addEventListener("click", () => {
  viewer.classList.add("hidden");
  content.innerHTML = "";
});
