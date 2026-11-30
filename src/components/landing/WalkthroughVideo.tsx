import { useEffect, useRef, useState } from "react";
import { INTRO_VIDEO } from "@/config/video";

export function WalkthroughVideo() {
 const video = useRef<HTMLVideoElement>(null);
 const [muted, setMuted] = useState(true);
 const [failed, setFailed] = useState(false);
 useEffect(() => {
  const media = video.current;
  if (!media) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync = () => { if (motion.matches) media.pause(); else void media.play().catch(() => {}); };
  sync();
  motion.addEventListener("change", sync);
  return () => motion.removeEventListener("change", sync);
 }, []);
 const toggleSound = () => {
  if (!video.current) return;
  video.current.muted = !video.current.muted;
  setMuted(video.current.muted);
  if (video.current.paused) void video.current.play().catch(() => {});
 };
 return <div className="walkthrough-player">
  <video ref={video} src={INTRO_VIDEO.src} poster={INTRO_VIDEO.poster || undefined} width={1920} height={1080} loop muted={muted} playsInline preload="metadata" aria-label="IntoSquare product walkthrough" onVolumeChange={event => setMuted(event.currentTarget.muted)} onError={() => setFailed(true)}/>
  {failed ? <p className="walkthrough-error">Video could not load. <a href={INTRO_VIDEO.src}>Open video</a></p> : <div className="walkthrough-controls">
   <button type="button" onClick={toggleSound} aria-label={muted ? "Turn sound on" : "Turn sound off"} aria-pressed={!muted}>
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>{muted ? <path d="m16 9 6 6m0-6-6 6"/> : <><path d="M15 8a6 6 0 0 1 0 8"/><path d="M18 5a10 10 0 0 1 0 14"/></>}</svg>
    <span>Sound {muted ? "off" : "on"}</span>
   </button>
  </div>}
 </div>;
}
