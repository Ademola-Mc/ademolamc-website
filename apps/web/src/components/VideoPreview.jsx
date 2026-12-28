import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { isMissingYouTubeStill, isYouTubeId, safeExternalUrl, youtubeThumbnail } from '@/lib/content';
// Plays a YouTube video, or a video file the site hosts itself. Nothing but the poster loads until
// Play is pressed, and the player takes the video's shape, upright ones included.
export default function VideoPreview({
  id,
  src,
  title,
  thumbnail,
  width,
  height
}) {
  const [play, setPlay] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const file = safeExternalUrl(src);
  if (!file && !isYouTubeId(id)) return <p>Video preview is unavailable.</p>;
  const poster = !posterFailed && (safeExternalUrl(thumbnail) || youtubeThumbnail(id, 'hqdefault'));
  const upright = height > width;
  const shape = file && width && height ? {
    aspectRatio: `${width} / ${height}`
  } : undefined;
  const player = file ? <video src={file} poster={poster || undefined} aria-label={title} controls autoPlay playsInline /> : <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />;
  return <div className={'video-preview' + (upright ? ' upright' : '')} style={shape}>{play ? player : <button onClick={() => setPlay(true)} aria-label={'Play ' + title}>{poster && <img src={poster} alt="" width={width || 960} height={height || 540} onError={() => setPosterFailed(true)} onLoad={e => isMissingYouTubeStill(e.currentTarget) && setPosterFailed(true)} />}<span><Play aria-hidden="true" /> Play video</span></button>}</div>;
}
