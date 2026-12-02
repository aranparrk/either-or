# ⚖️ 양자택일 (Either Or)

**두 여행지 사이에서 고민될 때, 투표로 다른 사람의 선택과 이유를 알아보는 여행 커뮤니티입니다.**

한국관광공사 TourAPI에서 관광지를 검색해 투표를 만들고, 댓글로 의견을 나눌 수 있습니다. 여행지가 아직 정해지지 않았다면 AI 여행 도우미에게 후보를 추천받거나 두 여행지의 특징을 비교할 수 있습니다.

**배포 주소** · [양자택일 이용하기](https://either-or.duckdns.org/)

## 주요 기능

- **여행지 투표** — 두 여행지를 선택지로 등록하고, 마감 전까지 투표에 참여하거나 선택을 바꿀 수 있습니다. 진행 중에는 참여자가, 마감 후에는 누구나 결과를 볼 수 있습니다.
- **실시간 결과·댓글** — 투표 결과와 댓글 변경 사항을 새로고침 없이 확인할 수 있습니다.
- **검색·주간 랭킹** — 투표를 검색하고 진행 상태로 필터링하거나 최신순·인기순으로 정렬할 수 있습니다. 메인 화면에는 주간 인기 투표와 인기 여행지가 표시됩니다.
- **AI 여행 도우미** — TourAPI의 관광지 정보를 바탕으로 여행지를 추천합니다. 추천 후보 두 곳을 투표 작성 화면으로 가져오거나, 작성 중인 두 후보의 특징을 비교할 수 있습니다.
- **계정·마이페이지** — 이메일과 카카오·구글·네이버로 가입할 수 있습니다. 마이페이지에서 내가 작성한 투표와 댓글, 즐겨찾기를 확인할 수 있습니다.

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| 프론트엔드 | React, Vite, React Router, styled-components, Axios |
| 백엔드·DB | Java 21, Spring Boot 4.0.8, Spring Security, Spring Data JPA, MySQL 8.4 |
| 인증·실시간 통신 | JWT, OAuth 2.0, WebSocket/STOMP |
| AI·외부 API | Python 3.12, FastAPI, OpenAI API, TourAPI, ImgBB |
| 배포·운영 | AWS, Docker Compose, Nginx, Duck DNS, Let's Encrypt |

## 배포 구성

AWS 서버에서 [운영용 Docker Compose 설정](./compose.prod.yml)으로 React·Nginx, Spring Boot, FastAPI, MySQL을 실행합니다.

- **HTTPS** — Duck DNS 도메인과 Let's Encrypt 인증서를 사용합니다. Nginx는 일반 HTTP 요청을 HTTPS로 리다이렉트합니다.
- **요청 처리** — Nginx는 React 빌드를 제공하고 API·소셜 로그인·WebSocket 요청을 Spring Boot로 전달합니다. Spring Boot는 MySQL에 데이터를 저장하고 AI 요청을 FastAPI로 전달합니다.
- **포트와 데이터** — 외부 접속에는 Nginx의 80·443 포트를 사용합니다. MySQL 데이터는 Docker 볼륨에 저장합니다.

## 로컬 실행

Docker Desktop을 실행한 뒤 저장소를 내려받습니다.

```bash
git clone https://github.com/aranparrk/either-or.git
cd either-or
```

### 1. 환경 변수 준비

**macOS**

```bash
cp .env.example .env
cp .env.ai.example .env.ai
```

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
Copy-Item .env.ai.example .env.ai
```

- **`.env`** — DB 비밀번호, Base64 형식의 `JWT_SECRET`, 소셜 로그인·TourAPI·ImgBB 설정값을 입력합니다. 네이버 로그인은 ID와 Secret을 모두 설정하면 활성화됩니다.
- **`.env.ai`** — `OPENAI_API_KEY`를 입력합니다.

### 2. 실행 및 접속

```bash
docker compose up --build -d
```

브라우저에서 **[http://localhost:8088](http://localhost:8088)**에 접속합니다. MySQL은 데이터 볼륨을 처음 만들 때 `schema.sql`을 적용합니다.

| 작업 | 명령어 |
| --- | --- |
| 실행 상태 확인 | `docker compose ps` |
| 로그 확인 | `docker compose logs -f` |
| 종료 | `docker compose down` |

<details>
<summary>소셜 로그인 Redirect URI</summary>

각 제공자 콘솔에 사용하는 환경의 주소를 등록합니다.

| 제공자 | Docker Compose 로컬 | AWS 운영 |
| --- | --- | --- |
| 카카오 | `http://localhost:8088/login/oauth2/code/kakao` | `https://either-or.duckdns.org/login/oauth2/code/kakao` |
| 구글 | `http://localhost:8088/login/oauth2/code/google` | `https://either-or.duckdns.org/login/oauth2/code/google` |
| 네이버 | `http://localhost:8088/login/oauth2/code/naver` | `https://either-or.duckdns.org/login/oauth2/code/naver` |

</details>

<details>
<summary>개발 서버를 개별 실행하는 방법</summary>

Node.js 24, Yarn 1.x, Java 21, MySQL 8.4, Python 3.12가 필요합니다.

1. MySQL에 `either_or` 데이터베이스를 만들고 [`schema.sql`](./schema.sql)을 적용합니다. 백엔드의 기본 DB 사용자명은 `root`입니다.
2. `.env`에 해당하는 값을 백엔드 실행 환경에 설정합니다. FastAPI 실행 환경에는 `OPENAI_API_KEY`를 설정합니다.
3. 저장소 루트를 기준으로 각 서비스를 별도 터미널에서 실행합니다.

**백엔드**

- macOS — `cd backend` 후 `./gradlew bootRun`
- Windows PowerShell — `cd backend` 후 `.\gradlew.bat bootRun`

백엔드 포트는 `8080`입니다. 개별 실행 시 소셜 로그인 Redirect URI에도 `8080`을 사용합니다.

**프론트엔드**

```bash
cd frontend
yarn install --frozen-lockfile
yarn dev
```

[http://localhost:5173](http://localhost:5173)에 접속합니다.

**AI 서비스 · macOS**

```bash
cd ai-service
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app:app --reload --port 8000
```

**AI 서비스 · Windows PowerShell**

```powershell
cd ai-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app:app --reload --port 8000
```

</details>

### 3. 포트폴리오 샘플 데이터 (선택)

서비스를 실행한 뒤 저장소 루트에서 다음 명령을 실행합니다.

```bash
docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u "$MYSQL_USER" "$MYSQL_DATABASE"' < db/seed-portfolio.sql
```

`[샘플]` 표시가 붙은 여행지 투표 8개(진행 중 5개, 마감 3개)와 선택지 사진, 투표 기록과 댓글을 추가합니다. 마감된 투표의 결과는 로그인 없이 볼 수 있습니다. 명령을 다시 실행해도 같은 샘플을 중복으로 넣지 않습니다.

주간 랭킹에는 실제 랭킹과 동일하게 한국 시간 기준 해당 주의 투표 기록이 표시됩니다. 샘플 투표의 날짜는 처음 적재할 때 정해집니다.

## 프로젝트 자료

- **소스 코드** — [React](./frontend) · [Spring Boot](./backend) · [FastAPI](./ai-service)
- **데이터베이스** — [ERD](./ERD.png) · [테이블 생성 스크립트](./schema.sql)
- **API 문서** — 백엔드를 개별 실행한 뒤 [Swagger UI](http://localhost:8080/swagger-ui.html)에서 확인할 수 있습니다.

## 팀원

| 팀원 | 담당 |
| --- | --- |
| [박아란](https://github.com/aranparrk) | 주요 기능 개발·통합, JWT 인증, AI 여행 기능, Docker Compose 구성, AWS 배포·HTTPS 설정 |
| [이영채](https://github.com/DDD134-alt) | 서비스 설계, 회원가입·로그인·회원정보 수정·검색 |
| [이도윤](https://github.com/doyoon61) | 댓글 작성, 마이페이지, 즐겨찾기 및 디자인 논의 |
