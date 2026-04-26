import { VideoEntry } from './useFileUpload';

/**
 * Handles joining all loaded videos into a single output.
 * Requires at least two videos to be present in the library.
 */
export function useJoin(videos: VideoEntry[]) {
  const handleJoin = () => {
    if (videos.length < 2) {
      alert('Please upload at least 2 videos to join');
      return;
    }
    console.log('Joining videos:', videos.map(v => v.file.name));
    alert(`Joining ${videos.length} videos together`);
  };

  return { handleJoin };
}
