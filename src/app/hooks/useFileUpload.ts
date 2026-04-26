import { useState } from 'react';

export interface VideoEntry {
  file: File;
  url: string;
}

/**
 * Manages the video library state and handles loading video files
 * from a file input into object URLs.
 */
export function useFileUpload() {
  const [videos, setVideos] = useState<VideoEntry[]>([]);
  const [activeVideo, setActiveVideo] = useState<number | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newVideos = Array.from(files).map(file => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setVideos(prev => {
      // Select the first newly added video; prev.length is the index it will occupy
      setActiveVideo(prev.length);
      return [...prev, ...newVideos];
    });
  };

  return { videos, setVideos, activeVideo, setActiveVideo, handleFileUpload };
}
