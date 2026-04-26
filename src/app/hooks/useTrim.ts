import { useState, useRef } from 'react';
import { VideoEntry } from './useFileUpload';

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00.0';
  const m  = Math.floor(seconds / 60);
  const s  = Math.floor(seconds % 60);
  const ds = Math.floor((seconds % 1) * 10);
  return `${m}:${String(s).padStart(2, '0')}.${ds}`;
}

export function useTrim(
  activeVideo: number | null,
  videos: VideoEntry[],
  videoDuration: number,
  videoRef: React.RefObject<HTMLVideoElement>,
) {
  const [trimRange, setTrimRange] = useState({ start: 0, end: 100 });
  const [isTrimming, setIsTrimming]     = useState(false);
  const [trimProgress, setTrimProgress] = useState(0); // 0–100
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleTrim = async () => {
    if (activeVideo === null || !videos[activeVideo]) {
      alert('Please upload a video first');
      return;
    }

    const video = videoRef.current;
    if (!video) { alert('Video player not ready'); return; }

    const hasCaptureStream =
      typeof (video as unknown as { captureStream?: () => MediaStream }).captureStream === 'function' ||
      typeof (video as unknown as { mozCaptureStream?: () => MediaStream }).mozCaptureStream === 'function';

    if (!hasCaptureStream || typeof MediaRecorder === 'undefined') {
      alert(
        'Your browser does not support in-browser video trimming.\n' +
        'Try Chrome or Edge for this feature.',
      );
      return;
    }

    const startSec = (trimRange.start / 100) * videoDuration;
    const endSec   = (trimRange.end   / 100) * videoDuration;

    // Save original playback state so we can restore it afterwards
    const savedTime   = video.currentTime;
    const savedMuted  = video.muted;
    const savedPaused = video.paused;

    setIsTrimming(true);
    setTrimProgress(0);

    // Seek to start
    video.currentTime = startSec;
    video.muted       = true;

    await new Promise<void>(resolve => {
      const onSeeked = () => { video.removeEventListener('seeked', onSeeked); resolve(); };
      video.addEventListener('seeked', onSeeked);
    });

    const captureFn =
      (video as unknown as { captureStream?: (fps: number) => MediaStream }).captureStream ??
      (video as unknown as { mozCaptureStream?: (fps: number) => MediaStream }).mozCaptureStream!;
    const stream = captureFn.call(video, 30);

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';

    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

    recorder.onstop = () => {
      // Clear progress ticker
      if (intervalRef.current) clearInterval(intervalRef.current);

      const blob = new Blob(chunks, { type: mimeType });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      const base = videos[activeVideo!].file.name.replace(/\.[^.]+$/, '');
      a.download = `${base}_trimmed_${formatTime(startSec)}-${formatTime(endSec)}.webm`
                     .replace(/:/g, '_'); // colons aren't safe in filenames
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);

      // Restore video
      video.muted       = savedMuted;
      video.pause();
      video.currentTime = savedTime;
      if (!savedPaused) video.play().catch(() => {});

      setIsTrimming(false);
      setTrimProgress(0);
    };

    recorder.start(100);
    video.play();

    // Tick interval: update progress + check end point
    const trimDuration = endSec - startSec;
    intervalRef.current = setInterval(() => {
      const elapsed = video.currentTime - startSec;
      setTrimProgress(Math.min(100, (elapsed / trimDuration) * 100));

      if (video.currentTime >= endSec) {
        clearInterval(intervalRef.current!);
        recorder.stop();
      }
    }, 80);
  };

  return { trimRange, setTrimRange, handleTrim, isTrimming, trimProgress };
}
