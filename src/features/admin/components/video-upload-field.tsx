"use client";

import { useRef, useState } from "react";
import { Loader2Icon, VideoIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { uploadVideo } from "@/features/admin/uploads/upload-video";

/** Single video upload for website content. Stores the Cloudinary URL. */
export function VideoUploadField({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      onChange((await uploadVideo(file, "content")).url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {value ? (
        <video
          src={value}
          muted
          controls
          preload="metadata"
          aria-label="Current video"
          className="h-24 rounded-lg border bg-muted"
        />
      ) : null}
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="sr-only"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? <Loader2Icon className="animate-spin" /> : <VideoIcon />}
        {uploading ? "Uploading..." : value ? "Replace video" : "Upload video"}
      </Button>
      {value && !uploading ? (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
          <XIcon /> Remove
        </Button>
      ) : null}
    </div>
  );
}
