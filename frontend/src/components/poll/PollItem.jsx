import styled from "styled-components";
import { Link } from "react-router-dom";

const PollCard = styled.article`
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 14px clamp(12px, 2vw, 18px) 16px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--card-bg);
  color: inherit;
  transition: background 0.2s;
  &:hover {
    background: var(--card-hover-bg);
  }
`;
const StatusBadge = styled.span`
  display: inline-block;
  align-self: flex-start;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  background: ${({ $closed }) => ($closed ? "var(--subtle-bg)" : "var(--success-bg)")};
  color: ${({ $closed }) => ($closed ? "var(--muted-text-color)" : "var(--success-color)")};
`;
const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
`;
const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;
const VoteCount = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: var(--muted-text-color);
  white-space: nowrap;
`;
const FavoriteButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 32px;
  min-height: 30px;
  padding: 3px 6px;
  border: 1px solid var(--control-border);
  border-radius: 7px;
  background: var(--card-bg);
  color: var(--muted-text-color);
  cursor: pointer;
  font-size: 19px;
  line-height: 1;
  &[aria-pressed="true"],
  &:hover:not(:disabled) {
    border-color: var(--favorite-border);
    background: var(--favorite-bg);
    color: var(--favorite-color);
  }
  &:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: 2px;
  }
  &:disabled {
    cursor: wait;
    opacity: 0.55;
  }
`;
const PollInfo = styled.div`
  display: grid;
  gap: 12px;
  margin: 8px 0 12px;
`;
const PollContentLink = styled(Link)`
  display: grid;
  gap: 12px;
  color: inherit;
  text-decoration: none;
  &:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: 3px;
  }
`;
const PollTitleRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
`;
const PollTitle = styled.h3`
  min-width: 0;
  margin: 0;
  font-size: clamp(17px, 2.2vw, 20px);
  font-weight: 700;
  line-height: 1.35;
  color: var(--text-color);
  word-break: keep-all;
  overflow-wrap: anywhere;
`;
const NewLabel = styled.span`
  flex: none;
  color: var(--danger-color);
  font-size: 11px;
  font-weight: 700;
`;
const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
`;
const OptionMedia = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  justify-items: center;
  width: 100%;
  min-width: 0;
  aspect-ratio: 2 / 1;
  min-height: 84px;
  padding: 4px 6px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--subtle-bg);
  color: var(--muted-text-color);
  font-size: 13px;
`;
const OptionImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;
const WinnerBadge = styled.span`
  position: absolute;
  top: 6px;
  left: 6px;
  max-width: calc(100% - 12px);
  padding: 3px 7px;
  border: 1px solid var(--favorite-border);
  border-radius: 5px;
  background: var(--favorite-bg);
  color: var(--favorite-color);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.35;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;
const ImagePlaceholder = styled.span`
  align-self: center;
`;
const OptionLabel = styled.div`
  position: relative;
  grid-row: 2;
  min-width: 0;
  max-width: 100%;
  padding: 4px 9px;
  overflow: hidden;
  border-radius: 999px;
  background: rgb(255 255 255 / 94%);
  color: #17231d;
  font-size: 13px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
const OptionLetter = styled.span`
  color: ${({ $second }) => ($second ? "#bd4e3d" : "#086646")};
`;
const CardFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-top: auto;
`;
const Deadline = styled.span`
  font-size: 13px;
  color: var(--muted-text-color);
`;
const ResultNote = styled.span`
  padding: 3px 7px;
  border-radius: 4px;
  background: var(--subtle-bg);
  color: var(--text-color);
  font-size: 12px;
  font-weight: 600;
`;

const PollItem = ({
  poll,
  isClosed,
  isNew,
  isFavorite = false,
  onToggleFavorite,
  favoriteLoading = false,
  isLoggedIn = false,
}) => {
  const result = isClosed ? poll.closedResult : null;

  const handleFavoriteClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onToggleFavorite?.(poll.pollId);
  };

  return (
    <PollCard>
      <CardHeader>
        <StatusBadge $closed={isClosed}>
          {isClosed ? "마감" : "진행 중"}
        </StatusBadge>

        <HeaderActions>
          <VoteCount>
            <span aria-hidden="true">👥</span> {poll.totalVotes ?? 0}명 참여
          </VoteCount>
          <FavoriteButton
            type="button"
            aria-label={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
            aria-pressed={isFavorite}
            title={
              !isLoggedIn
                ? "로그인 후 즐겨찾기를 사용할 수 있습니다."
                : isFavorite
                ? "즐겨찾기 해제"
                : "즐겨찾기"
            }
            onClick={handleFavoriteClick}
            disabled={favoriteLoading}
          >
            {isFavorite ? "★" : "☆"}
          </FavoriteButton>
        </HeaderActions>
      </CardHeader>

      <PollInfo>
        <PollContentLink to={`/votes/${poll.pollId}`}>
          <PollTitleRow>
            <PollTitle title={poll.title}>{poll.title}</PollTitle>
            {isNew && <NewLabel>NEW</NewLabel>}
          </PollTitleRow>

          <OptionGrid>
            {["A", "B"].map((label, index) => {
              const option = poll.options?.[index];
              const imageUrl = option?.imageUrl?.trim();
              return (
                <OptionMedia key={label}>
                  {imageUrl ? (
                    <OptionImage src={imageUrl} alt="" loading="lazy" />
                  ) : (
                    <ImagePlaceholder>이미지 준비중</ImagePlaceholder>
                  )}
                  <OptionLabel
                    title={
                      option?.content ? `${label} ${option.content}` : undefined
                    }
                  >
                    <OptionLetter $second={index === 1}>{label}</OptionLetter>
                    {option?.content && ` ${option.content}`}
                  </OptionLabel>
                  {result?.winningOptionId != null && result.winningOptionId === option?.optionId && (
                    <WinnerBadge>
                      최다 득표 · {result.topVoteCount.toLocaleString("ko-KR")}표
                    </WinnerBadge>
                  )}
                </OptionMedia>
              );
            })}
          </OptionGrid>
        </PollContentLink>
      </PollInfo>

      <CardFooter>
        <Deadline>
          마감일: {new Date(poll.deadline).toLocaleString("ko-KR")}
        </Deadline>
        {result && result.winningOptionId == null && (
          <ResultNote>
            {result.topVoteCount === 0
              ? "투표 없음"
              : `동률 · 각 ${result.topVoteCount.toLocaleString("ko-KR")}표`}
          </ResultNote>
        )}
      </CardFooter>
    </PollCard>
  );
};

export default PollItem;
