import axios from "axios";

// 기존 프론트 개발 서버의 프록시 설정 사용
const HM_DOMAIN = "/";

const api = axios.create({
  baseURL: HM_DOMAIN,
});

// 요청을 보내기 전에 JWT 추가
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");

  // 로그인·회원가입 등 인증 API에는 기존 토큰을 보내지 않음
  const isPublicAuthRequest = [
    "/api/auth/login",
    "/api/auth/signup",
    "/api/auth/reissue",
    "/api/auth/nickname/exists",
  ].includes(config.url);

  if (accessToken && !isPublicAuthRequest) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

let refreshPromise = null;

// 인증된 요청이 401로 거절되면 로그인 정보 초기화
api.interceptors.response.use(
  // 정상 응답이면 그대로 반환
  (response) => response,

  // 오류 응답이면 실행
  async (error) => {
    const originalRequest = error.config;

    // 로그인, 회원가입, 재발급 요청인지 확인
    const isAuthRequest = originalRequest?.url?.startsWith("/api/auth/");

    // 401 오류가 아니거나 인증 요청이거나, 이미 재시도한 요청이면 종료
    if (
      error.response?.status !== 401 ||
      isAuthRequest ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    // 저장된 RefreshToken 가져오기
    const refreshToken = localStorage.getItem("refreshToken");

    // RefreshToken 없으면 로그아웃 처리
    if (!refreshToken) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("isLogin");
      localStorage.removeItem("email");
      localStorage.removeItem("profileId");

      window.location.replace("/login");
      return Promise.reject(error);
    }

    // 같은 요청 무한 재시도 방지
    originalRequest._retry = true;

    try {
      // 이미 재발급 요청이 진행 중이 아니라면 새로 요청
      if (!refreshPromise) {
        refreshPromise = api
          // 백엔드에 토큰재발급 요청
          .post("/api/auth/reissue", {
            refreshToken: refreshToken,
          })
          .then((response) => {
            const data = response.data;

            // 새 토큰 저장
            localStorage.setItem("accessToken", data.accessToken);
            localStorage.setItem("refreshToken", data.refreshToken);

            return data.accessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      // 재발급 결과 기다리기
      const newAccessToken = await refreshPromise;

      // 원래 실패했던 요청에 새 Access Token 적용
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      // 원래 요청 다시 실행
      return api(originalRequest);
    } catch (refreshError) {
      // 재발급 실패 시 로그인 정보 삭제
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("isLogin");
      localStorage.removeItem("email");
      localStorage.removeItem("profileId");

      window.location.replace("/login");

      return Promise.reject(refreshError);
    }
  },
);

const AxiosApi = {
  // ====================================
  // 회원 / 로그인 API
  // ====================================

  // 이메일 중복 확인
  memberExist: (email, signal) => {
    return api.get(`/api/auth/exists/${encodeURIComponent(email)}`, { signal });
  },

  nicknameExists: (nickname, signal) =>
    api.get("/api/auth/nickname/exists", { params: { nickname }, signal }),

  // 회원가입
  memberSignup: async (email, pwd, profileId, nickname, agreements) => {
    return await api.post("/api/auth/signup", {
      email,
      pwd,
      profileId,
      nickname,
      ...agreements,
    });
  },

  // 로그인
  memberLogin: async (email, pwd) => {
    return await api.post("/api/auth/login", {
      email,
      pwd,
    });
  },

  // 로그아웃
  memberLogout: async () => {
    return await api.post("/api/auth/logout");
  },

  // 회원탈퇴
  memberWithdraw: async () => {
    return await api.delete("/api/auth/withdraw");
  },

  // ====================================
  // 투표 게시글 API
  // ====================================

  // 투표 목록 조회
  pollList: async () => {
    return await api.get("/api/votes");
  },

  weeklyRanking: (signal) => api.get("/api/votes/weekly-ranking", { signal }),

  weeklyDestinations: (signal) =>
    api.get("/api/votes/weekly-destinations", { signal }),

  searchTourSpots: (keyword) =>
    api.get("/api/tour-spots", { params: { keyword } }),

  askTravelAssistant: (data, signal) =>
    api.post("/api/travel-assistant/chat", data, { signal }),

  // 투표 상세 조회
  pollDetail: async (id) => {
    return await api.get(`/api/votes/${id}`);
  },

  pollUpdate: (id, data) => api.put(`/api/votes/${id}`, data),
  pollDelete: (id) => api.delete(`/api/votes/${id}`),
  comparePollDraft: (data) => api.post("/api/votes/compare", data),

  // 투표 등록
  pollCreate: async (
    title,
    content,
    options,
    deadline,
    contentImage,
    tourOptions,
  ) => {
    return await api.post("/api/votes", {
      title,
      content,
      options,
      deadline,
      contentImage,
      tourOptions,
    });
  },

  // 투표 검색
  pollSearch: async (keyword, filter = "ALL") =>
    await api.get("/api/votes/search", {
      params: { keyword, filter },
    }),

  // ====================================
  // 투표 참여 API
  // ====================================

  // 투표 참여
  voteCreate: async (id, optionId) => {
    return await api.post(`/api/votes/${id}/choices`, {
      optionId,
    });
  },

  // 투표 결과 조회
  voteResult: async (pollId) => {
    return await api.get(`/api/votes/${pollId}/results`);
  },

  // 투표 선택 변경
  voteUpdate: async (id, optionId) => {
    return await api.put(`/api/votes/${id}/choices`, {
      optionId,
    });
  },

  // ====================================
  // 댓글 API
  // ====================================

  // 댓글 목록 조회
  commentList: async (pollId) => {
    return await api.get(`/api/votes/${pollId}/comments`);
  },

  // 댓글 등록
  commentCreate: async (pollId, content) => {
    return await api.post(`/api/votes/${pollId}/comments`, {
      content,
    });
  },

  // 댓글 수정
  commentUpdate: async (pollId, commentId, content) => {
    return await api.put(`/api/votes/${pollId}/comments/${commentId}`, {
      content,
    });
  },

  // 댓글 삭제
  commentDelete: async (pollId, commentId) => {
    return await api.delete(`/api/votes/${pollId}/comments/${commentId}`);
  },

  // ====================================
  // 즐겨찾기 API
  // ====================================

  // 특정 투표 즐겨찾기 등록
  favoriteAdd: async (pollId) => api.post(`/api/favorites/${pollId}`),

  // 특정 투표 즐겨찾기 해제
  favoriteRemove: async (pollId) => api.delete(`/api/favorites/${pollId}`),

  // 특정 투표 즐겨찾기 여부 확인
  favoriteStatus: async (pollId) => api.get(`/api/favorites/${pollId}/status`),

  // 내가 즐겨찾기한 투표 목록
  myFavoriteList: async () => api.get("/api/mypage/favorites"),

  // ====================================
  // 마이페이지 API
  // ====================================

  // 내가 작성한 투표 조회
  myPollList: async () => {
    return await api.get("/api/mypage/polls");
  },

  // 내가 작성한 댓글 조회
  myCommentList: async () => {
    return await api.get("/api/mypage/comments");
  },

  memberNickname: (signal) => api.get("/api/member/nickname", { signal }),

  // 회원 정보 수정
  memberUpdate: async (currentPwd, newPwd, imageUrl, profileId, nickname) => {
    return await api.patch("/api/member/update", {
      currentPwd,
      newPwd,
      imageUrl,
      profileId,
      nickname,
    });
  },

  // 기존 비밀번호 확인
  checkCurrentPwd: async (currentPwd) => {
    return await api.post("/api/member/check-pwd", {
      currentPwd,
    });
  },

  // ====================================
  // 이미지서버 API
  // ====================================
  uploadImage: async (imageFile) => {
    const formData = new FormData();
    formData.append("image", imageFile);
    return await api.post("/api/image/upload", formData);
  },
};

export default AxiosApi;
