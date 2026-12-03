import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import AxiosApi from "../api/AxiosApi";
import { currentMemberId } from "../api/currentMemberId.jsx";
import travelAssistantRobot from "../assets/travel-assistant-robot.png";
import FormFeedback from "../components/common/FormFeedback.jsx";

const examples = [
  "자전거 타기 좋은 곳 어디야?",
  "해운대에 걸을 만한 곳 있어?",
  "경주에서 비 오는 날 갈 곳 있어?",
];
const maxQuestionLength = 500;

const Page = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
  width: min(100%, 920px);
  margin: 0 auto;
  padding: clamp(8px, 2dvh, 16px) clamp(12px, 3vw, 24px);
  color: var(--text-color);
`;

const Panel = styled.section`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--card-bg);
`;

const Toolbar = styled.div`
  grid-row: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 7px clamp(12px, 3vw, 22px);
  border-bottom: 1px solid var(--border-color);
`;

const ResetButton = styled.button`
  padding: 5px 10px;
  border: 1px solid var(--control-border);
  border-radius: 8px;
  background: var(--card-bg);
  color: var(--text-color);
  font: inherit;
  font-size: 13px;
  cursor: pointer;

  &:hover { background: var(--subtle-bg); }
`;

const Conversation = styled.div`
  grid-row: 2;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  padding: clamp(12px, 3vw, 22px);
  background: var(--card-bg);

  > * { flex-shrink: 0; }

  &:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: -2px;
  }
`;

const ChatStart = styled.div`
  display: grid;
  justify-items: center;
  gap: 18px;
  width: 100%;
  margin: auto 0;
`;

const StartMascot = styled.div`
  display: grid;
  place-items: center;
  width: clamp(104px, 20dvh, 144px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--subtle-bg);

  img {
    display: block;
    width: 76%;
    height: auto;
  }
`;

const Examples = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
`;

const Example = styled.button`
  padding: 8px 11px;
  border: 1px solid var(--control-border);
  border-radius: 9px;
  background: var(--card-bg);
  color: var(--text-color);
  font: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;

  &:hover { background: var(--subtle-bg); }
`;

const Message = styled.article`
  display: ${({ $user }) => ($user ? "block" : "grid")};
  grid-template-columns: 34px minmax(0, 1fr);
  align-items: start;
  gap: 9px;
  align-self: ${({ $user }) => ($user ? "flex-end" : "flex-start")};
  width: ${({ $user }) => ($user ? "fit-content" : "100%")};
  max-width: ${({ $user }) => ($user ? "85%" : "760px")};
  padding: ${({ $user }) => ($user ? "7px 12px" : "2px 0")};
  border-radius: 12px;
  background: ${({ $user }) => ($user ? "var(--subtle-bg)" : "transparent")};
  font-size: 15px;
  line-height: 1.6;
`;

const Avatar = styled.img`
  display: block;
  width: 34px;
  height: 34px;
  padding: 3px;
  border: 1px solid var(--border-color);
  border-radius: 50%;
  background: var(--subtle-bg);
  object-fit: contain;
`;

const MessageBody = styled.div`
  min-width: 0;
  & > p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
`;

const Places = styled.ul`
  display: grid;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
`;

const Place = styled.li`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 5px 0;

  & + & { border-top: 1px solid var(--border-color); }
  div { min-width: 0; overflow-wrap: anywhere; }
  p {
    margin: 0;
    color: var(--muted-text-color);
    font-size: 14px;
    line-height: 1.45;
  }
`;

const PickButton = styled(Example)`
  flex-shrink: 0;
  padding: 3px 8px;
  font-size: 13px;

  &[aria-pressed="true"] {
    border-color: var(--accent-color);
    background: var(--accent-soft-bg);
    font-weight: 700;
  }

  &:disabled { opacity: 0.6; cursor: default; }
`;

const TextAction = styled.button`
  padding: 3px 0;
  border: 0;
  background: transparent;
  color: var(--muted-text-color);
  font: inherit;
  font-size: 13px;
  cursor: pointer;

  &:hover { text-decoration: underline; }
`;

const SourceDetails = styled.details`
  margin-top: 4px;
  color: var(--muted-text-color);
  font-size: 13px;

  summary { cursor: pointer; }
  ul { margin: 4px 0; padding-left: 20px; }
  li + li { margin-top: 5px; }
  a { color: inherit; text-underline-offset: 2px; }
`;

const Composer = styled.form`
  grid-row: 3;
  display: grid;
  gap: 6px;
  padding: 8px clamp(12px, 3vw, 22px);
  border-top: 1px solid var(--border-color);

  textarea {
    display: block;
    width: 100%;
    min-height: 40px;
    max-height: 100px;
    padding: 8px 10px;
    resize: vertical;
    border: 1px solid var(--control-border);
    border-radius: 9px;
    color: inherit;
    font: inherit;
    line-height: 1.5;
  }

  > p { margin: 0; }
`;

const InputRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: 8px;
`;

const Count = styled.span`
  justify-self: end;
  color: var(--muted-text-color);
  font-size: 12px;
`;

const Picks = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 4px 10px;
  padding: 4px 8px;
  border-radius: 8px;
  background: var(--subtle-bg);
  color: var(--muted-text-color);
  font-size: 13px;

  > span { overflow-wrap: anywhere; }
  > div { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
`;

const Primary = styled.button`
  display: inline-block;
  padding: 9px 11px;
  border: 1px solid var(--button-bg);
  border-radius: 8px;
  background: var(--button-bg);
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;

  &:hover { background: var(--button-hover-bg); }
  &:disabled { opacity: 0.6; cursor: default; }
`;

function removeLegacyNotice(text, places) {
  if (!places?.length) return text;
  return text.replace(/^.+?에서 질문과 관련된 장소를 찾았어요\.(?: 관광지 소개에서 [^\n.]+ 정보는 확인하기 어려워요\.)?\s*/u, "");
}

function readConversation(storageKey) {
  if (!storageKey) return [];
  try {
    const messages = JSON.parse(sessionStorage.getItem(storageKey));
    return Array.isArray(messages) ? messages.map((message) => message.role === "assistant"
      ? { ...message, text: removeLegacyNotice(message.text, message.places) }
      : message) : [];
  } catch {
    return [];
  }
}

function saveConversation(storageKey, messages) {
  if (!storageKey) return;
  try {
    if (messages.length) sessionStorage.setItem(storageKey, JSON.stringify(messages));
    else sessionStorage.removeItem(storageKey);
  } catch {
    // The conversation remains usable in memory when session storage is unavailable.
  }
}

export default function TravelAssistant() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const memberId = currentMemberId();
  const storageKey = memberId ? `travel-assistant:${memberId}` : null;
  const [messages, setMessages] = useState(() => readConversation(storageKey));
  const [draft, setDraft] = useState(() => typeof state?.question === "string" ? state.question : "");
  const [selected, setSelected] = useState([]);
  const [isPicking, setIsPicking] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  const conversation = useRef(null);
  const input = useRef(null);
  const canPickPlaces = new Set(messages.flatMap(({ places }) =>
    (places ?? []).map(({ contentId }) => contentId))).size >= 2;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const view = conversation.current;
    const latest = view?.lastElementChild;
    if (!messages.length || !latest) return;

    const padding = Number.parseFloat(getComputedStyle(view).paddingTop);
    view.scrollTop = latest.offsetHeight + padding * 2 > view.clientHeight
      ? latest.offsetTop - padding
      : view.scrollHeight;
  }, [messages, isSending]);

  function resetConversation() {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setSelected([]);
    setIsPicking(false);
    setDraft("");
    setError("");
    setIsSending(false);
    saveConversation(storageKey, []);
    input.current?.focus({ preventScroll: true });
  }

  function togglePlace(place) {
    setSelected((current) => {
      if (current.some(({ contentId }) => contentId === place.contentId)) {
        return current.filter(({ contentId }) => contentId !== place.contentId);
      }
      return current.length < 2 ? [...current, place] : current;
    });
  }

  function submitQuestion(value) {
    const question = value.trim();
    if (!question) return;

    if (!storageKey) {
      navigate("/login", { state: { returnTo: "/travel-assistant", question, sendImmediately: true } });
      return;
    }
    void sendQuestion(question);
  }

  function handleInputKeyDown(event) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  async function sendQuestion(value) {
    const question = value.trim();
    if (!storageKey || !question || request.current) return;

    const controller = new AbortController();
    request.current = controller;
    const userMessage = { id: (messages.at(-1)?.id ?? 0) + 1, role: "user", text: question };
    const nextMessages = [...messages, userMessage];
    const history = messages.slice(-8).map(({ role, text, places }) => ({
      role,
      text: [text, ...(places ?? []).map(({ title }) => title)].join("\n").slice(0, 1200),
    }));

    setMessages(nextMessages);
    setIsSending(true);
    setDraft("");
    setError("");
    try {
      const { data } = await AxiosApi.askTravelAssistant({ message: question, history }, controller.signal);
      if (controller.signal.aborted) return;
      if (typeof data?.answer !== "string" || !Array.isArray(data.places) || (!data.answer.trim() && !data.places.length)) {
        throw new Error("Invalid travel answer");
      }
      const updated = [...nextMessages, {
        id: userMessage.id + 1, role: "assistant", text: removeLegacyNotice(data.answer, data.places), places: data.places,
      }].slice(-20);
      setMessages(updated);
      saveConversation(storageKey, updated);
    } catch (cause) {
      if (controller.signal.aborted) return;
      setMessages(messages);
      setDraft(question);
      setError(cause.response?.status === 503
        ? "여행 도우미를 잠시 사용할 수 없어요. 잠시 후 다시 시도해 주세요."
        : "여행 답변을 가져오지 못했어요. 다시 시도해 주세요.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setIsSending(false);
        input.current?.focus({ preventScroll: true });
      }
    }
  }

  const sendRestoredQuestion = useEffectEvent((question) => {
    navigate("/travel-assistant", { replace: true });
    void sendQuestion(question);
  });

  useEffect(() => {
    if (!storageKey || !state?.sendImmediately || typeof state.question !== "string") return;

    const timer = window.setTimeout(() => sendRestoredQuestion(state.question), 0);
    return () => window.clearTimeout(timer);
  }, [state, storageKey]);

  return (
    <Page>
      <Panel aria-label="여행 채팅">
        {messages.length > 0 && (
          <Toolbar>
            {canPickPlaces && !isPicking && (
              <TextAction type="button" onClick={() => setIsPicking(true)}>투표로 가져가기</TextAction>
            )}
            <ResetButton type="button" onClick={resetConversation}>새 대화</ResetButton>
          </Toolbar>
        )}

        <Conversation ref={conversation} role="log" aria-label="여행 대화" tabIndex={0}>
          {messages.length === 0 && (
            <ChatStart>
              <StartMascot><img src={travelAssistantRobot} alt="" width="384" height="351" /></StartMascot>
              <Examples role="group" aria-label="예시 질문">
                {examples.map((example) => (
                  <Example key={example} type="button" onClick={() => submitQuestion(example)}>{example}</Example>
                ))}
              </Examples>
            </ChatStart>
          )}
          {messages.map(({ id, role, text, places }) => (
            <Message key={id} $user={role === "user"} aria-label={role === "user" ? "내 질문" : "도우미 답변"}>
              {role === "assistant" && <Avatar src={travelAssistantRobot} alt="" />}
              <MessageBody>
                {text && <p>{text}</p>}
                {places?.length > 0 && (
                  <>
                    <Places aria-label="추천 여행지">
                      {places.map((place) => {
                        const picked = selected.some(({ contentId }) => contentId === place.contentId);
                        return (
                          <Place key={place.contentId}>
                            <div>
                              <strong>{place.title}</strong>
                              {place.reason && <p>{place.reason}</p>}
                            </div>
                            {isPicking && (
                              <PickButton type="button" aria-label={`${place.title} 후보 선택`}
                                aria-pressed={picked} disabled={!picked && selected.length === 2}
                                onClick={() => togglePlace(place)}>
                                {picked ? "선택됨" : "선택"}
                              </PickButton>
                            )}
                          </Place>
                        );
                      })}
                    </Places>
                    <SourceDetails>
                      <summary>주소·출처 보기</summary>
                      <ul>
                        {places.map((place) => (
                          <li key={place.contentId}>
                            <strong>{place.title}</strong>{place.address && <> · {place.address}</>}
                            {(place.evidence || place.reason) && <div>{place.evidence || place.reason}</div>}
                          </li>
                        ))}
                      </ul>
                      <a href="https://www.data.go.kr/data/15101578/openapi.do">자료 제공 · 한국관광공사 TourAPI</a>
                    </SourceDetails>
                  </>
                )}
              </MessageBody>
            </Message>
          ))}
          {isSending && (
            <Message>
              <Avatar src={travelAssistantRobot} alt="" />
              <MessageBody><p>관광지 자료를 찾고 있어요…</p></MessageBody>
            </Message>
          )}
        </Conversation>

        <Composer onSubmit={(event) => {
          event.preventDefault();
          submitQuestion(draft);
        }}>
          {isPicking && (
            <Picks>
              <span>{selected.length ? selected.map(({ title }) => title).join(" · ") : "투표 후보를 두 곳 골라주세요."}</span>
              <div>
                {selected.length === 2 && (
                  <Primary as={Link} to="/votes/new" state={{ assistantPlaces: selected }}>이 후보로 투표 만들기</Primary>
                )}
                <TextAction type="button" onClick={() => {
                  setIsPicking(false);
                  setSelected([]);
                }}>선택 닫기</TextAction>
              </div>
            </Picks>
          )}
          <FormFeedback>{error}</FormFeedback>
          <InputRow>
            <textarea id="travel-question" aria-label="여행 질문" ref={input} value={draft} rows={1} maxLength={maxQuestionLength}
              readOnly={isSending} placeholder="여행에 대해 물어보세요."
              onKeyDown={handleInputKeyDown}
              onChange={(event) => setDraft(event.target.value)} />
            {memberId ? (
              <Primary type="submit" disabled={!draft.trim() || isSending}>질문 보내기</Primary>
            ) : <Primary as={Link} to="/login" state={{ returnTo: "/travel-assistant", question: draft }}>로그인하고 질문하기</Primary>}
          </InputRow>
          {draft.length >= 450 && <Count>{draft.length}/{maxQuestionLength}자</Count>}
        </Composer>
      </Panel>
    </Page>
  );
}
