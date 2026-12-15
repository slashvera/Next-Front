export function getThemeInitScript() {
  // Runs before React hydration to avoid a theme flash.
  const code = `(function(){try{var m=document.cookie.match(/(?:^|; )nym_theme=([^;]+)/);var t=m?decodeURIComponent(m[1]):"system";var dark=t==="dark"||(t==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.theme=dark?"dark":"light";r.dataset.themePref=t;r.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;
  return code;
}
