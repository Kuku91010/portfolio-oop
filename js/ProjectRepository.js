import { Project } from "./Project.js";

export class ProjectRepository {
  #projects = [];

  add(project) {
    if (!(project instanceof Project)) {
      throw new Error("[Rule Violation] Project 인스턴스만 저장소에 등록할 수 있습니다.");
    }
    const isDuplicate = this.#projects.some((p) => p.title === project.title);
    if (isDuplicate) {
      throw new Error(`[Rule Violation] 이미 등록된 프로젝트 제목입니다: ${project.title}`);
    }
    this.#projects.push(project);
  }

  getAll() {
    return [...this.#projects]; // 원본 배열 보호를 위한 방어적 복사
  }

  query(filterState) {
    const filtered = this.#projects.filter(
      (project) =>
        project.matchesCategory(filterState.category) &&
        project.matchesKeyword(filterState.keyword)
    );

    // 원본 순서를 해치지 않도록 복사본 정렬
    return [...filtered].sort((a, b) => {
      if (filterState.sortOrder === "asc") {
        return a.startDate.localeCompare(b.startDate);
      }
      return b.startDate.localeCompare(a.startDate);
    });
  }
}

