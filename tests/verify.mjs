import assert from "node:assert/strict";
import { Project } from "../js/Project.js";
import { ProjectRepository } from "../js/ProjectRepository.js";
import { FilterState } from "../js/FilterState.js";

console.log("=== OOP Portfolio 규칙 및 협력 검증 테스트 시작 ===\n");

// 1. 정상 동작: 유효한 Project 생성 및 저장소 등록
const repo = new ProjectRepository();
const p1 = new Project({
  title: "AI Stock News Summarizer",
  category: "ai",
  description: "금융 뉴스 요약 API",
  startDate: "2026-03",
  endDate: "2026-06",
  tags: ["Python", "FastAPI"]
});
const p2 = new Project({
  title: "Campus Club Platform",
  category: "web",
  description: "동아리 매칭 플랫폼",
  startDate: "2026-11",
  endDate: "2026-12",
  tags: ["Web"]
});
repo.add(p1);
repo.add(p2);
assert.equal(repo.getAll().length, 2);
console.log("[PASS] 1. 정상 동작: 유효한 프로젝트 생성 및 저장소 등록 확인");

// 1a. 정상 동작: 카테고리·키워드 검색과 정렬 결과 확인
const queryState = new FilterState();
queryState.setCategory("web");
assert.deepEqual(repo.query(queryState).map((project) => project.title), ["Campus Club Platform"]);
queryState.setCategory("all");
queryState.setKeyword("fastapi");
assert.deepEqual(repo.query(queryState).map((project) => project.title), ["AI Stock News Summarizer"]);
queryState.setKeyword("");
assert.deepEqual(repo.query(queryState).map((project) => project.title), ["Campus Club Platform", "AI Stock News Summarizer"]);
queryState.setSortOrder("asc");
assert.deepEqual(repo.query(queryState).map((project) => project.title), ["AI Stock News Summarizer", "Campus Club Platform"]);
assert.deepEqual(repo.getAll().map((project) => project.title), ["AI Stock News Summarizer", "Campus Club Platform"]);
console.log("[PASS] 1a. 검색/분류/정렬: 카테고리·기술 태그 검색·정렬 순서와 원본 목록 유지 확인");

// 2. 경계/예외 상황: 종료일이 시작일보다 빠른 경우 생성 거부
assert.throws(() => {
  new Project({
    title: "잘못된 기간 프로젝트",
    category: "web",
    description: "테스트",
    startDate: "2026-12",
    endDate: "2026-05", // 역전된 날짜
    tags: ["JS"]
  });
}, /종료일.*시작일/);
console.log("[PASS] 2. 예외 검증: 종료일 < 시작일 생성 차단 확인");

// 3. 경계/예외 상황: 필수 제목 누락 및 허용되지 않은 카테고리 거부
assert.throws(() => {
  new Project({
    title: "   ",
    category: "ai",
    description: "설명",
    startDate: "2026-01",
    endDate: "2026-02",
    tags: ["Python"]
  });
}, /제목은 비어 있을 수 없습니다/);
console.log("[PASS] 3. 예외 검증: 공백 제목 생성 차단 확인");

assert.throws(() => new Project({
  title: "잘못된 카테고리",
  category: "invalid",
  description: "설명",
  startDate: "2026-01",
  endDate: "2026-02",
  tags: ["JS"]
}), /허용되지 않은 카테고리/);
assert.throws(() => new Project({
  title: "잘못된 월",
  category: "web",
  description: "설명",
  startDate: "2026-13",
  endDate: "2026-13",
  tags: ["JS"]
}), /날짜 형식/);
assert.throws(() => new Project({
  title: "빈 태그",
  category: "web",
  description: "설명",
  startDate: "2026-01",
  endDate: "2026-02",
  tags: ["  "]
}), /기술 태그/);
console.log("[PASS] 3a. 예외 검증: 잘못된 카테고리, 월, 빈 태그 차단 확인");

const copiedProjects = repo.getAll();
copiedProjects.pop();
assert.equal(repo.getAll().length, 2);
const copiedTags = p1.tags;
copiedTags.push("Injected");
assert.deepEqual(p1.tags, ["Python", "FastAPI"]);
assert.throws(() => repo.add(p1), /이미 등록된 프로젝트 제목/);
console.log("[PASS] 3b. 불변성 검증: 반환된 배열/태그 복사본과 중복 등록 차단 확인");

// 4. 상태 유지: 잘못된 필터 변경 요청 시 기존 유효 상태 보존
const filter = new FilterState();
filter.setCategory("ai");
const result = filter.setCategory("invalid_category");
assert.equal(result, false);
assert.equal(filter.category, "ai");
assert.equal(filter.setSortOrder("invalid"), false);
assert.equal(filter.sortOrder, "desc");
filter.setKeyword("유효 검색어");
assert.equal(filter.setKeyword(null), false);
assert.equal(filter.keyword, "유효 검색어");
console.log("[PASS] 4. 상태 유지: 잘못된 카테고리·정렬·검색어 요청 거부 및 기존 상태 보존 확인");

// 5. 원본 데이터 불변성 & 조건 해제 복구
filter.setKeyword("존재하지않는검색어");
assert.equal(repo.query(filter).length, 0); // 검색 결과 0건
filter.reset(); // 조건 해제
assert.equal(repo.query(filter).length, 2); // 원본 2건 완벽 복구
console.log("[PASS] 5. 상태 복구: 검색 결과 0건 이후 초기화(reset) 시 원본 목록 복구 확인");

console.log("\n모든 검증 테스트 통과!");

