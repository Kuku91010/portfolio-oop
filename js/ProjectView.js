export class ProjectView {
  #gridEl;
  #countEl;
  #filterBtns;
  #searchInput;
  #sortSelect;

  constructor({ gridSelector, countSelector, filterBtnSelector, searchSelector, sortSelector }) {
    this.#gridEl = document.querySelector(gridSelector);
    this.#countEl = document.querySelector(countSelector);
    this.#filterBtns = document.querySelectorAll(filterBtnSelector);
    this.#searchInput = document.querySelector(searchSelector);
    this.#sortSelect = document.querySelector(sortSelector);
  }

  render(projects, filterState) {
    this.#countEl.textContent = projects.length;
    this.#syncControls(filterState);

    if (projects.length === 0) {
      this.#gridEl.innerHTML = `
        <div class="empty-state">
          <p>조건에 일치하는 프로젝트가 없습니다. 필터나 검색어를 초기화해 보세요.</p>
        </div>
      `;
      return;
    }

    this.#gridEl.innerHTML = projects
      .map(
        (project) => `
        <article class="card" data-category="${this.#escapeHTML(project.category)}">
          <div class="card-meta">${this.#escapeHTML(project.periodText)} · ${this.#escapeHTML(project.category.toUpperCase())}</div>
          <h3>${this.#escapeHTML(project.title)}</h3>
          <p>${this.#escapeHTML(project.description)}</p>
          <div class="tags">
            ${project.tags.map((tag) => `<span class="tag">${this.#escapeHTML(tag)}</span>`).join("")}
          </div>
        </article>
      `
      )
      .join("");
  }

  #escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  #syncControls(filterState) {
    this.#filterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filterState.category);
    });
    if (this.#searchInput.value.trim() !== filterState.keyword) {
      this.#searchInput.value = filterState.keyword;
    }
    this.#sortSelect.value = filterState.sortOrder;
  }
}

