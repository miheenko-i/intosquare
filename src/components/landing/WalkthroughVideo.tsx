import { useEffect, useRef, useState } from "react";
import { INTRO_VIDEO } from "@/config/video";

export function WalkthroughVideo() {
 const video = useRef<HTMLVideoElement>(null);
 const [muted, setMuted] = useState(true);
 const [volume, setVolume] = useState(1);
 const lastVolume = useRef(1);
 const [loading, setLoading] = useState(true);
 const [failed, setFailed] = useState(false);
 const [playing, setPlaying] = useState(false);
 const [time, setTime] = useState(0);
 const [duration, setDuration] = useState(0);
 const togglePlayback = () => {
  const media = video.current;
  if (!media) return;
  if (media.paused) void media.play().catch(() => setLoading(false));
  else media.pause();
 };
 const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
 useEffect(() => {
  const media = video.current;
  if (!media) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync = () => { if (motion.matches) media.pause(); else void media.play().catch(() => setLoading(false)); };
  sync();
  motion.addEventListener("change", sync);
  return () => motion.removeEventListener("change", sync);
 }, []);
 const toggleSound = () => {
  if (!video.current) return;
  if (video.current.muted || video.current.volume === 0) video.current.volume = lastVolume.current;
  video.current.muted = !video.current.muted;
  setMuted(video.current.muted);
  if (video.current.paused) void video.current.play().catch(() => setLoading(false));
 };
 const changeVolume = (value: number) => {
  if (!video.current) return;
  video.current.volume = value;
  video.current.muted = value === 0;
  setVolume(value);
  setMuted(value === 0);
  if (value > 0) lastVolume.current = value;
 };
 return <div className={`walkthrough-player${playing ? "" : " is-paused"}`}>
  <video ref={video} src={INTRO_VIDEO.src} poster={INTRO_VIDEO.poster || undefined} width={1920} height={1080} loop muted={muted} playsInline preload="metadata" aria-label="IntoSquare product walkthrough" onTimeUpdate={event => setTime(event.currentTarget.currentTime)} onLoadStart={() => setLoading(true)} onWaiting={() => setLoading(true)} onSeeking={() => setLoading(true)} onSeeked={event => setLoading(event.currentTarget.readyState < 3)} onLoadedData={() => setLoading(false)} onCanPlay={() => setLoading(false)} onPlaying={() => setLoading(false)} onLoadedMetadata={event => { setDuration(event.currentTarget.duration); if (event.currentTarget.paused) setLoading(false); }} onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); setLoading(false); }} onVolumeChange={event => { setMuted(event.currentTarget.muted); setVolume(event.currentTarget.volume); }} onError={() => { setFailed(true); setLoading(false); }}/>
  <button type="button" className="walkthrough-playback" onClick={togglePlayback} aria-label={playing ? "Pause video" : "Play video"}>{!playing && !loading && <span aria-hidden="true">▶</span>}</button>
  {loading && !failed && <div className="walkthrough-loading" role="status" aria-label="Loading video"><span aria-hidden="true"/></div>}
  {!failed && <div className="walkthrough-timeline"><span>{formatTime(time)}</span><input type="range" min="0" max={duration || 1} step="0.1" value={time} disabled={!duration} aria-label="Video position" aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`} onChange={event => { const next = Number(event.target.value); if (video.current) video.current.currentTime = next; setTime(next); }}/><span>{formatTime(duration)}</span></div>}
  {failed ? <p className="walkthrough-error">Video could not load. <a href={INTRO_VIDEO.src}>Open video</a></p> : <div className={`walkthrough-controls${muted ? " is-muted" : ""}`}>
   <button type="button" onClick={toggleSound} aria-label={muted ? "Turn sound on" : "Turn sound off"} aria-pressed={!muted}>
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>{muted ? <path d="m16 9 6 6m0-6-6 6"/> : <><path d="M15 8a6 6 0 0 1 0 8"/><path d="M18 5a10 10 0 0 1 0 14"/></>}</svg>

   </button>
   <input hidden={muted} className="walkthrough-volume" type="range" min="0" max="100" step="1" value={muted ? 0 : Math.round(volume * 100)} onChange={event => changeVolume(Number(event.target.value) / 100)} aria-label="Video volume" aria-valuetext={`${muted ? 0 : Math.round(volume * 100)}%`}/>
  </div>}
 </div>;
}
