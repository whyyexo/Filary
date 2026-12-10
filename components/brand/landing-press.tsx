"use client";

/** Landing and marketing CTAs. Injected here so the shape applies even when the
 *  global stylesheet has not picked up the latest rules. */
const CSS = `
.landing-tabs{max-width:100%}
.landing-tabs .tabs__list-container{
  width:max-content;
  max-width:100%;
  background:#efede6;
  border-radius:999px;
  overflow:hidden;
}
.landing-tabs .tabs__list{
  width:max-content;
  min-width:0;
  background:transparent;
}
.landing-tabs .tabs__list-container__scroller{
  border-radius:999px;
  overflow-x:auto;
  overflow-y:hidden;
  scrollbar-width:none;
}
.landing-tabs .tabs__indicator{
  border-radius:999px;
  translate:none !important;
  width:100% !important;
  height:100% !important;
  inset-inline-start:0 !important;
  top:0 !important;
}
.landing-tabs .tabs__tab{
  width:auto;
  height:26px;
  padding-inline:9px;
  font-size:12px;
  color:#6f6c66;
}
.landing-tabs .tabs__tab[data-selected="true"],
.landing-tabs .tabs__tab[aria-selected="true"]{color:#141414}
@media (max-width:639px){
  .landing-tabs .tabs__tab{height:22px;padding-inline:7px;font-size:11px}
}
html:has(.landing-protect):not(:has(.marketing-dark)),
html:has(.landing-protect):not(:has(.marketing-dark)) body{
  background-color:#f6f5f1;
  color:#141414;
}
a.hero-cta,
button.hero-cta{
  border-radius:9999px;
  box-shadow:none;
  transition:background-color 120ms ease;
}
a.hero-cta.hero-cta--primary,
button.hero-cta.hero-cta--primary{
  background:#000;
  color:#fff;
  box-shadow:none;
}
a.hero-cta--wide{
  width:100%;
}
@media (min-width:640px){
  a.hero-cta--wide{width:auto;min-width:12rem}
}
a.hero-cta:hover,
button.hero-cta:hover,
a.hero-cta:focus-visible,
button.hero-cta:focus-visible{
  transform:none;
  box-shadow:none;
}
a.hero-cta.hero-cta--primary:hover,
button.hero-cta.hero-cta--primary:hover,
a.hero-cta.hero-cta--primary:focus-visible,
button.hero-cta.hero-cta--primary:focus-visible{
  background:#1a1a1a;
  color:#fff;
  transform:none;
  box-shadow:none;
}
a.hero-cta.hero-cta--secondary,
button.hero-cta.hero-cta--secondary{
  background:#f2f2f2;
  color:#000;
  box-shadow:none;
}
a.hero-cta.hero-cta--secondary:hover,
button.hero-cta.hero-cta--secondary:hover,
a.hero-cta.hero-cta--secondary:focus-visible,
button.hero-cta.hero-cta--secondary:focus-visible{
  background:#e8e8e8;
  color:#000;
  transform:none;
  box-shadow:none;
}
a.press-cta,
button.press-cta{
  align-items:center;
  justify-content:center;
  border-radius:9999px;
  border:none;
  text-decoration:none;
  line-height:1;
  cursor:pointer;
  box-shadow:none;
  transition:background-color 120ms ease;
}
a.press-cta--light,
button.press-cta--light{
  background:#f2f2f2;
  color:#000;
  box-shadow:none;
}
a.press-cta--light:hover,
button.press-cta--light:hover,
a.press-cta--light:focus-visible,
button.press-cta--light:focus-visible{
  background:#e8e8e8;
}
a.press-cta--ghost,
button.press-cta--ghost{
  background:rgba(255,255,255,0.1);
  color:#fff;
  box-shadow:none;
}
a.press-cta--ghost:hover,
button.press-cta--ghost:hover,
a.press-cta--ghost:focus-visible,
button.press-cta--ghost:focus-visible{
  background:rgba(255,255,255,0.16);
}
a.hero-cta.hero-cta--ink,
button.hero-cta.hero-cta--ink{
  background:#000;
  color:#fff;
  box-shadow:none;
}
a.hero-cta.hero-cta--ink:hover,
button.hero-cta.hero-cta--ink:hover,
a.hero-cta.hero-cta--ink:focus-visible,
button.hero-cta.hero-cta--ink:focus-visible{
  background:#1a1a1a;
  color:#fff;
  transform:none;
  box-shadow:none;
}
a.press-cta--paper,
button.press-cta--paper{
  background:#f2f2f2;
  color:#000;
  box-shadow:none;
  outline:none;
}
a.press-cta--paper:hover,
button.press-cta--paper:hover,
a.press-cta--paper:focus-visible,
button.press-cta--paper:focus-visible{
  background:#e8e8e8;
}
a.press-cta--accent,
button.press-cta--accent{
  background:#000;
  color:#fff;
  box-shadow:none;
}
a.press-cta--accent:hover,
button.press-cta--accent:hover,
a.press-cta--accent:focus-visible,
button.press-cta--accent:focus-visible{
  background:#1a1a1a;
}
a.press-cta:hover,
button.press-cta:hover,
a.press-cta:focus-visible,
button.press-cta:focus-visible{
  transform:none;
  box-shadow:none;
}
html:root,
html[data-panel-theme="light"]{
  --panel-accent:#8f7018;
  --panel-glow:radial-gradient(ellipse 90% 80% at -5% -5%, rgba(232,197,106,0.28) 0%, rgba(232,197,106,0.1) 34%, rgba(255,255,255,0) 62%);
}
html[data-panel-theme="light"]{
  --panel-bg:#ffffff;
  --panel-card:#f7f7f5;
  --panel-elevated:#ffffff;
}
html[data-panel-theme="dark"],
html .marketing-dark{
  --panel-accent:#f0d090;
  --panel-glow:radial-gradient(ellipse 90% 80% at -5% -5%, rgba(240,208,144,0.32) 0%, rgba(240,208,144,0.12) 34%, rgba(10,14,20,0) 62%);
}
a.link-accent{color:#8f7018}
a.link-accent:hover{color:#6e5610}
html[data-panel-theme="dark"] a.link-accent,
.marketing-dark a.link-accent{color:#f0d090}
html[data-panel-theme="dark"] a.link-accent:hover,
.marketing-dark a.link-accent:hover{color:#f5dc8c}
html a:focus-visible,
html button:focus-visible{outline-color:#007aff}
a.press-plus{
  display:inline-flex;
  align-items:center;
  gap:6px;
  height:32px;
  padding:0 12px;
  border-radius:9999px;
  background:linear-gradient(105deg,#3D3A8C 0%,#F2896B 100%);
  color:#fff;
  font-family:var(--font-kraftig);
  font-size:12px;
  line-height:1;
  text-decoration:none;
  white-space:nowrap;
  box-shadow:none;
}
a.press-plus:hover,
a.press-plus:focus-visible{
  transform:none;
  box-shadow:none;
  color:#fff;
  opacity:1;
}
@container (max-width: 1100px){
  a.press-plus .press-plus-label{display:none}
}
.hero-rolling-word{
  color:#141414;
  vertical-align:baseline;
  /* Underline on the width shell — survives blur/overflow of the inner word */
  background-image:linear-gradient(#141414,#141414);
  background-repeat:no-repeat;
  background-size:100% 2px;
  background-position:left bottom;
  background-origin:padding-box;
  background-clip:padding-box;
}
.hero-rolling-word .hero-rolling-word,
span.hero-rolling-word.inline-block{
  background-image:none;
}
img,svg{-webkit-user-drag:none;user-select:none}
.panel-lip{box-shadow:none}
html[data-panel-theme="dark"] .panel-lip{box-shadow:none}
.panel-pop{background:#fff}
html[data-panel-theme="dark"] .panel-pop{background:#1c222d}
.panel-pop-on{background:#f4f4f5}
html[data-panel-theme="dark"] .panel-pop-on{background:rgba(255,255,255,.08)}
.panel-pop-track{background:#e4e4e7}
html[data-panel-theme="dark"] .panel-pop-track{background:rgba(255,255,255,.08)}
.panel-pop-selected{background:#fff;color:#0a0a0a}
html[data-panel-theme="dark"] .panel-pop-selected{background:#0a0e14;color:#fff}
.panel-nav:hover,
.panel-nav[data-active="true"]{background:#f7f7f5}
html[data-panel-theme="dark"] .panel-nav:hover,
html[data-panel-theme="dark"] .panel-nav[data-active="true"]{background:#232b39}
`;

export function LandingPressStyles() {
  return <style>{CSS}</style>;
}
