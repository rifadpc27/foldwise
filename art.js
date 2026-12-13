"use strict";
const icons = {
  sun:"M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon:"M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z",
  clock:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  flag:"M5 21V4c5-5 9 4 15 0v10c-6 4-10-5-15 0",
  plus:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6 6 18',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.4 9a2.7 2.7 0 1 1 4.3 2.1c-1.2.8-1.7 1.2-1.7 2.5M12 17h.01',
  down:'M6 9l6 6 6-6', back:'M20 12H4m7-7-7 7 7 7', arrow:'M4 12h16m-7-7 7 7-7 7',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  world:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c5.5 5 5.5 15 0 20-5.5-5-5.5-15 0-20Z',
  language:'M2 5h12M8 3v2M5 9c1.2 3 3.2 5.2 6.5 7M12 5C11.4 10 8 14 3 17M12 21l5-12 5 12m-8-4h6',
  science:'M9 3h6m-5 0v6L3.5 19a1.4 1.4 0 0 0 1.2 2h14.6a1.4 1.4 0 0 0 1.2-2L14 9V3M7 14h10M11 17h.01',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  notes:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM4 18q0-1 2-1h13M8 8h7M8 11h4',
  check:'M4 12l5 5L20 6', sync:'M3 8h17l-4-4M21 16H4l4 4',
  history:'M3 4v5h5M3 9a9.3 9.3 0 1 1 .4 7M12 7v5l3 2',
  save:'M6 18a4.5 4.5 0 0 1-.5-9 6.6 6.6 0 0 1 12.7 1.2A4 4 0 0 1 18 18M9 16l2 2 5-5',
  laptop:'M4 16V5h16v11M2 19h20M9 10l2 2 4-4',
  eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  hidden:'M3 3l18 18M5 6Q3 8 2 12q5 8 13 6m-6-13q8-2 13 7l-2 3M9 10a3 3 0 0 0 4 5',
  edit:'M15.7 4.3l4 4M4 16 17.2 2.8a1.6 1.6 0 0 1 2.3 0l1.7 1.7a1.6 1.6 0 0 1 0 2.3L8 20l-5 1Z',
  more:'M5 12h.02m6.98 0h.02M19 12h.02',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  file:'M13 2H5v20h14V8ZM13 2v6h6M9 12h6M9 16h6',
  download:'M12 3v12l-5-5m5 5 5-5M4 15v5h16v-5',
  upload:'M12 15V3L7 8m5-5 5 5M4 15v5h16v-5',
  table:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
  cards:'M8 7h13v14H8zM4 17H3V3h14',
  play:'M6 5q0-2 2-1l12 7q1.5 1 0 2L8 20q-2 1-2-1Z',
  keyboard:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
  list:'M4 5h3v3H4zm0 6h3v3H4zm0 6h3v3H4zM11 6.5h9M11 12.5h9M11 18.5h9',
  retry:'M3 5v5h5m-5 0a9 9 0 1 1 1.5 8',
  menu:'M3 6h18M3 12h18M3 18h18'
};
function icon(name, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${name === 'more' ? 3.6 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}

// Small, original illustrations. Only the selected deck has a cover in the document.
function cover(theme) {
  const globe = `<g transform="rotate(19 219 100)" stroke="#35286c" stroke-width="2.2" stroke-linejoin="round">
    <path d="M219 8v187" stroke-width="6"/>
    <path d="M219 11a89 89 0 0 0 0 178v-7a82 82 0 0 1 0-164Z" fill="#ffbb73"/>
    <circle cx="219" cy="100" r="74" fill="#9081f4"/>
    <g clip-path="url(#sphere)">
      <g stroke="#6351c1" stroke-width="1.2" fill="none">
        <ellipse cx="219" cy="100" rx="37" ry="74"/><path d="M219 24v155m-77-78h158M155 60q60 18 130 0m-130 79q60-18 130 0"/>
      </g>
      <g fill="#fff7df" stroke-width="1.8">
        <path d="M139 73l18-33 38-16 6 12-9 10-5-2-12 9 4 6-2 10-12 5 7 12 17 1 9 8 7 1 7 13-8 13-1 9-13 11-3 15-9-12 1-19-8-7-1-16-8-4-3-12-10-4Z"/>
        <path d="M216 24l3 11-11 16-5-3-3-15Z"/>
        <path d="M239 21l32 4 40 44-14 32-15 1-8-15-10 1-7-12-12-6-7 5-5-4 4-11-6-5 4-10-3-5 7-10Z"/>
        <path d="M233 78l13-1 7 9 14 4 7 12-9 6-3 19-10 14-9-2-1-15-4-12-14 1-6-10 1-12Z"/>
        <path d="M271 133l4-12 3 1-2 12Z"/>
      </g>
      <path d="M222 18a74 74 0 0 1-40 141l1 17 63 8 60-45 1-72Z" fill="#3d258e" opacity=".14" stroke="none"/>
    </g>
    <circle cx="219" cy="100" r="74" fill="none"/>
  </g>
  <path d="M187 179l-3 16h-23q-7 0-12 10h78q-4-10-11-10h-22l2-16Z" stroke="#35286c" stroke-linejoin="round" stroke-width="2.4" fill="#ffbb73"/>`;
  const other = {
    language:`<path fill="#fffaf0" d="M138 68q50-26 80 4 38-28 81-4v107q-45-20-81 2-38-24-80-2Z"/>
      <path d="M218 72v105M152 89q26-10 49 2m-49 14q26-10 49 2m-49 14q26-10 49 2m-49 14q26-10 49 2m30-50q26-10 49-1m-49 17q26-10 49-1m-49 17q26-10 49-1" fill="none"/>
      <path d="M248 136v48l11-10 11 10v-48Z" fill="#ff9a62"/>`,
    code:`<rect x="135" y="46" width="166" height="127" rx="13" fill="#fffdf7"/>
      <path d="M135 77h166M159 61h1m12 0h1m12 0h1" stroke-width="5"/>
      <path d="M192 108l-21 16 21 16m54-32 21 16-21 16m-19-44-16 56" fill="none" stroke-width="8" stroke="#526fe1"/>`,
    science:`<path d="M201 40v53l-47 76q-7 13 8 13h116q14 0 7-13l-47-76V40Z" fill="#fffdf7"/>
      <path d="M193 35h54v12h-54Z" fill="#aa95ff"/>
      <path d="M185 131q14-14 36-5t31 0l27 47H160Z" fill="#47bc9c"/>
      <g fill="#ffcc7d"><circle cx="209" cy="143" r="8"/><circle cx="229" cy="103" r="5"/><circle cx="241" cy="157" r="5"/></g>`,
    notes:`<rect x="143" y="44" width="135" height="139" rx="9" fill="#9685ef" transform="rotate(-10 210 113)"/>
      <rect x="161" y="36" width="126" height="138" rx="9" fill="#fffbec"/>
      <path d="M181 64h87m-87 20h87m-87 20h87m-87 20h60" stroke-width="3"/>
      <path d="M247 152l4-20 47-47 14 14-47 47Z" fill="#ffbd6d"/>`
  };
  return `<svg class="cover" aria-hidden="true" viewBox="0 0 410 225">
    <defs><clipPath id="sphere"><circle cx="219" cy="100" r="74"/></clipPath></defs>
    <ellipse cx="212" cy="205" rx="98" ry="7" fill="#473285" opacity=".13"/>
    <path d="M4 149c62-7 122-91 73-82-46 8 69 115 210 21Q315 71 326 58" stroke="#544385" stroke-width="1.8" stroke-dasharray="5 6" stroke-linecap="round" fill="none"/>
    ${theme === "world" ? globe : `<g stroke="#35286c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-8 218 110)">${other[theme]}</g>`}
    <g stroke="#35286c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M298 39l86-19-39 61-10-24Z" fill="#fffdf4"/>
      <path d="M335 57l49-37-60 31 1 20Z" fill="#bdb0ff"/>
      <path d="M325 71l13-7-3-7Z" fill="#6652bd"/>
      <path d="M107 26q1 13 12 14-11 2-12 14-1-12-12-14 11-1 12-14Zm220 108q1 15 14 17-13 1-14 16-2-15-14-16 12-2 14-17Z" fill="#ffc05c"/>
      <path d="M93 156v14m-7-7h14m251-56v9m-5-4h10" fill="none"/>
      <circle cx="304" cy="191" r="3" fill="#fff"/> <circle cx="47" cy="103" r="3" fill="#ffbd8b"/>
    </g>
  </svg>`;
}
