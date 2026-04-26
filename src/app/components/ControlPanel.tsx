import { Upload, Scissors, Link2 } from 'lucide-react';
import './ControlPanel.css';

interface ControlPanelProps {
  mode: 'upload' | 'trim' | 'join';
  setMode: React.Dispatch<React.SetStateAction<'upload' | 'trim' | 'join'>>;
  videos: { file: File; url: string }[];
  activeVideo: number | null;
  setActiveVideo: React.Dispatch<React.SetStateAction<number | null>>;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleTrim: () => void;
  handleJoin: () => void;
}

export function ControlPanel({
  mode,
  setMode,
  videos,
  activeVideo,
  setActiveVideo,
  fileInputRef,
  handleFileUpload,
  handleTrim,
  handleJoin,
}: ControlPanelProps) {
  return (
    <div className="control-panel">
      <div className="control-panel__grid">

        {/* Upload Button */}
        <button
          className={`control-btn control-btn--upload ${mode === 'upload' ? 'control-btn--active' : ''}`}
          onClick={() => {
            setMode('upload');
            fileInputRef.current?.click();
          }}
        >
          <div className="control-btn__icon">
            <Upload size={48} strokeWidth={3} />
          </div>
          <div className="control-btn__label">UPLOAD</div>
          <div className="control-btn__sublabel">LOAD TAPE</div>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </button>

        {/* Trim Button */}
        <button
          className={`control-btn control-btn--trim ${mode === 'trim' ? 'control-btn--active' : ''}`}
          onClick={() => {
            if (activeVideo !== null) {
              setMode('trim');
              handleTrim();
            } else {
              alert('Please upload a video first');
            }
          }}
        >
          <div className="control-btn__icon">
            <Scissors size={48} strokeWidth={3} />
          </div>
          <div className="control-btn__label">TRIM</div>
          <div className="control-btn__sublabel">CUT SECTION</div>
        </button>

        {/* Join Button */}
        <button
          className={`control-btn control-btn--join ${mode === 'join' ? 'control-btn--active' : ''}`}
          onClick={() => {
            setMode('join');
            handleJoin();
          }}
        >
          <div className="control-btn__icon">
            <Link2 size={48} strokeWidth={3} />
          </div>
          <div className="control-btn__label">JOIN</div>
          <div className="control-btn__sublabel">MERGE TAPES</div>
        </button>

      </div>

      {/* Video Library */}
      {videos.length > 0 && (
        <div className="video-library">
          <div className="video-library__header">▶ LOADED TAPES: {videos.length}</div>
          <div className="video-library__grid">
            {videos.map((video, index) => (
              <button
                key={index}
                className={`tape-card ${activeVideo === index ? 'tape-card--active' : ''}`}
                onClick={() => setActiveVideo(index)}
              >
                <div className="tape-card__title">TAPE {index + 1}</div>
                <div className="tape-card__filename">{video.file.name}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}