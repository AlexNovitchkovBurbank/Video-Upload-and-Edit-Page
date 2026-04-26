import { useRef, useCallback, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';
import './VideoTimeline.css';

interface VideoTimelineProps {
  trimRange: { start: number; end: number };
  setTrimRange: React.Dispatch<React.SetStateAction<{ start: number; end: number }>>;
  videoDuration: number;
  handleTrim: () => void;
  isTrimming: boolean;
  trimProgress: number;
}

type DragTarget = 'start' | 'end' | 'range' | null;

/** Converts seconds → m:ss.d  (e.g. 1:23.4) */
function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00.0';
  const m  = Math.floor(seconds / 60);
  const s  = Math.floor(seconds % 60);
  const ds = Math.floor((seconds % 1) * 10);
  return `${m}:${String(s).padStart(2, '0')}.${ds}`;
}

export function VideoTimeline({ trimRange, setTrimRange, videoDuration, handleTrim, isTrimming, trimProgress }: VideoTimelineProps) {
  const trackRef       = useRef<HTMLDivElement>(null);
  const draggingRef    = useRef<DragTarget>(null);
  const dragStartXRef  = useRef(0);
  const dragStartRange = useRef({ start: 0, end: 100 });

  const hasTime = videoDuration > 0;

  /** Convert clientX → 0–100 percentage within the track */
  const toPercent = useCallback((clientX: number): number => {
    if (!trackRef.current) return 0;
    const { left, width } = trackRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(100, ((clientX - left) / width) * 100));
  }, []);

  const startDrag = useCallback(
    (e: React.MouseEvent, target: DragTarget) => {
      e.preventDefault();
      e.stopPropagation();
      draggingRef.current    = target;
      dragStartXRef.current  = e.clientX;
      dragStartRange.current = { ...trimRange };
    },
    [trimRange],
  );

  useEffect(() => {
    const MIN_WIDTH = 1;

    const onMove = (e: MouseEvent) => {
      const target = draggingRef.current;
      if (!target) return;

      if (target === 'start') {
        const pct = toPercent(e.clientX);
        setTrimRange(prev => ({ ...prev, start: Math.min(pct, prev.end - MIN_WIDTH) }));
      } else if (target === 'end') {
        const pct = toPercent(e.clientX);
        setTrimRange(prev => ({ ...prev, end: Math.max(pct, prev.start + MIN_WIDTH) }));
      } else if (target === 'range') {
        if (!trackRef.current) return;
        const { width } = trackRef.current.getBoundingClientRect();
        const delta      = ((e.clientX - dragStartXRef.current) / width) * 100;
        const rangeSize  = dragStartRange.current.end - dragStartRange.current.start;
        let newStart     = dragStartRange.current.start + delta;
        let newEnd       = dragStartRange.current.end   + delta;
        if (newStart < 0)   { newStart = 0;              newEnd = rangeSize; }
        if (newEnd   > 100) { newEnd   = 100;             newStart = 100 - rangeSize; }
        setTrimRange({ start: newStart, end: newEnd });
      }
    };

    const onUp = () => { draggingRef.current = null; };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup',   onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup',   onUp);
    };
  }, [toPercent, setTrimRange]);

  const selectionWidth = trimRange.end - trimRange.start;

  /* Derived times */
  const startTime = (trimRange.start / 100) * videoDuration;
  const endTime   = (trimRange.end   / 100) * videoDuration;

  /* Tick positions: every 10% → show time or % label */
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const pct  = i * 10;
    const secs = (pct / 100) * videoDuration;
    return { pct, label: hasTime ? formatTime(secs) : `${pct}%` };
  });

  return (
    <div className="video-timeline">

      {/* Header row */}
      <div className="video-timeline__header">
        <span className="video-timeline__label">◄═ TRIM SECTION ═►</span>
        <span className="video-timeline__readout">
          {hasTime ? formatTime(startTime) : `${Math.round(trimRange.start)}%`}
          <span className="video-timeline__readout-sep"> ──── </span>
          {hasTime ? formatTime(endTime)   : `${Math.round(trimRange.end)}%`}
          {hasTime && (
            <span className="video-timeline__readout-dur">
              &nbsp;({formatTime(endTime - startTime)})
            </span>
          )}
        </span>
      </div>

      {/* Track */}
      <div className="video-timeline__track-wrap" ref={trackRef}>

        {/* Dimmed left zone */}
        <div
          className="video-timeline__zone video-timeline__zone--dim"
          style={{ left: 0, width: `${trimRange.start}%` }}
        />

        {/* Selected range — drag to reposition */}
        <div
          className="video-timeline__selection"
          style={{ left: `${trimRange.start}%`, width: `${selectionWidth}%` }}
          onMouseDown={(e) => startDrag(e, 'range')}
        >
          <div className="video-timeline__selection-fill" />
        </div>

        {/* Dimmed right zone */}
        <div
          className="video-timeline__zone video-timeline__zone--dim"
          style={{ left: `${trimRange.end}%`, width: `${100 - trimRange.end}%` }}
        />

        {/* Start handle */}
        <div
          className="video-timeline__handle video-timeline__handle--start"
          style={{ left: `${trimRange.start}%` }}
          onMouseDown={(e) => startDrag(e, 'start')}
        >
          <div className="video-timeline__handle-grip" />
        </div>

        {/* End handle */}
        <div
          className="video-timeline__handle video-timeline__handle--end"
          style={{ left: `${trimRange.end}%` }}
          onMouseDown={(e) => startDrag(e, 'end')}
        >
          <div className="video-timeline__handle-grip" />
        </div>
      </div>

      {/* Tick marks */}
      <div className="video-timeline__ticks">
        {ticks.map(({ pct, label }) => (
          <div key={pct} className="video-timeline__tick">
            <div className="video-timeline__tick-line" />
            <span className="video-timeline__tick-label">{label}</span>
          </div>
        ))}
      </div>

      {/* Save button */}
      <div className="video-timeline__actions">
        {isTrimming && (
          <div className="video-timeline__progress-wrap">
            <div className="video-timeline__progress-label">
              ● REC — ENCODING CLIP...
            </div>
            <div className="video-timeline__progress-track">
              <div
                className="video-timeline__progress-bar"
                style={{ width: `${trimProgress}%` }}
              />
            </div>
            <div className="video-timeline__progress-pct">{Math.round(trimProgress)}%</div>
          </div>
        )}
        <button
          className={`video-timeline__save-btn${isTrimming ? ' video-timeline__save-btn--trimming' : ''}`}
          onClick={handleTrim}
          disabled={isTrimming}
        >
          {isTrimming ? (
            <>
              <Loader2 size={20} strokeWidth={2.5} className="video-timeline__spin" />
              <span>RECORDING...</span>
            </>
          ) : (
            <>
              <Save size={20} strokeWidth={2.5} />
              <span>SAVE TRIM</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}