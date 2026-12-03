import { useId, useRef, useState } from "react";
import styled from "styled-components";
import AxiosApi from "../../api/AxiosApi";
import { currentMemberId } from "../../api/currentMemberId.jsx";
import { Dialog, DialogActions } from "../common/Dialog.jsx";
import FormFeedback from "../common/FormFeedback.jsx";

const Item = styled.div`
  padding: 20px 0;
  border-bottom: 1px solid var(--border-color);
`;

const Writer = styled.div`
  font-size: 13px;
  font-weight: 600;
`;

const CommentRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
`;

const Content = styled.p`
  flex: 1;
  min-width: 0;
  margin: 12px 0;
  font-size: 14px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const DateText = styled.span`
  font-size: 12px;
  color: var(--muted-text-color);
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
  gap: 10px;
  margin-top: 8px;
`;

const ActionButton = styled.button`
  border: 0;
  background: transparent;
  padding: 4px 0;
  color: var(--muted-text-color);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover:not(:disabled) {
    color: ${({ $danger }) => ($danger ? "var(--danger-color)" : "var(--text-color)")};
  }

  &:focus-visible {
    color: var(--text-color);
    outline: 2px solid var(--focus-color);
    outline-offset: 4px;
    border-radius: 2px;
  }

  &:disabled {
    color: var(--disabled-color);
    cursor: wait;
  }
`;

const EditInput = styled.textarea`
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  min-height: 80px;
  margin: 8px 0;
  padding: 10px;
  border: 1px solid var(--control-border);
  border-radius: 6px;
  font: inherit;
  font-size: 14px;
  resize: vertical;

  &:focus {
    outline: 2px solid var(--focus-color);
    outline-offset: 2px;
  }
`;

const ErrorText = styled.p`
  color: var(--danger-color);
  font-size: 13px;
`;

const CommentItem = ({ comment, onDeleted, onUpdated }) => {
  const dialogId = useId();
  const deleteDialogRef = useRef(null);
  const [deleteError, setDeleteError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isAuthor = currentMemberId() === String(comment.memberId);

  const handleSave = async () => {
    if (isSaving || isDeleting) return;
    const content = draft.trim();
    if (!content || content.length > 1000) {
      setErrorMessage("댓글은 1~1000자로 입력해주세요.");
      return;
    }
    setIsSaving(true);
    setErrorMessage("");
    try {
      const response = await AxiosApi.commentUpdate(comment.pollId, comment.commentId, content);
      onUpdated(response.data);
      setIsEditing(false);
    } catch (error) {
      const status = error.response?.status;
      setErrorMessage(status === 401 ? "다시 로그인해주세요." :
        status === 403 ? "작성자만 수정할 수 있습니다." :
        status === 404 ? "댓글을 찾을 수 없습니다. 페이지를 새로고침해주세요." :
        "댓글 수정에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isDeleting || isSaving) return;

    setIsDeleting(true);
    setDeleteError("");
    try {
      await AxiosApi.commentDelete(comment.pollId, comment.commentId);
      deleteDialogRef.current?.close();
      onDeleted(comment.commentId);
    } catch (error) {
      const status = error.response?.status;
      if (status === 401) {
        setDeleteError("로그인이 필요합니다. 다시 로그인해주세요.");
      } else if (status === 403) {
        setDeleteError("작성자만 삭제할 수 있습니다.");
      } else if (status === 404) {
        setDeleteError("댓글을 찾을 수 없습니다. 페이지를 새로고침해주세요.");
      } else {
        setDeleteError("댓글 삭제에 실패했습니다. 다시 시도해주세요.");
      }
    } finally {
      setIsDeleting(false);
    }
  };
  return (
    <Item>
      <Writer>{comment.nickname || "익명"}</Writer>
      <CommentRow>
        {isEditing ? (
          <EditInput
            aria-label="댓글 수정 내용"
            autoFocus
            value={draft}
            maxLength={1000}
            disabled={isSaving}
            onChange={(event) => setDraft(event.target.value)}
          />
        ) : <Content>{comment.content}</Content>}
        {isAuthor && (
          <Actions>
            {isEditing ? (
              <>
                <ActionButton type="button" disabled={isSaving} onClick={handleSave}>
                  {isSaving ? "저장 중..." : "저장"}
                </ActionButton>
                <ActionButton type="button" disabled={isSaving} onClick={() => {
                  setIsEditing(false);
                  setErrorMessage("");
                }}>취소</ActionButton>
              </>
            ) : (
              <>
                <ActionButton type="button" disabled={isDeleting} onClick={() => {
                  setDraft(comment.content);
                  setErrorMessage("");
                  setIsEditing(true);
                }}>수정</ActionButton>
                <span aria-hidden="true" style={{ color: "var(--control-border)", alignSelf: "center" }}>·</span>
                <ActionButton $danger type="button" disabled={isDeleting} onClick={() => {
                  setDeleteError("");
                  deleteDialogRef.current?.showModal();
                }}>
                  {isDeleting ? "삭제 중..." : "삭제"}
                </ActionButton>
              </>
            )}
          </Actions>
        )}
      </CommentRow>
      {isAuthor && (
        <Dialog
          ref={deleteDialogRef}
          aria-labelledby={`${dialogId}-title`}
          aria-describedby={`${dialogId}-description`}
          onCancel={(event) => {
            if (isDeleting) event.preventDefault();
          }}
        >
          <h2 id={`${dialogId}-title`}>댓글을 삭제할까요?</h2>
          <p id={`${dialogId}-description`}>삭제한 댓글은 복구할 수 없어요.</p>
          <FormFeedback>{deleteError}</FormFeedback>
          <DialogActions>
            <ActionButton type="button" autoFocus disabled={isDeleting} onClick={() => deleteDialogRef.current?.close()}>
              취소
            </ActionButton>
            <ActionButton $danger type="button" disabled={isDeleting} onClick={handleDelete}>
              {isDeleting ? "삭제 중…" : "삭제하기"}
            </ActionButton>
          </DialogActions>
        </Dialog>
      )}
      <DateText>{new Date(comment.regDate).toLocaleString("ko-KR")}</DateText>
      {errorMessage && <ErrorText role="alert">{errorMessage}</ErrorText>}
    </Item>
  );
};

export default CommentItem;
