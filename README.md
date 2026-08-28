# 🌞 지역별 날씨 조회

- 지도에서 국내 어느 지점이든 클릭하면 그 좌표의 실시간 날씨를 보여주는 대시보드 <br>
- 행정구역으로 등록되지 않은 산이나 바다 근처도 위도·경도만 있으면 조회 가능

- **배포 주소**: https://kkwakna-weather.vercel.app

## ⚙️ 실행 방법

```bash
npm install
```

🔐 <b>OpenWeatherMap API 키 발급 후 프로젝트 루트에 `.env.local` 파일 생성 </b>

```bash
echo "VITE_OWM_API_KEY=발급받은키" > .env.local
```

```bash
npm run dev
```

| 명령                       | 설명                     |
| -------------------------- | ------------------------ |
| `npm run dev`              | 개발 서버                |
| `npm run build`            | 운영 빌드                |
| `npm run build:staging`    | 검증 환경 빌드           |
| `npm run build:production` | 운영 환경 빌드           |
| `npm run lint`             | ESLint 검사 및 자동 수정 |
| `npm run format`           | Prettier 포맷 정리       |

## 📊 화면 구성

| 경로               | 화면          | 설명                                              |
| ------------------ | ------------- | ------------------------------------------------- |
| `/`                | 대시보드      | 주요 도시 날씨 카드, 한글 도시 검색, 즐겨찾기     |
| `/map`             | 지도에서 선택 | 지도 클릭으로 임의 좌표 조회 (대한민국 한정)      |
| `/weather/:cityId` | 상세보기      | 상세 기상 관측, 일출·일몰 타임라인, 시간대별 테마 |
| `/about`           | 소개          | 서비스 설명과 사용한 데이터 출처                  |
| `/:pathMatch(.*)*` | 404           | 정의되지 않은 경로                                |

## 📚 강의에서 배운 내용을 어떻게 적용했는가

### Vue 기본 문법

| 배운 것                                   | 적용한 곳                                                                           |
| ----------------------------------------- | ----------------------------------------------------------------------------------- |
| `{{ }}` 출력, `:` 속성 바인딩, `@` 이벤트 | 날씨 아이콘 `:src`, 선택 카드 강조 `:class`, 카드·버튼 `@click`                     |
| `ref` 반응형 상태                         | 검색어, 카드 목록, 로딩 여부, 에러 문구, 선택된 도시 등을 각각 독립된 `ref` 로 선언 |
| `v-for` 와 `:key`                         | 날씨 카드 목록, 검색 결과 목록                                                      |
| `v-if` / `v-else-if` / `v-else`           | 로딩 · 에러 · 결과없음 3분기, 더움/선선함 라벨                                      |
| `:value` + `@input`                       | 도시 검색창                                                                         |
| `@click.stop`                             | 카드 안의 상세보기·즐겨찾기 버튼                                                    |
| `computed`                                | 온도 단위 변환, 검색 필터링, 즐겨찾기 정렬, 시간대 판정                             |
| `watch` / `watchEffect`                   | 도시 선택·단위 변경 감시, 검색어 추적                                               |
| `<style scoped>`                          | 모든 컴포넌트의 스타일 격리                                                         |

> `v-model` 은 내부에 **한글 조합 가드**(`compositionstart` / `compositionend`)를 두고 있어, 조합이 끝나야 값이 반영됨. 그래서 조합 중에는 검색어가 갱신되지 않음. ➡️ 검색창은 가드가 없는 **단방향 바인딩(`:value`) + 이벤트(`@input`)** 조합으로 만듦
>
> 실제로 확인해 보니 `ㅅ` 조합 중 `v-model` 은 빈 문자열, `:value` + `@input` 은 즉시 반영됨

> 반응형 변수(`ref`)를 통해 상태 변경 디버깅이 쉬워짐. 섭씨 ↔️ 화씨 온도 변경 또한 `computed`로 매핑하여 화면에 보여줄 형태만 변환하여 원본을 안전하게 보존 가능함

### watch 로 동작 확인

`watch` 는 결과 처리뿐 아니라 **개발 중 값 변경 로그 확인 도구**로도 사용

| 감시 대상              | 확인한 것                                                      |
| ---------------------- | -------------------------------------------------------------- |
| 선택된 도시 (`watch`)  | 카드를 눌렀을 때 실제로 선택 상태가 바뀌는지                   |
| 온도 단위 (`watch`)    | 토글이 store 까지 전달되는지 (이전 값 → 새 값)                 |
| 검색어 (`watchEffect`) | 입력할 때마다 값이 반영되는지, 로컬과 API 중 어디서 조회했는지 |

> `watch` 는 대상을 직접 지정하고 이전 값과 새 값을 함께 받을 수 있어 "무엇에서 무엇으로 바뀌었는지" 를 볼 때 사용
> <br>
> `watchEffect` 는 콜백 안에서 읽은 값을 알아서 추적하므로 대상이 하나일 때 사용

### 컴포넌트 · Props / Emit / Slot

- `BaseDashboardCard` — `<slot>` 만 가진 공통 카드 프레임
- `SearchBar` — `props` 로 검색어를 받고 `update-query` 를 `emit` 함
- `WeatherCard` — `props` 로 도시 객체를 받고 `select-card` / `click-detail` / `toggle-favorite` 를 `emit`함
- 추가로 만든 컴포넌트: `UnitToggler`, `SunTimeline`, `KoreaWeatherMap`

> 데이터는 위에서 아래로 `props` 로 내려가고 이벤트는 아래에서 위로 `emit` 으로 올라가는
> **단방향 데이터 흐름**을 지킴. 자식이 상태를 직접 바꾸지 않으니 같은 `WeatherCard` 를
> 대시보드와 즐겨찾기 목록에 그대로 재사용할 수 있었음
>
> 단, 온도 단위만은 강의 예시대로 `WeatherCard` 안에서 `configStore` 를 직접 참조함.
> 모든 카드가 항상 같은 단위를 따라야 해서 부모가 매번 내려줄 이유가 없었기 때문

### Vue Router

- **모든 라우트에 지연 로딩(dynamic import)을 적용하고, Catch-all Route 는 라우트 배열의 가장 마지막 원소로 두고 구성** (Catch-all 을 앞에 두면
  뒤의 규칙이 전부 무시되기 때문)

- 빌드 결과에서 지연 로딩 효과를 눈으로 확인할 수 있었음.
  지도 화면에서만 쓰는 Leaflet(약 152KB)이 별도 청크로 분리되어,
  대시보드만 보는 사용자는 지도 코드를 내려받지 않음.

- 상세 화면의 동적 세그먼트 `:cityId` 에 `"위도,경도"` 를 담아,
  **화면이 부모 상태에 의존하지 않고 스스로 다시 조회**하도록 만듦.
  덕분에 새로고침하거나 주소를 복사해서 붙여넣어도 정상 동작함.

- 화면 이동은 `<a href>` 대신 `RouterLink`(내비게이션)와 `router.push`(카드 클릭 등)를 사용해
  페이지를 새로 불러오지 않도록 함.

### Pinia (Store)

**여러 화면이 함께 봐야 하고, 페이지를 옮겨도 유지되어야 하는 값인가** 를 기준으로 store 에 둘지 화면의 `ref` 로 둘지 결정함.

| Store           | state       | getters                       | actions          |
| --------------- | ----------- | ----------------------------- | ---------------- |
| `configStore`   | `unit`      | `unitSymbol`                  | `toggleUnit`     |
| `favoriteStore` | `favorites` | `favoriteCount`, `isFavorite` | `toggleFavorite` |

| 값                         | 위치            | 이유                                           |
| -------------------------- | --------------- | ---------------------------------------------- |
| 온도 단위                  | `configStore`   | 대시보드·지도·상세 세 화면이 같은 값을 봐야 함 |
| 즐겨찾기                   | `favoriteStore` | 화면을 옮기고 브라우저를 닫아도 유지되어야 함  |
| 검색어·로딩 여부·에러 문구 | 화면의 `ref`    | 그 화면에서만 쓰이고 나가면 사라져도 되는 값   |

### UI Library (Element Plus)

`ElMessage`, `el-skeleton`, `el-button`, `el-tag`, `el-alert`, `el-empty`, `el-checkbox` 를 적용함.

### 환경 변수 설정 파일 관리

| 파일               | 내용                                         |
| ------------------ | -------------------------------------------- |
| `.env.local`       | `VITE_OWM_API_KEY`                           |
| `.env.development` | `VITE_APP_MODE=개발`, `VITE_LOG_LEVEL=debug` |
| `.env.staging`     | `VITE_APP_MODE=검증`, `VITE_LOG_LEVEL=info`  |
| `.env.production`  | `VITE_APP_MODE=운영`, `VITE_LOG_LEVEL=error` |

- `vite build --mode <모드>` 로 소스를 고치지 않고 환경을 전환할 수 있음.
- `VITE_` 접두사가 붙은 변수만 브라우저 코드에 노출됨.

**설정 파일을 통해 개발 중에는 상세한 로그를 볼 수 있도록 하고, 배포본에서는 그 로그가 노출되지 않도록 함.**

### 코드 품질과 CI/CD

|                | 검사                            | 실패하면                      |
| -------------- | ------------------------------- | ----------------------------- |
| Vercel         | `npm run lint && npm run build` | **배포 중단**, 이전 버전 유지 |
| GitHub Actions | lint + 포맷 검사 + 운영 빌드    | 실패 표시만                   |

## 🛠️ 트러블슈팅

### 💊 한 글자 입력시 검색 결과가 안 나옴

**증상** — 초성이나 한 글자만 입력했을 때 아무것도 나오지 않음.

**원인** — 처음에는 `:value` + `@input` 바인딩이 잘못된 줄 알았는데,
API 를 직접 호출해 보니 **OpenWeatherMap 지오코딩이 접두어 검색을 지원하지 않는 것이** 문제였음.

**해결** — 전국 시·군 좌표 목록을 프로젝트 안에 두고 **로컬에서 초성·접두어 매칭**을 하도록 구현.

→ `ㅅ` 을 입력하면 사천·삼척·상주·서귀포·서산·서울·성남·세종이 **API 호출 없이 즉시** 나옴.
로컬에서 못 찾은 검색어만 OpenWeatherMap 으로 넘김.

**배운 점** — **문제의 원인을 코드에서만 찾지 말고 API 응답을 직접 확인해야 한다**는 것을 배움.

### 💊 Prettier 방치

**증상** — 매번 `npm run lint` 를 돌려 0 errors 를 확인하고 있었는데,
`prettier --check` 는 실행되지 않고 있었음

**원인** — `eslint.config.js` 마지막의 `eslint-config-prettier` 가
**포맷 관련 ESLint 규칙을 전부 끄고 그 역할을 Prettier 에 넘기는** 설정이었음.
그래서 Prettier 를 실행하지 않으면 포맷을 검사하는 도구가 하나도 없는 상태였던 것

**해결** — `npm run format` 을 실행하고, GitHub Actions 에 `prettier --check` 를 추가함.

### 💊 환경 변수 `'false'` 가 참으로 판정됨

**원인** — 환경 변수 값은 **항상 문자열**이라 `'false'` 도 truthy 임.
`if (import.meta.env.VITE_ENABLE_DEBUG_LOG)` 처럼 쓰면 운영에서도 로그가 찍힘.

**해결** — 반드시 `=== 'true'` 처럼 문자열로 비교하도록 함.
이후 단순 on/off 대신 `VITE_LOG_LEVEL` 로 `debug < info < warn < error` 4단계를 두어
환경마다 다르게 동작하도록 개선함.

---

## 💡 이해한 점과 느낀 점

- Vue Router 는 서버에 새 HTML 을 요청하지 않고 URL 만 바꾼 뒤 `<RouterView>` 의 컴포넌트를 교체함.
  화면을 다시 그릴 때 가상 DOM 이 바뀐 부분만 실제 DOM 에 반영하므로 전환이 빠르다는 것을 이해함.

- 환경 설정 분리에 두 가지 목적이 있다는 것을 알게 됨.
  API 키처럼 노출되면 안 되는 값은 `.env.local` 로 분리해 저장소에 올라가지 않게 하고,
  로그 수준처럼 환경마다 달라야 하는 값은 모드별 파일로 나눠 운영 빌드에서는 디버그 로그가 제거되게 함.

- Open API의 데이터를 불러와 개발에 사용하는 방법을 알게됨.
  #### Open API 사용 시 아래 내용을 확인하며 개발 진행
  1. **요청할 URL 주소**
  2. **요청 방식 (GET / POST)**
  3. **요청 시 서버로 보내야 할 데이터**
  4. **API KEY 발급 여부**
  5. **서버가 보내주는 데이터의 양식**

## 🔗 사용한 데이터 출처

- [OpenWeatherMap](https://openweathermap.org/api) — 현재 날씨, 지오코딩
- [Sunrise-Sunset](https://sunrise-sunset.org/api) — 일출·일몰·박명 시각
- [OpenStreetMap](https://www.openstreetmap.org/copyright) — 지도 타일
- [Leaflet](https://leafletjs.com/) — 지도 렌더링
