import { Project } from "./Project.js";
import { ProjectRepository } from "./ProjectRepository.js";
import { FilterState } from "./FilterState.js";
import { ProjectView } from "./ProjectView.js";

class PortfolioController {
  #repository;
  #filterState;
  #view;

  constructor(repository, filterState, view) {
    this.#repository = repository;
    this.#filterState = filterState;
    this.#view = view;
  }

  init() {
    this.#bindEvents();
    this.#updateView();
  }

  #bindEvents() {
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.#filterState.setCategory(btn.dataset.filter)) {
          this.#updateView();
        }
      });
    });

    document.getElementById("searchInput").addEventListener("input", (e) => {
      this.#filterState.setKeyword(e.target.value);
      this.#updateView();
    });

    document.getElementById("sortSelect").addEventListener("change", (e) => {
      if (this.#filterState.setSortOrder(e.target.value)) {
        this.#updateView();
      }
    });

    document.getElementById("resetBtn").addEventListener("click", () => {
      this.#filterState.reset();
      this.#updateView();
    });
  }

  #updateView() {
    const results = this.#repository.query(this.#filterState);
    this.#view.render(results, this.#filterState);
  }
}

// 1. 초기 프로젝트 데이터 구성 및 규칙 검증
const INITIAL_PROJECTS = [
  {
    title: "AI Stock News Summarizer",
    category: "ai",
    description: "금융 뉴스 크롤링 및 LLM 기반 핵심 요약·감성 분석 API 백엔드 구축 프로젝트",
    startDate: "2026-03",
    endDate: "2026-06",
    tags: ["Python", "FastAPI", "Gemini API"]
  },
  {
    title: "Campus Club Platform",
    category: "web",
    description: "교내 동아리 모집, 행정 관리 및 매칭을 위한 원스톱 웹 플랫폼 개발",
    startDate: "2026-11",
    endDate: "2026-12",
    tags: ["Web", "Full-Stack"]
  },
  {
    title: "Student Study Planner",
    category: "web",
    description: "학습 일정 및 과제를 직관적으로 관리할 수 있는 웹 플래너 애플리케이션",
    startDate: "2026-05",
    endDate: "2026-06",
    tags: ["Node.js", "JavaScript"]
  },
  {
    title: "STM32 & ARM Firmware",
    category: "embedded",
    description: "EXTI 하드웨어/소프트웨어 인터럽트 제어 및 ARM 어셈블리 기반 저수준 메모리 연산 실습",
    startDate: "2026-10",
    endDate: "2026-12",
    tags: ["C", "ARM", "Embedded"]
  }
];

const repository = new ProjectRepository();
INITIAL_PROJECTS.forEach((data) => {
  repository.add(new Project(data));
});

const filterState = new FilterState();
const view = new ProjectView({
  gridSelector: "#projectGrid",
  countSelector: "#projectCount",
  filterBtnSelector: ".filter-btn",
  searchSelector: "#searchInput",
  sortSelector: "#sortSelect"
});

const app = new PortfolioController(repository, filterState, view);
app.init();

// --- 기존 UI 부가 기능 유지 (타이핑, 테마 전환, 이메일 복사) ---
const phrases = [
  "Computer Science Undergraduate @ HUFS",
  "Aspiring Data & AI Engineer",
  "Backend & Embedded Systems Developer"
];
let phraseIdx = 0, charIdx = 0, isDeleting = false;
const typingEl = document.getElementById("typingText");

function typeLoop() {
  const current = phrases[phraseIdx];
  typingEl.textContent = isDeleting
    ? current.substring(0, --charIdx)
    : current.substring(0, ++charIdx);

  let speed = isDeleting ? 40 : 75;
  if (!isDeleting && charIdx === current.length) { speed = 1600; isDeleting = true; }
  else if (isDeleting && charIdx === 0) { isDeleting = false; phraseIdx = (phraseIdx + 1) % phrases.length; speed = 400; }
  setTimeout(typeLoop, speed);
}
typeLoop();

const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light-mode");
  themeToggle.textContent = "🌙 Dark Mode";
}
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
  const isLight = document.body.classList.contains("light-mode");
  themeToggle.textContent = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";
  localStorage.setItem("theme", isLight ? "light" : "dark");
});

const EMAIL = "marumaru62@hufs.ac.kr";
const toast = document.getElementById("toast");
document.getElementById("copyEmailBtn").addEventListener("click", () => {
  navigator.clipboard.writeText(EMAIL).then(() => {
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  });
});

