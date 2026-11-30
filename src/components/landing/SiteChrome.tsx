import {useState,useEffect} from 'react';
import {ThemeToggle} from './ThemeToggle';
import {ButtonContent} from './ButtonContent';
import {PRODUCT_LINKS} from '@/config/launch';
function Arrow() { return <span aria-hidden="true">↗</span>; }
export function Mark() { return <svg viewBox="0 0 36 44" aria-hidden="true"><path d="M18 1 35 10 18 20 1 11Z" fill="currentColor"/><path d="m1 11 17 9v12L1 22Z" fill="currentColor" opacity=".48"/><path d="m18 22 17 10-17 11L1 33Z" fill="currentColor"/></svg>; }
function Brand() { return <a className="brand" href="/" aria-label="IntoSquare home"><Mark/><span>IntoSquare</span></a>; }

export function SiteHeader(){
 const [menu,setMenu]=useState(false);
 const [compact,setCompact]=useState(false);
 useEffect(()=>{
  const header=document.querySelector<HTMLElement>('.site-header');
  const promo=document.querySelector<HTMLElement>('.sale-bar');
  const measure=()=>{
   document.documentElement.style.setProperty('--header-height', `${header?.getBoundingClientRect().height || 76}px`);
   document.documentElement.style.setProperty('--promo-height', `${promo?.getBoundingClientRect().height || 0}px`);
  };
  measure();const observer=new ResizeObserver(measure);
  if(header)observer.observe(header);if(promo)observer.observe(promo);
  return ()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!menu)return;
  const dismiss=(event:PointerEvent)=>{if(!(event.target instanceof Element)||!event.target.closest('.site-header'))setMenu(false);};
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMenu(false);document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();}};
  const resized=()=>{if(window.innerWidth>900)setMenu(false);};
  document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',key);window.addEventListener('resize',resized);
  return ()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',key);window.removeEventListener('resize',resized);};
 },[menu]);

 useEffect(()=>{
  const update=()=>setCompact(previous=>window.scrollY>80?true:window.scrollY<24?false:previous);
  update();window.addEventListener("scroll",update,{passive:true});
  return ()=>window.removeEventListener("scroll",update);
 },[]);

return <header className={`site-header${compact?" is-compact":""}`} id="top"><Brand/><button className="menu-toggle" aria-label={menu?"Close menu":"Open menu"} aria-expanded={menu} aria-controls="main-nav" onClick={()=>setMenu(!menu)}>{menu?"Close":"Menu"}</button><nav id="main-nav" className={menu?"open":""} aria-label="Main navigation" onClick={()=>setMenu(false)}><a href="/#how-it-works">How it works</a><a href="/#features">What moves</a><a href="/#pricing">Pricing</a><a href="/support/">Support</a><a className="mobile-updates-link" href="/updates/">Updates</a><a href="/#plugins">Install</a><a className="mobile-pro-link" href="/#pricing">Get Pro <Arrow/></a></nav><div className="header-actions"><a className="account-link" href={PRODUCT_LINKS.account} aria-label="Account"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/></svg><span>Account</span></a><ThemeToggle/><a href="/#pricing" className="button header-cta"><ButtonContent>Get Pro <Arrow/></ButtonContent></a></div></header>;
}
export function SiteFooter(){return <footer className="site-footer"><div className="page-width"><div className="footer-main"><Brand/><p>Less rebuilding. More creating.</p><a href="/updates/">Updates <Arrow/></a><a href="/support/">Get support <Arrow/></a><a href="https://www.instagram.com/intosquare.app/" target="_blank" rel="noopener noreferrer">Instagram <Arrow/></a></div><div className="footer-bottom"><span>© 2026 IntoSquare</span><span>Independently made. Not affiliated with Figma or Squarespace.</span><nav className="footer-legal" aria-label="Legal information"><a href="/terms/">Terms of Service</a><a href="/refunds/">Refund Policy</a><a href="/privacy/">Privacy Policy</a></nav><a href="/#pricing">Get Pro <Arrow/></a></div></div></footer>;}
