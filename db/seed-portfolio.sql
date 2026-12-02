-- 양자택일 포트폴리오 데모 데이터. 실행할 데이터베이스를 먼저 선택합니다.
-- 랭킹 기준과 화면의 날짜 표시에 맞춰 샘플 날짜는 한국 시간으로 기록합니다.
SET NAMES utf8mb4;
SET @portfolio_now = UTC_TIMESTAMP() + INTERVAL 9 HOUR;

CREATE TEMPORARY TABLE portfolio_members (
    seed_id INT PRIMARY KEY,
    email VARCHAR(100) NOT NULL,
    nickname VARCHAR(20) NOT NULL,
    profile_image_id INT NOT NULL
) DEFAULT CHARSET=utf8mb4;

INSERT INTO portfolio_members VALUES
    (1,  'map@portfolio.example.invalid',    '지도수집가', 1),
    (2,  'train@portfolio.example.invalid',  '주말기차', 2),
    (3,  'sea@portfolio.example.invalid',    '바다한입', 3),
    (4,  'walk@portfolio.example.invalid',   '느린산책', 4),
    (5,  'light@portfolio.example.invalid',  '빛따라여행', 5),
    (6,  'forest@portfolio.example.invalid', '초록발걸음', 1),
    (7,  'cafe@portfolio.example.invalid',   '창가커피', 2),
    (8,  'cloud@portfolio.example.invalid',  '구름엽서', 3),
    (9,  'trail@portfolio.example.invalid',  '나무길탐험', 4),
    (10, 'bridge@portfolio.example.invalid', '다리건너', 5),
    (11, 'dawn@portfolio.example.invalid',   '새벽여행자', 1),
    (12, 'photo@portfolio.example.invalid',  '필름열두컷', 2);

CREATE TEMPORARY TABLE portfolio_polls (
    seed_id INT PRIMARY KEY,
    author_seed_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    posted_days_ago INT NOT NULL,
    deadline_in_days INT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    tour_id_a VARCHAR(32) NOT NULL,
    image_a VARCHAR(1000) NOT NULL,
    votes_a INT NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    tour_id_b VARCHAR(32) NOT NULL,
    image_b VARCHAR(1000) NOT NULL,
    votes_b INT NOT NULL
) DEFAULT CHARSET=utf8mb4;

INSERT INTO portfolio_polls VALUES
    (1, 1, '제주 동쪽, 반나절만 걷는다면?',
     '렌터카를 반납하기 전에 동쪽에서 딱 한 곳에 들를 수 있어요. 부모님과 함께라 사진도 찍고 천천히 걷기 좋은 곳이면 좋겠어요.',
     1, 14,
     '성산일출봉', '126435', 'https://tong.visitkorea.or.kr/cms/resource_photo/26/3052926_image2_1.jpg', 7,
     '섭지코지', '127813', 'https://tong.visitkorea.or.kr/cms/resource/93/3099993_image2_1.jpg', 4),
    (2, 2, '부산 첫 여행, 저녁에 갈 바다는?',
     '친구와 KTX로 부산에 가요. 첫날 저녁에 회를 먹고 바닷가를 걸을 건데, 대중교통으로 다니기 편한 쪽을 추천해주세요.',
     2, 21,
     '해운대해수욕장', '126081', 'https://tong.visitkorea.or.kr/cms/resource/47/4105447_image2_1.jpg', 3,
     '광안리해수욕장', '126078', 'https://tong.visitkorea.or.kr/cms/resource_photo/46/4140046_image2_1.JPG', 7),
    (3, 3, '서울에서 피크닉하기 좋은 공원은?',
     '오후에 친구들이랑 돗자리를 펴고 책을 읽으려고 해요. 각자 지하철로 오고, 산책한 뒤 커피도 한 잔 하고 싶어요.',
     3, 28,
     '서울숲', '128611', 'https://tong.visitkorea.or.kr/cms/resource_photo/99/3580599_image2_1.jpg', 5,
     '올림픽공원', '126532', 'https://tong.visitkorea.or.kr/cms/resource/33/4129633_image2_1.jpg', 3),
    (4, 4, '가평 당일치기, 정원과 섬 중 어디로?',
     '가평에서 점심 먹고 한 곳만 둘러볼 계획이에요. 사진 찍는 걸 좋아하는 친구와 가는데, 이동에 너무 많은 시간을 쓰고 싶지는 않아요.',
     4, 35,
     '아침고요수목원', '126668', 'https://tong.visitkorea.or.kr/cms/resource/38/4079238_image2_1.jpg', 4,
     '남이섬', '128019', 'https://tong.visitkorea.or.kr/cms/resource/96/4153696_image2_1.jpg', 3),
    (5, 5, '동해 일출, 정동진과 속초 중 어디로?',
     '해 뜨기 전에 도착해서 일출을 보고 근처에서 아침까지 먹고 싶어요. 차 없이 갈 때 동선이 편했던 곳이 있나요?',
     5, 42,
     '정동진해변', '128757', 'https://tong.visitkorea.or.kr/cms/resource/82/3534482_image2_1.jpg', 4,
     '속초해수욕장', '125707', 'https://tong.visitkorea.or.kr/cms/resource/06/4095606_image2_1.jpg', 2),
    (6, 6, '경주 야경 산책, 한 곳만 고른다면?',
     '경주에 오후 늦게 도착해요. 다음 날 일정이 일찍 시작해서 저녁에 한 곳만 여유 있게 걸어볼 생각이에요.',
     8, -1,
     '경주 동궁과 월지', '128526', 'https://tong.visitkorea.or.kr/cms/resource_photo/88/3020488_image2_1.JPG', 7,
     '경주 첨성대', '126207', 'https://tong.visitkorea.or.kr/cms/resource/35/4097535_image2_1.JPG', 4),
    (7, 7, '담양에서 한 시간, 어떤 길을 걸을까요?',
     '담양에서 점심을 먹고 광주로 돌아가기 전에 가볍게 산책하고 싶어요. 그늘과 사진 찍을 곳이 있으면 좋겠어요.',
     10, -3,
     '죽녹원', '128834', 'https://tong.visitkorea.or.kr/cms/resource/36/4017136_image2_1.jpg', 5,
     '담양 메타세쿼이아길', '250094', 'https://tong.visitkorea.or.kr/cms/resource/45/4105445_image2_1.jpg', 4),
    (8, 8, '강원도 숲 여행, 설악산과 오대산 중 어디?',
     '등산 장비 없이 부모님과 오전 산책을 하려고 해요. 정상까지 오르기보다 풍경을 보면서 쉬엄쉬엄 걷고 싶어요.',
     14, -7,
     '설악산 국립공원(외설악)', '127586', 'https://tong.visitkorea.or.kr/cms/resource_photo/53/4064153_image2_1.jpg', 2,
     '월정사·월정사 전나무숲', '125772', 'https://tong.visitkorea.or.kr/cms/resource/54/3304054_image2_1.jpg', 6);

CREATE TEMPORARY TABLE portfolio_comments (
    poll_seed_id INT NOT NULL,
    author_seed_id INT NOT NULL,
    content VARCHAR(1000) NOT NULL,
    hours_before_vote INT NOT NULL
) DEFAULT CHARSET=utf8mb4;

INSERT INTO portfolio_comments VALUES
    (1, 3, '부모님이랑이라면 섭지코지요. 지난번엔 바람이 세서 중간에 돌아왔는데도 바다 사진은 충분히 찍었어요.', 3),
    (1, 5, '날씨가 맑다면 성산일출봉에 한 표요. 올라가는 일정이면 반납 시간은 넉넉하게 잡으세요.', 1),
    (1, 11, '저희는 오르는 대신 입구 근처에서 한참 바다만 보다가 나왔어요. 짧게 들러도 좋았습니다.', 0),
    (2, 3, '저녁이면 광안리요. 식사하고 나오니 다리 조명이 켜져 있어서 한참 더 걷게 되더라고요.', 3),
    (2, 10, '해운대에서 동백섬 쪽까지 걷는 코스도 좋았어요. 밤보다 해 질 무렵이 더 기억에 남네요.', 1),
    (2, 12, '야경 사진이 목적이면 저는 광안리요. 바닷가에서 다리가 한눈에 들어오는 구도가 좋았어요.', 0),
    (3, 4, '서울숲 한 표요. 저희는 피크닉 끝나고 성수동 쪽으로 걸어서 카페에 갔어요.', 2),
    (3, 9, '돗자리 펼 공간이 중요한 날이면 올림픽공원이 더 여유로웠어요.', 0),
    (4, 6, '정원 구경이 목적이면 아침고요수목원에 가겠어요. 사진 찍다 보면 생각보다 시간이 금방 가더라고요.', 2),
    (4, 8, '배 타는 시간도 여행 기분 내는 데 한몫해서 저는 남이섬이요. 돌아오는 교통편만 미리 봐두세요.', 0),
    (5, 2, '정동진은 기차에서 내려 바로 바다 쪽으로 걸어갈 수 있는 게 좋았어요.', 2),
    (5, 7, '숙소를 해변 근처에 잡을 거라면 속초도 좋아요. 저는 일출 보고 숙소에서 한 번 더 쉬었어요.', 0),
    (6, 5, '물에 비치는 야경이 인상적이었어요. 늦게 도착한다면 입장 마감부터 확인해보세요.', 3),
    (6, 7, '저는 첨성대 쪽으로 천천히 걸었어요. 저녁 식사 후 짧게 나오기 편했어요.', 1),
    (6, 12, '사진은 동궁과 월지에 한 표. 밝을 때 들어가서 조명이 켜질 때까지 기다린 게 좋았어요.', 0),
    (7, 4, '햇볕이 강한 날에 갔는데 죽녹원 대나무 그늘이 좋았어요. 저희는 한 시간 정도 걸었습니다.', 2),
    (7, 10, '쭉 뻗은 길에서 사진 찍는 걸 좋아해서 메타세쿼이아길이 더 마음에 들었어요.', 0),
    (8, 6, '부모님과는 전나무숲에 한 표요. 길이 완만해서 이야기하면서 걷기 좋았어요.', 2),
    (8, 9, '설악산에서도 정상까지 갈 필요는 없어요. 입구에서 가까운 쪽만 둘러보고 돌아와도 좋았습니다.', 0);

SET @portfolio_member_count = (SELECT COUNT(*) FROM portfolio_members);

START TRANSACTION;

-- 이메일과 닉네임은 샘플 회원의 식별자입니다. 비밀번호를 저장하지 않습니다.
INSERT INTO member (email, nickname, profile_image_id, reg_date)
SELECT fixture.email, fixture.nickname, fixture.profile_image_id, @portfolio_now - INTERVAL 21 DAY
FROM portfolio_members fixture
WHERE NOT EXISTS (
    SELECT 1 FROM member m
    WHERE m.email = fixture.email AND m.nickname = fixture.nickname AND m.pwd IS NULL
)
ORDER BY fixture.seed_id;

-- 같은 샘플을 동시에 적재할 때 게시글과 댓글을 중복 생성하지 않도록 직렬화합니다.
SELECT member_id INTO @portfolio_lock_member
FROM member WHERE email = 'map@portfolio.example.invalid'
FOR UPDATE;

INSERT INTO polls (member_id, title, content, reg_date, deadline)
SELECT author.member_id, fixture.title, fixture.content,
       @portfolio_now - INTERVAL fixture.posted_days_ago DAY,
       @portfolio_now + INTERVAL fixture.deadline_in_days DAY
FROM portfolio_polls fixture
JOIN portfolio_members identity ON identity.seed_id = fixture.author_seed_id
JOIN member author ON author.email = identity.email
WHERE NOT EXISTS (
    SELECT 1 FROM polls p
    WHERE p.member_id = author.member_id AND p.title = fixture.title
)
ORDER BY fixture.seed_id;

CREATE TEMPORARY TABLE portfolio_poll_ids (
    seed_id INT PRIMARY KEY,
    poll_id BIGINT NOT NULL,
    vote_date DATETIME NOT NULL
) ENGINE=InnoDB;

INSERT INTO portfolio_poll_ids
SELECT fixture.seed_id, p.poll_id,
       LEAST(p.reg_date + INTERVAL fixture.posted_days_ago DAY, p.deadline - INTERVAL 3 HOUR)
FROM portfolio_polls fixture
JOIN portfolio_members identity ON identity.seed_id = fixture.author_seed_id
JOIN member author ON author.email = identity.email
JOIN polls p ON p.member_id = author.member_id AND p.title = fixture.title;

INSERT INTO poll_options (poll_id, content, tour_content_id, tour_image_url)
SELECT ids.poll_id,
       IF(choice.position = 1, fixture.option_a, fixture.option_b),
       IF(choice.position = 1, fixture.tour_id_a, fixture.tour_id_b),
       IF(choice.position = 1, fixture.image_a, fixture.image_b)
FROM portfolio_polls fixture
JOIN portfolio_poll_ids ids ON ids.seed_id = fixture.seed_id
CROSS JOIN (SELECT 1 AS position UNION ALL SELECT 2) choice
WHERE NOT EXISTS (
    SELECT 1 FROM poll_options o
    WHERE o.poll_id = ids.poll_id
      AND o.tour_content_id = IF(choice.position = 1, fixture.tour_id_a, fixture.tour_id_b)
)
ORDER BY fixture.seed_id, choice.position;

-- 작성자를 제외하고, 게시글마다 다른 샘플 회원에게 두 선택지의 표를 배정합니다.
INSERT INTO votes (member_id, poll_id, option_id, reg_date)
SELECT voter.member_id, ids.poll_id, o.option_id, ids.vote_date
FROM portfolio_polls fixture
JOIN portfolio_poll_ids ids ON ids.seed_id = fixture.seed_id
JOIN portfolio_members identity
    ON MOD(identity.seed_id - fixture.author_seed_id + @portfolio_member_count, @portfolio_member_count)
       BETWEEN 1 AND fixture.votes_a + fixture.votes_b
JOIN member voter ON voter.email = identity.email
JOIN poll_options o ON o.poll_id = ids.poll_id AND o.tour_content_id = IF(
    MOD(identity.seed_id - fixture.author_seed_id + @portfolio_member_count, @portfolio_member_count)
        <= fixture.votes_a,
    fixture.tour_id_a, fixture.tour_id_b
)
WHERE NOT EXISTS (
    SELECT 1 FROM votes v WHERE v.member_id = voter.member_id AND v.poll_id = ids.poll_id
);

INSERT INTO comments (member_id, poll_id, content, reg_date)
SELECT author.member_id, ids.poll_id, fixture.content,
       ids.vote_date - INTERVAL fixture.hours_before_vote HOUR
FROM portfolio_comments fixture
JOIN portfolio_poll_ids ids ON ids.seed_id = fixture.poll_seed_id
JOIN portfolio_members identity ON identity.seed_id = fixture.author_seed_id
JOIN member author ON author.email = identity.email
WHERE NOT EXISTS (
    SELECT 1 FROM comments c
    WHERE c.member_id = author.member_id AND c.poll_id = ids.poll_id AND c.content = fixture.content
);

COMMIT;

DROP TEMPORARY TABLE portfolio_poll_ids, portfolio_comments, portfolio_polls, portfolio_members;
