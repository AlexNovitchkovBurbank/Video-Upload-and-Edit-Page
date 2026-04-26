import { VideoMonitor } from './VideoMonitor';
import { VideoTimeline } from './VideoTimeline';
import { ControlPanel } from './ControlPanel';
import './MainContent.css';

interface MainContentProps {
  videos: { file: File; url: string }[];
  activeVideo: number | null;
  setActiveVideo: React.Dispatch<React.SetStateAction<number | null>>;
  mode: 'upload' | 'trim' | 'join';
  setMode: React.Dispatch<React.SetStateAction<'upload' | 'trim' | 'join'>>;
  trimRange: { start: number; end: number };
  setTrimRange: React.Dispatch<React.SetStateAction<{ start: number; end: number }>>;
  videoDuration: number;
  setVideoDuration: (d: number) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  videoRef: React.RefObject<HTMLVideoElement>;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleTrim: () => void;
  handleJoin: () => void;
  isTrimming: boolean;
  trimProgress: number;
}

export function MainContent({
  videos,
  activeVideo,
  setActiveVideo,
  mode,
  setMode,
  trimRange,
  setTrimRange,
  videoDuration,
  setVideoDuration,
  fileInputRef,
  videoRef,
  handleFileUpload,
  handleTrim,
  handleJoin,
  isTrimming,
  trimProgress,
}: MainContentProps) {
  return (
    <div className="main-content">
      {/* Header */}
      <div className="main-header">
        <h1 className="main-title">VHS EDIT STATION</h1>
        <div className="main-subtitle">◄◄ REC ●  PLAY ►► EDIT ✂</div>
      </div>

      {/* Video Monitor */}
      <div className="main-monitor-wrap">
        <VideoMonitor
          videos={videos}
          activeVideo={activeVideo}
          videoRef={videoRef}
          setVideoDuration={setVideoDuration}
        />
      </div>

      {/* Video Timeline — visible in trim mode only */}
      {mode === 'trim' && activeVideo !== null && (
        <VideoTimeline
          trimRange={trimRange}
          setTrimRange={setTrimRange}
          videoDuration={videoDuration}
          handleTrim={handleTrim}
          isTrimming={isTrimming}
          trimProgress={trimProgress}
        />
      )}

      {/* Control Panel */}
      <div className="main-controls-wrap">
        <ControlPanel
          mode={mode}
          setMode={setMode}
          videos={videos}
          activeVideo={activeVideo}
          setActiveVideo={setActiveVideo}
          fileInputRef={fileInputRef}
          handleFileUpload={handleFileUpload}
          handleTrim={handleTrim}
          handleJoin={handleJoin}
        />
      </div>

      {/* Footer */}
      <div className="main-footer">═══ ANALOG VIDEO EDITING SYSTEM v2.6 ═══</div>
    </div>
  );
}