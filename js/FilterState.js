export class FilterState {
  static VALID_CATEGORIES = ["all", "ai", "web", "embedded"];
  static VALID_SORTS = ["desc", "asc"];

  #category = "all";
  #keyword = "";
  #sortOrder = "desc";

  get category() { return this.#category; }
  get keyword() { return this.#keyword; }
  get sortOrder() { return this.#sortOrder; }

  setCategory(newCategory) {
    if (!FilterState.VALID_CATEGORIES.includes(newCategory)) {
      return false; // 잘못된 요청 거부 → 기존 유효 상태 유지
    }
    this.#category = newCategory;
    return true;
  }

  setKeyword(newKeyword) {
    this.#keyword = typeof newKeyword === "string" ? newKeyword.trim() : "";
  }

  setSortOrder(newOrder) {
    if (!FilterState.VALID_SORTS.includes(newOrder)) {
      return false; // 잘못된 정렬 기준 거부 → 기존 상태 유지
    }
    this.#sortOrder = newOrder;
    return true;
  }

  reset() {
    this.#category = "all";
    this.#keyword = "";
    this.#sortOrder = "desc";
  }
}

