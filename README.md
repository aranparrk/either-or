# ⚖️ 양자택일 (Either Or)

**두 여행지를 비교하고 투표로 의견을 나누는 여행 커뮤니티**

한국관광공사 TourAPI에서 관광지를 검색해 투표 선택지로 등록할 수 있습니다. 다른 사람의 투표에 참여하고 댓글로 의견을 나누거나, AI 여행 도우미가 추천한 여행지 두 곳으로 새 투표를 만들 수 있습니다.

## 주요 기능

- **회원가입 및 로그인** — 이메일과 카카오·구글·네이버 계정으로 가입하고 로그인할 수 있습니다.
- **여행지 투표** — 여행지 두 곳을 선택지로 등록하고, 작성한 게시글을 수정하거나 삭제할 수 있습니다. 마감 전에는 투표에 참여하거나 선택을 변경할 수 있습니다.
- **투표 결과 및 댓글** — 진행 중에는 투표에 참여한 회원이 결과를 볼 수 있고, 마감 후에는 누구나 확인할 수 있습니다. 투표 결과와 댓글 변경 사항은 WebSocket/STOMP로 실시간 갱신됩니다.
- **검색 및 랭킹** — 투표 검색, 진행 상태 필터, 최신순·인기순 정렬을 제공합니다. 메인 화면에서 주간 인기 투표와 이번 주 인기 여행지를 확인할 수 있습니다.
- **즐겨찾기 및 마이페이지** — 관심 있는 투표를 즐겨찾기에 추가하고, 내가 작성한 투표와 댓글을 확인할 수 있습니다.
- **AI 여행 기능** — 여행 도우미에서 국내 여행지를 추천받고, 투표 작성 화면에서 두 여행지의 핵심 특징을 비교할 수 있습니다.

## AI 여행 기능

### 여행 도우미

메인 화면의 **이번 주 인기 여행지** 아래에 있는 **여행 도우미**에서 로그인 후 여행 질문을 할 수 있습니다. FastAPI가 질문을 바탕으로 검색 조건을 만들고, Spring Boot가 TourAPI에서 관광지 후보와 소개를 조회합니다. FastAPI는 이 자료를 바탕으로 답변과 추천 후보를 생성합니다.

최근 대화는 같은 브라우저 탭에서 이어갈 수 있습니다. 추천 후보 중 두 곳을 고르면 투표 작성 화면에 선택지로 가져올 수 있습니다.

### 여행지 비교

투표 작성 화면에서 두 여행지의 특징을 비교할 수 있습니다. TourAPI와 연결된 선택지는 조회한 관광지 소개를 FastAPI에 전달해 비교에 활용합니다.

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| Frontend | React, JavaScript, Vite, React Router, styled-components, Axios |
| Backend | Java 21, Spring Boot 4.0.8, Spring Security, Spring Data JPA |
| Database | MySQL 8.4 |
| 인증 | JWT Access Token·Refresh Token, OAuth 2.0 |
| 실시간 통신 | WebSocket, STOMP |
| AI 서비스 | Python 3.12, FastAPI, OpenAI API |
| 외부 서비스 | 한국관광공사 TourAPI, ImgBB |
| API 문서 | Swagger UI, OpenAPI |
| 실행 환경 | Docker Compose, Nginx |

## 실행 방법

### 1. 저장소 클론

```bash
git clone --branch dev/aran https://github.com/aranparrk/either-or.git
cd either-or
```

### 2. Docker Compose로 실행

Docker와 Docker Compose가 필요합니다. 저장소 루트에서 환경 변수 예시 파일을 복사합니다.

```bash
cp .env.example .env
cp .env.ai.example .env.ai
```

| 파일 | 환경 변수 |
| --- | --- |
| `.env` | `DB_PASSWORD`, `JWT_SECRET`, `KAKAO_CLIENT_ID`, `KAKAO_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TOUR_API_KEY`, `IMGBB_API_KEY` |
| `.env` | `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` — 두 값이 모두 설정되면 네이버 로그인이 활성화됩니다. |
| `.env.ai` | `OPENAI_API_KEY` — 여행 도우미와 여행지 비교에 사용합니다. |

`JWT_SECRET`은 Base64 형식으로 설정합니다. 키와 비밀번호가 들어 있는 `.env`와 `.env.ai`는 Git에 커밋하지 않습니다.

```bash
docker compose up --build -d
docker compose ps
```

브라우저에서 [http://localhost:8088](http://localhost:8088)에 접속합니다.

- Nginx가 React 빌드 결과를 제공하고 API, WebSocket, 소셜 인증 요청을 Spring Boot로 전달합니다.
- Spring Boot는 Compose 내부 네트워크를 통해 MySQL과 FastAPI에 연결합니다.
- MySQL은 데이터 볼륨을 처음 초기화할 때 `schema.sql`을 실행합니다. 데이터는 `mysql-data` 볼륨에 저장됩니다.

소셜 로그인을 테스트하려면 각 제공자 콘솔에 해당 Redirect URI를 등록합니다.

| 제공자 | Docker Compose 로컬 실행 시 Redirect URI |
| --- | --- |
| 카카오 | `http://localhost:8088/login/oauth2/code/kakao` |
| 구글 | `http://localhost:8088/login/oauth2/code/google` |
| 네이버 | `http://localhost:8088/login/oauth2/code/naver` |

서비스 상태나 시작 로그를 확인하려면 다음 명령을 실행합니다.

```bash
docker compose logs -f mysql backend frontend ai-service
```

### 3. 개발 환경에서 개별 실행

개별 실행에는 Node.js 24, Yarn 1.x, Java 21, MySQL, Python 3.12가 필요합니다. 각 서비스는 별도 터미널에서 실행합니다.

**MySQL**

MySQL에 `either_or` 데이터베이스를 생성하고 그 데이터베이스에 [`schema.sql`](./schema.sql)을 적용합니다.

```sql
CREATE DATABASE either_or;
```

Spring Boot의 기본 설정은 `localhost:3306`의 `either_or` 데이터베이스에 `root`로 접속합니다. JPA의 `ddl-auto=validate` 설정은 기존 테이블 구조를 검증하므로 백엔드 실행 전에 스키마를 적용해야 합니다.

**Backend**

위 `.env` 표의 값을 백엔드 실행 환경에 설정합니다. IntelliJ IDEA에서는 실행 설정의 **Environment variables**에 등록할 수 있습니다.

```bash
cd backend
./gradlew bootRun
```

- 백엔드 — `http://localhost:8080`
- Swagger UI — [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- 소셜 로그인 Redirect URI — `http://localhost:8080/login/oauth2/code/{registrationId}`에서 `{registrationId}`를 `kakao`, `google`, `naver`로 바꿔 각각 등록합니다.

**Frontend**

```bash
cd frontend
yarn install --frozen-lockfile
yarn dev
```

프론트엔드는 `http://localhost:5173`에서 열립니다. Vite가 API와 WebSocket 요청을 Spring Boot로 전달합니다.

**AI 서비스**

`OPENAI_API_KEY`를 FastAPI 실행 환경에 설정합니다.

```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

FastAPI 상태는 [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)에서 확인할 수 있습니다.

## 데이터베이스 및 설계 자료

- [`schema.sql`](./schema.sql) — MySQL 테이블 생성 스크립트
- [`ERD.png`](./ERD.png) — 데이터베이스 ERD

주요 테이블은 회원, 투표 게시글, 투표 선택지, 투표 기록, 댓글, 즐겨찾기, 소셜 계정, Refresh Token으로 구성되어 있습니다.

## 팀원

프론트엔드와 백엔드를 기능 단위로 함께 개발했습니다.

| 팀원 | 담당 |
| --- | --- |
| [박아란](https://github.com/aranparrk) | 주요 기능 개발·통합, JWT 인증, RAG 기반 여행 도우미, Docker Compose 환경 구성 |
| [이영채](https://github.com/DDD134-alt) | 서비스 설계, 회원가입·로그인·회원정보 수정·검색 기능 개발 |
| [이도윤](https://github.com/doyoon61) | 댓글·마이페이지·즐겨찾기 기능 개발, 디자인 논의 |
