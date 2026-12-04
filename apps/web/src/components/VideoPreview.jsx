import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { isMissingYouTubeStill, isYouTubeId, safeExternalUrl, youtubeThumbnail } from '@/lib/content';
export default function VideoPreview({
  id,
  title,
  thumbnail
}) {
  const [play, setPlay] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  if (!isYouTubeId(id)) return <p>Video preview is unavailable.</p>;
  const poster = !posterFailed && (safeExternalUrl(thumbnail) || youtubeThumbnail(id, 'hqdefault'));
  return <div className="video-preview">{play ? <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" /> : <button onClick={() => setPlay(true)} aria-label={'Play ' + title}>{poster && <img src={poster} alt="" width="960" height="540" loading="lazy" onError={() => setPosterFailed(true)} onLoad={e => isMissingYouTubeStill(e.currentTarget) && setPosterFailed(true)} />}<span><Play aria-hidden="true" /> Play video</span></button>}</div>;
}
