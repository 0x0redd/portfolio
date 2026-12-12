"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import {
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContent,
  MorphingDialogClose,
  MorphingDialogImage,
  MorphingDialogContainer,
} from "@/components/ui/morphing-dialog";
import { Download, XIcon } from "lucide-react";
import { DownloadCommentModal } from "@/app/components/download-comment-modal";

function MediaDownloadButton({
  src,
  alwaysVisible = false,
  className = "",
  onRequestDownload,
}: {
  src: string;
  alwaysVisible?: boolean;
  className?: string;
  onRequestDownload: (src: string) => void;
}) {
  const filename = decodeURIComponent(src.split("/").pop() || "download");

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onRequestDownload(src);
      }}
      onPointerDown={(event) => event.stopPropagation()}
      className={`absolute right-2 top-2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white shadow-lg backdrop-blur-md transition-opacity ${
        alwaysVisible
          ? "opacity-100"
          : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
      } ${className}`}
      aria-label={`Download ${filename}`}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

interface ImageDimensions {
  src: string;
  width: number;
  height: number;
}

type AlbumGridProps = {
  images: readonly string[];
  altPrefix: string;
};

function isVideoSrc(src: string) {
  return /\.(webm|mp4|mov)(\?|$)/i.test(src);
}

function GridVideo({
  src,
  className,
  onReady,
  onDimensions,
}: {
  src: string;
  className?: string;
  onReady: () => void;
  onDimensions: (width: number, height: number) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "100px", threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const reportSize = () => {
    const el = ref.current;
    if (el && el.videoWidth > 0 && el.videoHeight > 0) {
      onDimensions(el.videoWidth, el.videoHeight);
    }
    onReady();
  };

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      onLoadedMetadata={reportSize}
      onLoadedData={reportSize}
      onError={onReady}
    />
  );
}

export default function AlbumGrid({ images, altPrefix }: AlbumGridProps) {
  const [dimensions, setDimensions] = useState<Record<string, ImageDimensions>>({});
  const [mediaLoaded, setMediaLoaded] = useState<Record<string, boolean>>({});
  const [downloadSrc, setDownloadSrc] = useState<string | null>(null);
  const [downloadOpen, setDownloadOpen] = useState(false);

  const openDownloadModal = (src: string) => {
    setDownloadSrc(src);
    setDownloadOpen(true);
  };

  useEffect(() => {
    images.forEach((src) => {
      if (isVideoSrc(src)) {
        setDimensions((prev) => ({
          ...prev,
          [src]: prev[src] || { src, width: 9, height: 16 },
        }));
        return;
      }
      const img = new window.Image();
      img.onload = () => {
        setDimensions((prev) => ({
          ...prev,
          [src]: { src, width: img.width, height: img.height },
        }));
      };
      img.onerror = () => {
        setDimensions((prev) => ({
          ...prev,
          [src]: { src, width: 1600, height: 1200 },
        }));
      };
      img.src = src;
    });
  }, [images]);

  if (!images.length) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-500">No images found.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto max-w-7xl px-2 sm:px-4 md:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 md:gap-6">
          {[0, 1, 2].map((colIndex) => (
            <div
              key={colIndex}
              className="flex flex-1 flex-col gap-3 sm:gap-4 md:gap-6"
            >
              {images
                .filter((_, index) => index % 3 === colIndex)
                .map((src) => {
                  const globalIndex = images.indexOf(src);
                  const imageDim = dimensions[src];
                  const isReady = mediaLoaded[src] === true;
                  const video = isVideoSrc(src);
                  const aspectRatio =
                    imageDim && imageDim.width > 0 && imageDim.height > 0
                      ? `${imageDim.width} / ${imageDim.height}`
                      : "4 / 5";
                  const markReady = () =>
                    setMediaLoaded((prev) => ({ ...prev, [src]: true }));

                  return (
                    <MorphingDialog
                      key={src}
                      transition={{
                        duration: 0.4,
                        ease: "easeInOut",
                      }}
                    >
                      <div className="group relative w-full">
                        <MorphingDialogTrigger className="block w-full border-0 bg-transparent p-0 text-left">
                          <div
                            className="relative w-full overflow-hidden rounded-lg bg-[#1d1d1d] shadow-sm transition-all duration-300 hover:shadow-md"
                            style={{ aspectRatio }}
                          >
                            {!isReady && (
                              <div className="absolute inset-0 z-10 animate-pulse bg-gradient-to-br from-white/10 to-white/5" />
                            )}
                            {video ? (
                              <GridVideo
                                src={src}
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-[1.02]"
                                onReady={markReady}
                                onDimensions={(width, height) =>
                                  setDimensions((prev) => ({
                                    ...prev,
                                    [src]: { src, width, height },
                                  }))
                                }
                              />
                            ) : (
                              <Image
                                className="object-contain transition-transform duration-300 ease-in-out group-hover:scale-[1.02]"
                                src={src}
                                alt={`${altPrefix} ${globalIndex + 1}`}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                priority={globalIndex < 6}
                                onLoad={markReady}
                                onError={markReady}
                              />
                            )}
                          </div>
                        </MorphingDialogTrigger>
                        <MediaDownloadButton
                          src={src}
                          onRequestDownload={openDownloadModal}
                        />
                      </div>

                      <MorphingDialogContainer>
                        <MorphingDialogContent className="relative flex h-[95vh] max-w-[95vw] items-center justify-center sm:h-[90vh] sm:max-w-[90vw]">
                          {video ? (
                            <video
                              src={src}
                              controls
                              autoPlay
                              muted
                              playsInline
                              preload="metadata"
                              className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
                            />
                          ) : (
                            <MorphingDialogImage
                              src={src}
                              alt={`${altPrefix} ${globalIndex + 1}`}
                              className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
                            />
                          )}
                          <MediaDownloadButton
                            src={src}
                            alwaysVisible
                            className="!right-14 !top-3 sm:!right-16 sm:!top-6"
                            onRequestDownload={openDownloadModal}
                          />
                        </MorphingDialogContent>
                        <MorphingDialogClose
                          className="fixed right-3 top-3 h-8 w-8 rounded-full border border-gray-200/50 bg-white/90 p-1.5 shadow-lg backdrop-blur-sm hover:bg-white sm:right-6 sm:top-6 sm:h-10 sm:w-10 sm:p-2"
                          variants={{
                            initial: { opacity: 0, scale: 0.8 },
                            animate: {
                              opacity: 1,
                              scale: 1,
                              transition: { delay: 0.2, duration: 0.2 },
                            },
                            exit: {
                              opacity: 0,
                              scale: 0.8,
                              transition: { duration: 0.15 },
                            },
                          }}
                        >
                          <XIcon className="h-4 w-4 text-gray-700 transition-colors hover:text-black sm:h-5 sm:w-5" />
                        </MorphingDialogClose>
                      </MorphingDialogContainer>
                    </MorphingDialog>
                  );
                })}
            </div>
          ))}
        </div>
      </div>

      <DownloadCommentModal
        src={downloadSrc}
        open={downloadOpen}
        onOpenChange={setDownloadOpen}
      />
    </>
  );
}
