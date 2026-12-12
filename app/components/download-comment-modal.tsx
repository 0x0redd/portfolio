"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const modalContentClassName =
  "gap-0 overflow-hidden rounded-2xl border border-white/10 bg-[#141414]/85 p-0 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:max-w-[440px] [&>button]:right-4 [&>button]:top-4 [&>button]:flex [&>button]:h-8 [&>button]:w-8 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:border [&>button]:border-white/10 [&>button]:bg-white/5 [&>button]:text-white/70 [&>button]:opacity-100 [&>button]:transition-colors hover:[&>button]:bg-white/10 hover:[&>button]:text-white";

const fieldClassName =
  "border-white/10 bg-white/[0.04] text-white placeholder:text-white/35 focus-visible:ring-white/20";

export async function downloadMediaFile(src: string) {
  const filename = decodeURIComponent(src.split("/").pop() || "download");

  try {
    const response = await fetch(src);
    if (!response.ok) throw new Error("Download failed");
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch {
    const link = document.createElement("a");
    link.href = src;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

type DownloadCommentModalProps = {
  src: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DownloadCommentModal({
  src,
  open,
  onOpenChange,
}: DownloadCommentModalProps) {
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const filename = src
    ? decodeURIComponent(src.split("/").pop() || "file")
    : "file";

  const resetForm = () => {
    setName("");
    setComment("");
    setError(null);
    setSuccess(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm();
    onOpenChange(next);
  };

  const handleDownloadOnly = async () => {
    if (!src) return;
    setIsWorking(true);
    setError(null);
    try {
      await downloadMediaFile(src);
      handleOpenChange(false);
    } catch {
      setError("Could not download the file.");
    } finally {
      setIsWorking(false);
    }
  };

  const handleSendAndDownload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!src) return;

    const trimmedName = name.trim();
    const trimmedComment = comment.trim();
    if (!trimmedName || !trimmedComment) {
      setError("Name and comment are optional to skip — or fill both to send.");
      return;
    }

    setIsWorking(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, comment: trimmedComment }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to save comment");
      }

      setSuccess(true);
      await downloadMediaFile(src);
      setTimeout(() => handleOpenChange(false), 700);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save comment or download."
      );
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        overlayClassName="bg-black/50 backdrop-blur-md"
        className={modalContentClassName}
      >
        <DialogHeader className="space-y-2 border-b border-white/10 px-6 py-6 text-left">
          <DialogTitle className="text-2xl font-semibold tracking-tight text-white">
            Download
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-white/50">
            Leave an optional comment, or download{" "}
            <span className="text-white/70">{filename}</span> directly.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSendAndDownload} className="flex flex-col">
          <div className="grid w-full gap-4 px-6 py-5">
            {success && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-200">
                Comment saved — downloading…
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-200">
                {error}
              </div>
            )}

            <div className="flex flex-col space-y-2">
              <Label htmlFor="download-name" className="text-white/70">
                Name <span className="text-white/35">(optional)</span>
              </Label>
              <Input
                id="download-name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isWorking}
                className={fieldClassName}
              />
            </div>

            <div className="flex flex-col space-y-2">
              <Label htmlFor="download-comment" className="text-white/70">
                Comment <span className="text-white/35">(optional)</span>
              </Label>
              <Textarea
                id="download-comment"
                placeholder="Say something about this photo…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={isWorking}
                rows={4}
                className={fieldClassName}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/10 px-6 py-4">
            <Button
              type="submit"
              disabled={isWorking || !name.trim() || !comment.trim()}
              className="w-full rounded-full bg-white text-black hover:bg-white/90"
            >
              {isWorking ? "Working…" : "Send comment & download"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isWorking}
              onClick={handleDownloadOnly}
              className="w-full rounded-full border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              Download without comment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
