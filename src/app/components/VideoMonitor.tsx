import './VideoMonitor.css';

interface VideoMonitorProps {
  videos: { file: File; url: string }[];
  activeVideo: number | null;
  videoRef: React.RefObject<HTMLVideoElement>;
  setVideoDuration: (d: number) => void;
}

export function VideoMonitor({ videos, activeVideo, videoRef, setVideoDuration }: VideoMonitorProps) {
  return (
    <div className="video-monitor">
      <div className="video-monitor__screen">
        {activeVideo !== null && videos[activeVideo] ? (
          <video
            ref={videoRef}
            src={videos[activeVideo].url}
            controls
            className="video-monitor__video"
            onLoadedMetadata={() => {
              setVideoDuration(videoRef.current?.duration ?? 0);
            }}
          />
        ) : (
          <div className="video-monitor__no-signal">
            <div className="video-monitor__no-signal-inner">
              <div className="video-monitor__no-signal-title">█ NO SIGNAL █</div>
              <div className="video-monitor__no-signal-prompt">UPLOAD VIDEO TO BEGIN</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}