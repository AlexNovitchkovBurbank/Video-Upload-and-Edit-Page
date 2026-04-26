import { useState, useRef } from 'react';
import './VideoEditorPage.css';
import { MainContent } from '../components/MainContent';
import { useFileUpload } from '../hooks/useFileUpload';
import { useTrim } from '../hooks/useTrim';
import { useJoin } from '../hooks/useJoin';

export function VideoEditorPage() {
  const { videos, activeVideo, setActiveVideo, handleFileUpload } = useFileUpload();
  const [mode, setMode] = useState<'upload' | 'trim' | 'join'>('upload');
  const [videoDuration, setVideoDuration] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { trimRange, setTrimRange, handleTrim, isTrimming, trimProgress } = useTrim(activeVideo, videos, videoDuration, videoRef);
  const { handleJoin } = useJoin(videos);

  return (
    <div className="vhs-app">
      {/* CRT Scanlines Effect */}
      <div className="crt-scanlines">
        <div className="crt-scanlines__lines" />
      </div>

      {/* Noise Texture */}
      <div className="crt-noise" />

      <MainContent
        videos={videos}
        activeVideo={activeVideo}
        setActiveVideo={setActiveVideo}
        mode={mode}
        setMode={setMode}
        trimRange={trimRange}
        setTrimRange={setTrimRange}
        videoDuration={videoDuration}
        setVideoDuration={setVideoDuration}
        fileInputRef={fileInputRef}
        videoRef={videoRef}
        handleFileUpload={handleFileUpload}
        handleTrim={handleTrim}
        handleJoin={handleJoin}
        isTrimming={isTrimming}
        trimProgress={trimProgress}
      />
    </div>
  );
}