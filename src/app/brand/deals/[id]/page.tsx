"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Paperclip,
  Send,
  Loader2,
  Download,
  FileIcon,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useBrandSession } from "@/contexts/brand-session";
import {
  getBrandDealAction,
  approveBrandWorkAction,
  requestBrandWorkRevisionAction,
  markBrandDealInProgressAction,
  completeBrandDealAction,
  postBrandDealReviewAction,
  withdrawBrandDealAction,
  openBrandDealDisputeAction,
  uploadBrandDealEvidenceAction,
} from "@/actions/brand-actions";
import { useDealSocket } from "@/hooks/useDealSocket";
import { getAuthToken } from "@/lib/auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { BrandDealDto, DealMessageDto } from "@/lib/brand-api";
import DisputeConversation from "@/components/disputes/DisputeConversation";

function currency(amount?: number | null, code?: string | null) {
  if (amount == null) return "Not set";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: code || "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function prettyStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (s) => s.toUpperCase());
}

function statusTone(status: string) {
  if (status === "NEGOTIATING")
    return "bg-amber-500/10 text-amber-600 border-amber-500/20";
  if (status === "AGREED" || status === "IN_PROGRESS") {
    return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
  }
  if (status === "WORK_SUBMITTED")
    return "bg-blue-500/10 text-blue-600 border-blue-500/20";
  if (status === "COMPLETED")
    return "bg-primary/10 text-primary border-primary/20";
  if (status === "CANCELLED")
    return "bg-destructive/10 text-destructive border-destructive/20";
  return "bg-muted text-muted-foreground border-border/60";
}

function formatFileSize(bytes?: number | null) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

function formatDate(date: string | Date) {
  const d = new Date(date);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) {
    return d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleString(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  });
}

interface MessageBubbleProps {
  message: DealMessageDto;
  isOwn: boolean;
}

function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const isImage = message.attachmentMimeType?.startsWith("image/");

  return (
    <div className={cn("flex gap-3 mb-3", isOwn && "flex-row-reverse")}>
      <div
        className={cn(
          "max-w-[280px] flex flex-col gap-1",
          isOwn ? "items-end" : "items-start",
        )}
      >
        {message.isSystem ? (
          <div className="px-3 py-1.5 bg-muted/50 text-muted-foreground text-xs rounded-full text-center">
            {message.body}
          </div>
        ) : (
          <>
            {isImage && message.attachmentUrl ? (
              <img
                src={message.attachmentUrl}
                alt="attachment"
                className="max-w-[280px] rounded-lg border"
              />
            ) : message.attachmentUrl ? (
              <a
                href={message.attachmentUrl}
                download
                className="flex items-center gap-2 p-2 bg-muted rounded-lg hover:bg-muted/80 text-xs w-full"
              >
                <FileIcon className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 overflow-hidden">
                  <div className="truncate text-muted-foreground">File</div>
                  <div className="text-xs text-muted-foreground/70">
                    {formatFileSize(message.attachmentBytes)}
                  </div>
                </div>
                <Download className="w-4 h-4 flex-shrink-0" />
              </a>
            ) : null}
            {message.body && (
              <div
                className={cn(
                  "px-3 py-2 rounded-lg break-words",
                  isOwn
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground",
                )}
              >
                {message.body}
              </div>
            )}
            <div className="text-xs text-muted-foreground mt-1">
              {formatDate(message.createdAt)}
            </div>
          </>
        )}
        {message.id && message.id.includes("pending") && (
          <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
        )}
      </div>
    </div>
  );
}

export default function BrandDealPage() {
  const { id } = useParams();
  const dealId = String(id);
  const router = useRouter();
  const { loading: sessionLoading } = useBrandSession();
  const token = getAuthToken("brand");
  const [deal, setDeal] = useState<BrandDealDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeEvidenceFile, setDisputeEvidenceFile] = useState<File | null>(null);
  const [uploadedDisputeEvidence, setUploadedDisputeEvidence] = useState<{
    attachmentUrl: string;
    attachmentMimeType: string;
    attachmentBytes: number;
    fileName: string;
  } | null>(null);
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    connected,
    isTyping,
    typingUser,
    sendMessage,
    sendFile,
    emitTyping,
  } = useDealSocket({
    dealId,
    role: "brand",
    initialMessages: deal?.messages || [],
    token: token || "",
  });

  // Load deal
  useEffect(() => {
    const loadDeal = async () => {
      try {
        const res = await getBrandDealAction(dealId);
        setDeal(res.deal);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load deal");
      } finally {
        setLoading(false);
      }
    };

    if (!sessionLoading && dealId) {
      loadDeal();
    }
  }, [dealId, sessionLoading]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messageListRef.current) {
      requestAnimationFrame(() => {
        if (messageListRef.current) {
          messageListRef.current.scrollTop =
            messageListRef.current.scrollHeight;
        }
      });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!connected) {
      toast.error("Not connected");
      return;
    }

    try {
      setIsUploading(true);
      if (pendingFile) {
        await sendFile(pendingFile);
        setPendingFile(null);
      }
      if (draft.trim()) {
        await sendMessage(draft.trim());
      }
      setDraft("");
      emitTyping(false);
    } catch (error) {
      toast.error("Failed to send message");
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenDispute = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reason = disputeReason.trim();
    if (reason.length < 10 || reason.length > 2000) {
      toast.error("Reason must be between 10 and 2000 characters.");
      return;
    }

    setIsSubmittingDispute(true);
    try {
      let evidenceAttachment = uploadedDisputeEvidence;
      if (disputeEvidenceFile && !evidenceAttachment) {
        evidenceAttachment = await uploadBrandDealEvidenceAction(
          dealId,
          disputeEvidenceFile,
        );
        setUploadedDisputeEvidence(evidenceAttachment);
      }

      const evidence = evidenceAttachment
        ? {
            attachments: [
              {
                url: evidenceAttachment.attachmentUrl,
                fileName: evidenceAttachment.fileName,
                mimeType: evidenceAttachment.attachmentMimeType,
                bytes: evidenceAttachment.attachmentBytes,
              },
            ],
          }
        : undefined;
      const { dispute } = await openBrandDealDisputeAction(dealId, {
        reason,
        ...(evidence ? { evidence } : {}),
      });
      setDeal((current) =>
        current
          ? { ...current, status: "DISPUTED", disputes: [dispute] }
          : current,
      );
      setDisputeReason("");
      setDisputeEvidenceFile(null);
      setUploadedDisputeEvidence(null);
      toast.success("Dispute raised successfully.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to raise dispute");
    } finally {
      setIsSubmittingDispute(false);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file.size > 25 * 1024 * 1024) {
      toast.error("File is too large (max 25 MB)");
      return;
    }
    setPendingFile(file);
  };

  const handleDisputeEvidenceSelect = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.currentTarget.files?.[0] ?? null;
    setUploadedDisputeEvidence(null);
    if (file && file.size > 25 * 1024 * 1024) {
      toast.error("Evidence file is too large (max 25 MB).");
      event.currentTarget.value = "";
      setDisputeEvidenceFile(null);
      return;
    }
    setDisputeEvidenceFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === "file" && items[i].type.startsWith("image/")) {
        const file = items[i].getAsFile();
        if (file) handleFileSelect(file);
        break;
      }
    }
  };

  if (sessionLoading || loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !deal) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] gap-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <div className="text-center">
          <h2 className="text-lg font-semibold">Deal not found</h2>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
        <Button onClick={() => router.back()}>Go back</Button>
      </div>
    );
  }

  const influencer = deal.influencerUser?.influencerProfile;
  const isOnline = true; // TODO: Get from onlineUsers
  const activeDispute = deal.disputes?.find((dispute) =>
    ["OPEN", "UNDER_REVIEW"].includes(dispute.status),
  );
  const canRaiseDispute =
    ["AGREED", "IN_PROGRESS"].includes(deal.status) && !activeDispute;

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-0 rounded-[2.5rem] border bg-card/30 overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b">
        <div className="flex items-center gap-4 flex-1">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3">
            {influencer?.avatarUrl && (
              <img
                src={influencer.avatarUrl}
                alt={influencer.displayName || "Influencer"}
                className="w-10 h-10 rounded-full"
              />
            )}
            <div>
              <h1 className="text-sm font-semibold">
                {influencer?.displayName || deal.influencerUser?.email}
              </h1>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div
                  className={cn(
                    "w-2 h-2 rounded-full",
                    isOnline ? "bg-emerald-500" : "bg-muted",
                  )}
                />
                {isOnline ? "Online" : "Offline"}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-muted-foreground">Amount</div>
            <div className="text-sm font-semibold">
              {currency(deal.agreedAmount, deal.currency)}
            </div>
          </div>
          <div
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border",
              statusTone(deal.status),
            )}
          >
            {prettyStatus(deal.status)}
          </div>
          {!connected && (
            <div className="flex items-center gap-2 text-xs text-amber-600">
              <Loader2 className="w-3 h-3 animate-spin" />
              Connecting...
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden gap-0">
        {/* Left Sidebar */}
        <div className="w-[280px] border-r flex flex-col overflow-y-auto shrink-0 p-4 gap-4">
          {/* Deal Overview */}
          <div className="rounded-lg border p-3 gap-3 flex flex-col">
            <div className="text-xs font-semibold text-muted-foreground uppercase">
              Deal Overview
            </div>
            {influencer && (
              <div className="flex gap-2">
                {influencer.avatarUrl && (
                  <img
                    src={influencer.avatarUrl}
                    alt="avatar"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                )}
                {!influencer.avatarUrl && (
                  <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {influencer.displayName?.[0]?.toUpperCase() ||
                      influencer.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <div className="text-xs font-medium">
                    {influencer.displayName || deal.influencerUser?.email}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    @{influencer.username}
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">
                  {currency(deal.agreedAmount, deal.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium">{prettyStatus(deal.status)}</span>
              </div>
            </div>
          </div>

          {/* Work Status Card */}
          <div className="rounded-lg border p-3 gap-3 flex flex-col">
            <div className="text-xs font-semibold text-muted-foreground uppercase">
              Work Status
            </div>
            <div className="space-y-2 text-xs">
              {deal.status === "WORK_SUBMITTED" && (
                <>
                  <p className="text-muted-foreground">
                    Influencer has submitted their work. Review and approve or
                    request revisions.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 h-8"
                      disabled={isBusy}
                      onClick={async () => {
                        setIsBusy(true);
                        try {
                          await approveBrandWorkAction(dealId);
                          const res = await getBrandDealAction(dealId);
                          setDeal(res.deal);
                          toast.success("Work approved and payment processed!");
                        } catch (e) {
                          toast.error(
                            e instanceof Error
                              ? e.message
                              : "Failed to approve work",
                          );
                        } finally {
                          setIsBusy(false);
                        }
                      }}
                    >
                      {isBusy ? "Processing..." : "Approve & Pay"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 h-8"
                      disabled={isBusy}
                      onClick={async () => {
                        setIsBusy(true);
                        try {
                          await requestBrandWorkRevisionAction(dealId);
                          const res = await getBrandDealAction(dealId);
                          setDeal(res.deal);
                          toast.success("Revision request sent!");
                        } catch (e) {
                          toast.error(
                            e instanceof Error
                              ? e.message
                              : "Failed to request revision",
                          );
                        } finally {
                          setIsBusy(false);
                        }
                      }}
                    >
                      {isBusy ? "Sending..." : "Request Changes"}
                    </Button>
                  </div>
                </>
              )}
              {deal.status === "IN_PROGRESS" && (
                <p className="text-muted-foreground">
                  Waiting for influencer to mark work as complete.
                </p>
              )}
              {deal.status === "COMPLETED" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-emerald-600">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Deal completed</span>
                  </div>
                  <Button
                    size="sm"
                    className="w-full h-8"
                    disabled={isBusy}
                    onClick={async () => {
                      setIsBusy(true);
                      try {
                        await postBrandDealReviewAction(dealId, { rating: 5 });
                        toast.success("Review posted!");
                      } catch (e) {
                        toast.error(
                          e instanceof Error
                            ? e.message
                            : "Failed to post review",
                        );
                      } finally {
                        setIsBusy(false);
                      }
                    }}
                  >
                    {isBusy ? "Posting..." : "Post Review"}
                  </Button>
                </div>
              )}
              {deal.status === "AGREED" && (
                <div className="space-y-2">
                  <p className="text-muted-foreground">
                    Deal agreed. Waiting for influencer to start work.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 h-8"
                      variant="outline"
                      disabled={isBusy}
                      onClick={async () => {
                        setIsBusy(true);
                        try {
                          await withdrawBrandDealAction(dealId);
                          const res = await getBrandDealAction(dealId);
                          setDeal(res.deal);
                          toast.success("Deal withdrawn!");
                        } catch (e) {
                          toast.error(
                            e instanceof Error
                              ? e.message
                              : "Failed to withdraw deal",
                          );
                        } finally {
                          setIsBusy(false);
                        }
                      }}
                    >
                      {isBusy ? "Withdrawing..." : "Withdraw Deal"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {(canRaiseDispute || activeDispute || deal.status === "DISPUTED") && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase text-destructive">
                <AlertCircle className="h-4 w-4" />
                Deal dispute
              </div>
              {activeDispute ? (
                <div className="space-y-1 text-xs">
                  <p className="font-medium">
                    Status: {prettyStatus(activeDispute.status)}
                  </p>
                  <p className="text-muted-foreground break-words">
                    {activeDispute.reason}
                  </p>
                  <DisputeConversation
                    disputeId={activeDispute.id}
                    dealId={deal.id}
                    role="brand"
                    isResolved={false}
                  />
                </div>
              ) : canRaiseDispute ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    Raise an issue with this deal for the InfluenceHub team to review.
                  </p>
                  <form onSubmit={handleOpenDispute} className="space-y-2">
                    <Textarea
                      aria-label="Dispute reason"
                      placeholder="Describe the issue (10–2000 characters)"
                      value={disputeReason}
                      onChange={(event) => setDisputeReason(event.target.value)}
                      minLength={10}
                      maxLength={2000}
                      rows={4}
                      required
                      disabled={isSubmittingDispute}
                      className="min-h-24 resize-y bg-background text-xs"
                    />
                    <div className="space-y-1">
                      <label
                        htmlFor="brand-dispute-evidence"
                        className="text-xs font-medium"
                      >
                        Evidence file (optional)
                      </label>
                      <input
                        id="brand-dispute-evidence"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                        onChange={handleDisputeEvidenceSelect}
                        disabled={isSubmittingDispute}
                        className="block w-full text-xs text-muted-foreground file:mr-2 file:rounded-md file:border file:border-border file:bg-background file:px-2 file:py-1 file:text-xs"
                      />
                      {disputeEvidenceFile && (
                        <div className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                          <span className="truncate">
                            {disputeEvidenceFile.name} (
                            {(disputeEvidenceFile.size / (1024 * 1024)).toFixed(1)} MB)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setDisputeEvidenceFile(null);
                              setUploadedDisputeEvidence(null);
                            }}
                            disabled={isSubmittingDispute}
                            className="shrink-0 underline"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                      <p className="text-[10px] text-muted-foreground">
                        Images, video, PDF, Word, or PowerPoint. Maximum 25 MB.
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-muted-foreground">
                        {disputeReason.trim().length}/2000
                      </span>
                      <Button
                        type="submit"
                        size="sm"
                        variant="destructive"
                        disabled={
                          isSubmittingDispute ||
                          disputeReason.trim().length < 10 ||
                          disputeReason.trim().length > 2000
                        }
                      >
                        {isSubmittingDispute
                          ? disputeEvidenceFile && !uploadedDisputeEvidence
                            ? "Uploading evidence..."
                            : "Submitting..."
                          : "Raise dispute"}
                      </Button>
                    </div>
                  </form>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  A dispute is already associated with this deal.
                </p>
              )}
            </div>
          )}

          {/* Campaign Info */}
          {deal.campaign && (
            <div className="rounded-lg border p-3 gap-3 flex flex-col">
              <div className="text-xs font-semibold text-muted-foreground uppercase">
                Campaign
              </div>
              <div className="text-sm font-medium line-clamp-2">
                {deal.campaign.title}
              </div>
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col gap-0 overflow-hidden">
          {/* Messages */}
          <div
            ref={messageListRef}
            className="flex-1 overflow-y-auto p-4 space-y-1"
          >
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-muted-foreground">
                  <p className="text-sm">No messages yet</p>
                  <p className="text-xs mt-1">
                    {connected ? "Connected to deal" : "Connecting to deal..."}
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isOwn={msg.senderRole === "BRAND"}
                />
              ))
            )}
          </div>

          {/* Typing Indicator */}
          {isTyping && typingUser && (
            <div className="px-4 pb-2 flex items-center gap-2">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
              <span className="text-[10px] text-muted-foreground">
                {typingUser.role === "BRAND" ? "Brand" : "Influencer"} is
                typing...
              </span>
            </div>
          )}

          {/* Input Area */}
          <div className="shrink-0 border-t p-4 space-y-2">
            {pendingFile && (
              <div className="flex items-center gap-2 p-2 bg-muted rounded-lg text-xs">
                <FileIcon className="w-4 h-4" />
                <span className="flex-1 truncate">{pendingFile.name}</span>
                <button
                  onClick={() => setPendingFile(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
            )}
            <div
              className={cn(
                "flex gap-2 p-3 rounded-lg border transition-colors",
                isDragging ? "bg-muted border-primary" : "border-input",
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <Paperclip className="w-4 h-4" />
              </Button>
              <Textarea
                placeholder="Type a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                onKeyUp={() => emitTyping(!!draft.trim())}
                className="min-h-9 h-9 resize-none text-sm"
                disabled={!connected || isUploading}
              />
              <Button
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={handleSend}
                disabled={
                  !connected || isUploading || (!draft.trim() && !pendingFile)
                }
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
