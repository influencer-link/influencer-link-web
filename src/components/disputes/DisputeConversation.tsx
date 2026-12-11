"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText, Loader2, MessageSquare, Paperclip, Send } from "lucide-react";
import {
  getBrandDisputeMessagesAction,
  postBrandDisputeMessageAction,
  uploadBrandDealEvidenceAction,
} from "@/actions/brand-actions";
import {
  getInfluencerDisputeMessagesAction,
  postInfluencerDisputeMessageAction,
  uploadInfluencerDealEvidenceAction,
} from "@/actions/influencer-actions";

type Role = "brand" | "influencer";

interface Attachment {
  url: string;
  fileName?: string;
  mimeType?: string;
  bytes?: number;
}

interface DisputeMessage {
  id: string;
  body?: string;
  senderRole?: string;
  createdAt: string;
  metadata?: unknown;
}

interface Props {
  disputeId: string;
  dealId: string;
  role: Role;
  isResolved: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

function getMetadata(message: DisputeMessage) {
  return isRecord(message.metadata) ? message.metadata : {};
}

function getAttachments(message: DisputeMessage): Attachment[] {
  const attachments = getMetadata(message).attachments;
  if (!Array.isArray(attachments)) return [];
  return attachments.flatMap((item) => {
    if (!isRecord(item) || !isHttpUrl(item.url)) return [];
    return [{
      url: item.url,
      ...(typeof item.fileName === "string" ? { fileName: item.fileName } : {}),
      ...(typeof item.mimeType === "string" ? { mimeType: item.mimeType } : {}),
      ...(typeof item.bytes === "number" ? { bytes: item.bytes } : {}),
    }];
  });
}

function formatBytes(bytes?: number) {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DisputeConversation({
  disputeId,
  dealId,
  role,
  isResolved,
}: Props) {
  const [messages, setMessages] = useState<DisputeMessage[]>([]);
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [shareWithBoth, setShareWithBoth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshMessages = useCallback(async () => {
    try {
      const response =
        role === "brand"
          ? await getBrandDisputeMessagesAction(disputeId)
          : await getInfluencerDisputeMessagesAction(disputeId);
      setMessages(
        Array.isArray(response.messages)
          ? response.messages.filter(
              (message): message is DisputeMessage =>
                isRecord(message) &&
                typeof message.id === "string" &&
                typeof message.createdAt === "string",
            )
          : [],
      );
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load dispute messages.",
      );
    } finally {
      setLoading(false);
    }
  }, [disputeId, role]);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void refreshMessages(), 0);
    const interval = window.setInterval(() => void refreshMessages(), 10000);
    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(interval);
    };
  }, [refreshMessages]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim() && !file) return;
    setSending(true);
    setError(null);
    try {
      const attachments: Attachment[] = [];
      if (file) {
        const uploaded =
          role === "brand"
            ? await uploadBrandDealEvidenceAction(dealId, file)
            : await uploadInfluencerDealEvidenceAction(dealId, file);
        attachments.push({
          url: uploaded.attachmentUrl,
          fileName: uploaded.fileName,
          mimeType: uploaded.attachmentMimeType,
          bytes: uploaded.attachmentBytes,
        });
      }

      const payload = {
        content: content.trim(),
        shareWithBoth,
        attachments,
      };
      if (role === "brand") {
        await postBrandDisputeMessageAction(disputeId, payload);
      } else {
        await postInfluencerDisputeMessageAction(disputeId, payload);
      }
      setContent("");
      setFile(null);
      setShareWithBoth(false);
      await refreshMessages();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not submit your dispute response.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-background/70">
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <MessageSquare className="h-4 w-4 text-primary" />
        <h3 className="text-xs font-black uppercase tracking-wider text-foreground">
          Dispute messages
        </h3>
        <span className="ml-auto text-[10px] text-muted-foreground">
          Updates automatically
        </span>
      </header>

      <div className="max-h-80 space-y-3 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Loading dispute messages…
          </div>
        ) : messages.length === 0 ? (
          <p className="text-xs text-muted-foreground">No dispute messages yet.</p>
        ) : (
          messages.map((message) => {
            const metadata = getMetadata(message);
            const attachments = getAttachments(message);
            const isAdmin = message.senderRole === "ADMIN";
            const isEvidenceRequest = metadata.kind === "EVIDENCE_REQUEST";
            const isEvidence = metadata.kind === "EVIDENCE_SUBMISSION";
            const sender =
              isAdmin
                ? "InfluenceHub Admin"
                : message.senderRole === "BRAND"
                  ? "Brand"
                  : message.senderRole === "INFLUENCER"
                    ? "Influencer"
                    : "Participant";
            return (
              <article
                key={message.id}
                className={`max-w-[95%] rounded-xl border p-3 ${
                  isAdmin
                    ? "ml-auto border-primary/20 bg-primary/5"
                    : "border-border bg-muted/30"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] font-black uppercase tracking-wider text-foreground">
                    {sender}
                    {isEvidenceRequest && " · Evidence requested"}
                    {isEvidence && " · Evidence submitted"}
                  </p>
                  <time className="text-[10px] text-muted-foreground">
                    {new Date(message.createdAt).toLocaleString()}
                  </time>
                </div>
                {message.body && (
                  <p className="mt-2 whitespace-pre-wrap break-words text-xs text-foreground/80">
                    {message.body}
                  </p>
                )}
                {attachments.map((attachment, index) => (
                  <a
                    key={`${message.id}-${index}`}
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs text-primary hover:underline"
                  >
                    {attachment.mimeType?.startsWith("image/") ? (
                      <Paperclip className="h-4 w-4 shrink-0" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0" />
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      {attachment.fileName || "Open evidence"}
                    </span>
                    {formatBytes(attachment.bytes) && (
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {formatBytes(attachment.bytes)}
                      </span>
                    )}
                  </a>
                ))}
              </article>
            );
          })
        )}
      </div>

      {error && (
        <p role="alert" className="mx-4 mb-3 rounded-lg bg-destructive/5 p-2 text-xs text-destructive">
          {error}
        </p>
      )}

      {!isResolved && (
        <form onSubmit={handleSubmit} className="space-y-3 border-t border-border p-4">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            maxLength={5000}
            rows={2}
            placeholder="Reply to the admin or explain your evidence..."
            aria-label="Dispute response"
            className="w-full resize-y rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
            disabled={sending}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[10px] font-bold text-primary">
              <Paperclip className="h-3.5 w-3.5" />
              Attach evidence
              <input
                type="file"
                className="sr-only"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                disabled={sending}
              />
            </label>
            {file && (
              <span className="max-w-48 truncate text-[10px] text-muted-foreground">
                {file.name}
              </span>
            )}
            <label className="ml-auto inline-flex items-center gap-2 text-[10px] text-muted-foreground">
              <input
                type="checkbox"
                checked={shareWithBoth}
                onChange={(event) => setShareWithBoth(event.target.checked)}
                disabled={sending}
                className="accent-primary"
              />
              Share with both parties
            </label>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] text-muted-foreground">
              By default, only you and the admin can see your response.
            </p>
            <button
              type="submit"
              disabled={sending || (!content.trim() && !file)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Send response
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
