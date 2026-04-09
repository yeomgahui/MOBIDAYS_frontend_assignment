# Mobidays Frontend Assignment

## 실행 방법

### 요구 환경
- Node.js (로컬 설치 필요)
- package manager: `pnpm` (`pnpm-lock.yaml` 기준)

### 설치
```bash
pnpm install
```

### 개발 서버 실행
```bash
pnpm dev
```
- Next.js App Router 기반으로 `http://localhost:3000`에서 실행됩니다.
- 개발 모드에서는 MSW가 기본 활성화됩니다. (`src/providers/msw-provider.tsx`)

### 프로덕션 빌드
```bash
pnpm build
```
- `package.json` scripts 기준 `next build`를 사용합니다.

### 프로덕션 서버 실행
```bash
pnpm start
```
- `package.json` scripts 기준 `next start`를 사용합니다.
- 현재 구현 기준으로 MSW는 `development`에서만 활성화되므로, 별도 백엔드/라우트 핸들러 없이 `start`를 실행하면 `/campaigns`, `/daily_stats` 요청이 실패할 수 있습니다.

### 린트
```bash
pnpm lint
```

### 환경변수
- 필수 환경변수는 없습니다.
- 선택 환경변수:
  - `NEXT_PUBLIC_ENABLE_MSW=false`
    - 개발 모드에서 MSW를 비활성화할 때 사용합니다.

## 기술 스택 선택 근거

이 프로젝트는 캠페인 대시보드 과제에서 필요한 "필터링 + 집계 + 입력 폼"을 안정적으로 구현하는 데 초점을 두고 스택을 선택했습니다.

### Next.js 16 + React 19 + TypeScript
- `app/page.tsx`는 화면 엔트리 역할만 두고 실제 화면 로직은 `src/screens/campaign-dashboard`로 분리해 책임을 나눴습니다.
- `src/shared/types`를 기준으로 API 응답/모델/컴포넌트 props를 연결해 타입 일관성을 유지합니다.

### TanStack React Query (서버 상태)
- `src/screens/campaign-dashboard/queries`에서 화면 단위 query options를 관리하고, `src/shared/api`는 fetch 함수만 담당하도록 분리했습니다.
- 필터가 바뀌면 테이블/차트가 같은 쿼리 키 정책으로 함께 갱신되어 상태 동기화가 단순해집니다.
- 트레이드오프: 쿼리 키 설계와 무효화(invalidation) 정책을 신경 써야 하는 복잡도가 있지만,
    - 로딩/에러/재조회 처리의 중복을 크게 줄일 수 있고
    - 동일한 쿼리 키를 사용하는 테이블/차트 간 상태 동기화가 자연스럽게 이루어지며
    - 캠페인 추가와 같은 데이터 변경 시에도 별도의 새로고침 없이 query invalidation만으로 전체 UI가 즉시 갱신되어 데이터 일관성을 개선할 수 있습니다.

### nuqs (URL 상태)
- `useCampaignFilters`에서 필터를 URL query와 동기화해 새로고침/링크 공유 시 동일한 조건을 복원합니다.
- 날짜 파서(`parseAsLocalYmd`)를 필터 모델 파일(`campaign-filters.ts`)에 함께 두어 직렬화 규칙을 한 곳에서 관리합니다.
- 트레이드오프: 파서 및 직렬화 코드가 추가되어 구현 복잡도가 증가합니다.
- 반면 URL 기반 상태 관리를 통해 필터 상태 재현성과 디버깅 편의성을 확보할 수 있습니다.
- 추가로 다음 UX 이점이 있습니다.
  - 새로고침 시 상태 유지
  - 링크 공유시 검색 내용 공유가 용이해짐
  - 브라우저 히스토리 기반 탐색
- 결과적으로 사용자 경험(UX)까지 개선됩니다.

### react-hook-form + zod (폼/검증)
- 캠페인 등록은 RHF로 입력 상태를 관리하고, zod 스키마로 도메인 규칙(기간 순서, 예산/집행금액 관계)을 검증합니다.
- `CampaignCreateModal`(흐름/submit)과 `CampaignCreateFormFields`(입력 UI)를 분리해 변경 범위를 줄였습니다.
- 트레이드오프: react-hook-form과 zod를 함께 사용하면서 초기 설정(스키마 정의, resolver 연결 등)과 코드량이 증가하는 비용이 있지만,
    - 입력 상태 관리와 검증 로직이 분리되어 코드 책임이 명확해지고
    - 도메인 규칙(기간 순서, 예산/집행금액 관계 등)을 스키마로 명시적으로 표현할 수 있어
    UI와 무관하게 일관된 검증을 보장할 수 있으며
    - 필드 추가/변경 시에도 스키마만 수정하면 되기 때문에 확장성과 유지보수성이 크게 향상됩니다.



### Recharts (시각화)
- `shared/ui/charts`의 공통 래퍼 컴포넌트(`ChartShell`, `LineChart`, `BarChart`, `DonutChart`)를 통해 화면 컴포넌트는 데이터/상호작용에 집중하도록 구성했습니다.
- 지표 토글, 도넛 슬라이스 클릭 등 과제 요구에 맞는 인터랙션을 빠르게 구현할 수 있습니다.
- 트레이드오프: Recharts와 공통 차트 래퍼 구조를 사용함으로써 기본적인 차트와 인터랙션을 빠르게 구현할 수 있지만,
 - 라이브러리 내부 추상화에 의존하게 되어
  복잡한 커스텀이 필요한 경우 라이브러리 제약을 우회해야 하는 추가 구현 비용이 발생할 수 있고 공통 래퍼를 도입한 만큼, 단순한 요구사항에서도 해당 구조를 따라야 하는 구조적 제약이 생깁니다.
즉, 개발 속도와 일관성을 얻는 대신, 표현의 자유도와 유연성이 일부 제한되는 trade-off가 있습니다.

### MSW (Mock API)
- `GET /campaigns`, `GET /daily_stats`, `POST /campaigns`를 MSW 핸들러로 제공해 실제 API 호출 흐름을 유지했습니다.
- 클라이언트는 `db.json`을 직접 참조하지 않고 `shared/api`의 HTTP 경계만 사용합니다.

### Tailwind CSS + Radix Dialog + react-day-picker
- Tailwind 유틸리티 중심으로 화면 스타일을 빠르게 구성하고 일관성을 유지했습니다.
- 모달은 Radix 기반 `shared/ui/modal`로 추상화해 접근성과 구조를 재사용했습니다.
- 날짜 입력은 `shared/ui/date-picker`에서 단일/범위 모드를 공통 처리합니다.
- 트레이드오프: 유틸리티 클래스가 길어질 수 있어 컴포넌트 단위 정리가 필요합니다.

## 폴더 구조 및 아키텍처

현재 구조는 feature 기반 분리 위에 shared 공통 레이어를 둔 형태입니다.

```text
app/
  layout.tsx
  page.tsx

src/
  mocks/           # MSW 핸들러/fixture
  providers/       # 전역 provider (MSW, React Query, nuqs)
  screens/
    campaign-dashboard/
      hooks/       # 화면 전용 상태 훅 (URL 필터 동기화)
      model/       # 도메인 모델/파생 데이터/정렬/집계 로직
      queries/     # 화면 전용 query options / mutation
      ui/          # 화면 UI 컴포넌트
  shared/
    api/           # HTTP fetch 함수
    lib/           # 순수 유틸(format, metrics, date)
    types/         # 공용 타입
    ui/            # 재사용 UI (charts, table, date-picker, toggle, modal)
```

### 분리 기준
- `screens/campaign-dashboard`: 화면 도메인에 강하게 결합된 로직/컴포넌트
- `shared`: 다른 화면에서도 재사용 가능한 범용 단위
- `queries`와 `api` 분리: "무엇을 어떤 키로 조회할지"와 "어떻게 호출할지"를 분리
- `model` 분리: 집계/정렬/랭킹 같은 파생 계산을 UI 바깥에서 처리

즉, "feature 단위 응집 + 공통 레이어 분리 + 계산 로직 분리"를 실제 코드에서 우선한 구조입니다.

## 컴포넌트 설계

### 1) Container/Presentational 분리
- `CampaignManagementTable`는 서버에서 가져온 데이터와 필터 상태를 기반으로
  정렬, 필터링, 합계 계산, 표시용 데이터 가공 등을 담당하고,
  `CampaignManagementTablePanel`은 실제 렌더링과 사용자 입력(UI)을 담당합니다.
- `CampaignCreateModal`은 폼 흐름을 담당하고, `CampaignCreateFormFields`는 필드 UI를 담당합니다.
- 장점: 데이터 로직 변경과 UI 변경의 영향 범위를 분리할 수 있습니다.

### 2) 공통 UI 추출 기준
- 반복 사용되거나 화면 간 재사용 가능성이 높은 요소를 `shared/ui`로 추출했습니다.
  - 차트: `ChartShell`, `LineChart`, `BarChart`, `DonutChart`
  - 입력/선택: `DatePicker`, `ToggleGroup`, `ChartCapsuleToggle`
  - 테이블: `SortableTableHead`, `TableHeaderCheckbox`, `PaginationBar`
  - 오버레이: `Modal`
- 기준은 "현재 대시보드 내 반복 + 향후 화면 확장 시 재사용 가능성"입니다.

### 3) 차트/필터/토글 재사용 전략
- 필터는 `useCampaignFilters`에서 단일 소스로 관리하고 URL과 동기화합니다.
- 차트 지표 토글은 `ChartCapsuleToggle`의 single/multiple 모드를 공통 API로 사용합니다.
- 도넛 차트 클릭으로 플랫폼 필터를 변경하는 등, 시각화와 필터를 느슨하게 연결해 상호작용 확장을 고려했습니다.

### 4) 확장 관점
- 새 기능을 붙일 때는 `queries`(조회) -> `model`(계산) -> `ui`(표현) 순서로 확장하면 되어, 어디를 수정해야 할지 빠르게 판단할 수 있습니다.
- 비즈니스 규칙이 바뀌면 zod 스키마와 모델 레이어를 중심으로 고치면 돼서, 영향 범위를 비교적 작게 유지할 수 있습니다.
