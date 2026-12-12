export class Project {
  static ALLOWED_CATEGORIES = ["ai", "web", "embedded"];

  #title;
  #category;
  #description;
  #startDate;
  #endDate;
  #tags;

  constructor({ title, category, description, startDate, endDate, tags = [] }) {
    this.#validate({ title, category, description, startDate, endDate, tags });

    this.#title = title.trim();
    this.#category = category;
    this.#description = description.trim();
    this.#startDate = startDate;
    this.#endDate = endDate;
    this.#tags = [...tags]; // 방어적 복사
  }

  #validate({ title, category, description, startDate, endDate, tags }) {
    if (!title || typeof title !== "string" || title.trim() === "") {
      throw new Error("[Rule Violation] 프로젝트 제목은 비어 있을 수 없습니다.");
    }
    if (!description || typeof description !== "string" || description.trim() === "") {
      throw new Error("[Rule Violation] 프로젝트 설명은 필수입니다.");
    }
    if (!Project.ALLOWED_CATEGORIES.includes(category)) {
      throw new Error(`[Rule Violation] 허용되지 않은 카테고리입니다: ${category}`);
    }
    const validMonth = /^\d{4}-(0[1-9]|1[0-2])$/;
    if (!validMonth.test(startDate) || !validMonth.test(endDate)) {
      throw new Error("[Rule Violation] 날짜 형식은 YYYY-MM 이어야 합니다.");
    }
    if (startDate > endDate) {
      throw new Error(`[Rule Violation] 종료일(${endDate})이 시작일(${startDate})보다 빠를 수 없습니다.`);
    }
    if (!Array.isArray(tags) || tags.length === 0 || tags.some((tag) => typeof tag !== "string" || tag.trim() === "")) {
      throw new Error("[Rule Violation] 최소 1개 이상의 기술 태그가 필요합니다.");
    }
  }

  // 캡슐화된 Getter
  get title() { return this.#title; }
  get category() { return this.#category; }
  get description() { return this.#description; }
  get startDate() { return this.#startDate; }
  get endDate() { return this.#endDate; }
  get tags() { return [...this.#tags]; }
  get periodText() { return `${this.#startDate} ~ ${this.#endDate}`; }

  // 객체 스스로 자신의 조건 부합 여부를 판단하는 동작
  matchesCategory(category) {
    return category === "all" || this.#category === category;
  }

  matchesKeyword(keyword) {
    if (!keyword) return true;
    const q = keyword.toLowerCase();
    return (
      this.#title.toLowerCase().includes(q) ||
      this.#description.toLowerCase().includes(q) ||
      this.#tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }
}

