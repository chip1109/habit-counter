// ほしいもののイラスト（すべて自作のSVG）。bg はタイルの背景色。
'use strict';
const ART_SHADOW = '<ellipse cx="60" cy="104" rx="36" ry="5" fill="#000" opacity=".13"/>';
const ART = {
  coffee:{label:'飲み物', bg:'#f3e6d6', svg:`
    <rect x="38" y="24" width="44" height="76" rx="8" fill="#7a4a24"/>
    <rect x="38" y="44" width="44" height="32" fill="#f3e2c4"/>
    <path d="M49 54h22M49 64h14" stroke="#7a4a24" stroke-width="4" stroke-linecap="round"/>
    <rect x="38" y="24" width="44" height="11" rx="5" fill="#c9ced3"/>
    <rect x="44" y="30" width="9" height="68" fill="#fff" opacity=".18"/>`},
  ramen:{label:'ラーメン', bg:'#fbe3d9', svg:`
    <path d="M70 18L96 58M79 16L101 54" stroke="#c9a46b" stroke-width="4" stroke-linecap="round"/>
    <path d="M18 58H102A42 40 0 0 1 18 58Z" fill="#d8402b"/>
    <path d="M28 76h64" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-dasharray="6 5"/>
    <ellipse cx="60" cy="58" rx="42" ry="10" fill="#f6d78b"/>
    <path d="M30 59q6-6 12 0t12 0 12 0 12 0 12 0" stroke="#fff3c4" stroke-width="3" fill="none"/>
    <ellipse cx="46" cy="55" rx="9" ry="5" fill="#fff"/><circle cx="46" cy="55" r="3.5" fill="#f2a900"/>
    <ellipse cx="70" cy="55" rx="10" ry="5" fill="#b5653a"/>
    <rect x="80" y="36" width="10" height="20" fill="#1f3b2b" transform="rotate(14 85 46)"/>`},
  movie:{label:'映画・エンタメ', bg:'#fdf0c8', svg:`
    <g transform="rotate(-8 60 60)">
    <path d="M18 38h84v14a8 8 0 0 0 0 16v14H18V68a8 8 0 0 0 0-16z" fill="#f2b705"/>
    <path d="M18 38h84v8H18z" fill="#fff" opacity=".25"/>
    <path d="M42 40v40" stroke="#8a6400" stroke-dasharray="4 4" stroke-width="2"/>
    <path d="M71 47l3.5 7 7.7 1.1-5.6 5.4 1.3 7.7-6.9-3.6-6.9 3.6 1.3-7.7-5.6-5.4 7.7-1.1z" fill="#d8402b"/>
    <path d="M26 52h8M26 60h8M26 68h8" stroke="#8a6400" stroke-width="3" stroke-linecap="round"/></g>`},
  yakiniku:{label:'外食・ごちそう', bg:'#f7dcd6', svg:`
    <circle cx="60" cy="60" r="40" fill="#3a3f45"/>
    <circle cx="60" cy="60" r="33" fill="none" stroke="#6b737c" stroke-width="2"/>
    <path d="M32 48h56M28 60h64M32 72h56" stroke="#6b737c" stroke-width="2"/>
    <path d="M34 42q14-8 26 2q-4 12-22 10q-8-4-4-12z" fill="#c0392b"/>
    <path d="M38 46q8-3 16 2" stroke="#f7d6cf" stroke-width="2.5" fill="none"/>
    <path d="M58 62q14-8 26 2q-4 12-22 10q-8-4-4-12z" fill="#b03224"/>
    <path d="M62 66q8-3 16 2" stroke="#f7d6cf" stroke-width="2.5" fill="none"/>
    <circle cx="44" cy="74" r="6" fill="#4caf50"/><circle cx="76" cy="44" r="5" fill="#f2b705"/>`},
  earphones:{label:'ガジェット', bg:'#e3ebf2', svg:`
    <g fill="#fff" stroke="#b9c4ce" stroke-width="2">
    <circle cx="42" cy="28" r="10"/><rect x="38" y="32" width="8" height="22" rx="4"/>
    <circle cx="78" cy="28" r="10"/><rect x="74" y="32" width="8" height="22" rx="4"/></g>
    <rect x="28" y="54" width="64" height="44" rx="20" fill="#f7f9fa" stroke="#b9c4ce" stroke-width="2"/>
    <path d="M28 72h64" stroke="#b9c4ce" stroke-width="2"/>
    <circle cx="60" cy="84" r="3" fill="#3ccf7a"/>`},
  onsen:{label:'温泉・リラックス', bg:'#dcf0f4', svg:`
    <path d="M42 54c-7-9 7-13 0-22M60 54c-7-9 7-13 0-22M78 54c-7-9 7-13 0-22" stroke="#d8402b" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M20 66h80v8a22 22 0 0 1-22 22H42a22 22 0 0 1-22-22z" fill="#b5764a"/>
    <path d="M28 82h64" stroke="#8a5530" stroke-width="3"/>
    <ellipse cx="60" cy="66" rx="40" ry="8" fill="#7fd0e6"/>
    <ellipse cx="50" cy="65" rx="14" ry="2.5" fill="#fff" opacity=".6"/>`},
  game:{label:'ゲーム', bg:'#e6e4fb', svg:`
    <rect x="16" y="38" width="88" height="48" rx="14" fill="#2b2f36"/>
    <rect x="16" y="38" width="20" height="48" rx="10" fill="#5b6cff"/>
    <rect x="84" y="38" width="20" height="48" rx="10" fill="#ff8a3d"/>
    <rect x="38" y="44" width="44" height="36" rx="4" fill="#9fd8ef"/>
    <path d="M42 48h14l-10 28h-4z" fill="#fff" opacity=".28"/>
    <path d="M26 54v10M21 59h10" stroke="#1d2433" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="94" cy="54" r="3.5" fill="#1d2433"/><circle cx="94" cy="68" r="3.5" fill="#1d2433"/>`},
  travel:{label:'旅行', bg:'#d8efe6', svg:`
    <rect x="47" y="18" width="26" height="16" rx="6" fill="none" stroke="#3a3f45" stroke-width="5"/>
    <rect x="28" y="32" width="64" height="64" rx="11" fill="#2e8b6e"/>
    <path d="M45 32v64M75 32v64" stroke="#1f6a53" stroke-width="5"/>
    <rect x="28" y="32" width="64" height="10" rx="5" fill="#fff" opacity=".15"/>
    <circle cx="60" cy="58" r="8" fill="#f2b705"/><rect x="52" y="72" width="16" height="8" rx="2" fill="#d8402b"/>
    <circle cx="38" cy="100" r="5" fill="#3a3f45"/><circle cx="82" cy="100" r="5" fill="#3a3f45"/>`},
  laptop:{label:'パソコン', bg:'#e1e8ef', svg:`
    <rect x="26" y="26" width="68" height="48" rx="5" fill="#3a3f45"/>
    <rect x="31" y="31" width="58" height="38" rx="2" fill="#7fb8e6"/>
    <path d="M34 34h20l-14 32h-6z" fill="#fff" opacity=".22"/>
    <path d="M14 78h92l-7 12H21z" fill="#c9ced3"/>
    <rect x="50" y="78" width="20" height="3.5" rx="1.7" fill="#9aa2aa"/>`},
  hawaii:{label:'海外旅行', bg:'#d4ecf8', svg:`
    <circle cx="88" cy="30" r="14" fill="#f2b705"/>
    <path d="M14 86q23-8 46 0t46 0v14H14z" fill="#2fa3d6"/>
    <path d="M14 94q23-6 46 0t46 0" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>
    <path d="M54 90q-2-30 9-52" stroke="#9a6a3a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M63 38q-20-8-34 4q16-2 34-4zM63 38q-6-18-24-18q12 8 24 18zM63 38q14-14 30-8q-16 2-30 8zM63 38q20 0 26 16q-12-10-26-16z" fill="#2e8b4e"/>
    <circle cx="61" cy="42" r="3.5" fill="#6b4a2a"/>`},
  car:{label:'クルマ', bg:'#fdf0c8', svg:`
    <path d="M14 82V66q0-6 6-8l12-17q3-4 8-4h32q5 0 8 4l14 18q10 2 10 11v12z" fill="#f2b705"/>
    <path d="M38 43h14v15H28zM56 43h17l11 15H56z" fill="#cfeaf5"/>
    <path d="M14 70h90" stroke="#c98f00" stroke-width="2"/>
    <circle cx="34" cy="84" r="11" fill="#2b2f36"/><circle cx="34" cy="84" r="4.5" fill="#c9ced3"/>
    <circle cx="86" cy="84" r="11" fill="#2b2f36"/><circle cx="86" cy="84" r="4.5" fill="#c9ced3"/>
    <rect x="98" y="64" width="6" height="5" rx="2" fill="#fff"/>`},
  bike:{label:'自転車・スポーツ', bg:'#fbe3d9', svg:`
    <circle cx="32" cy="78" r="19" fill="none" stroke="#2b2f36" stroke-width="5"/>
    <circle cx="88" cy="78" r="19" fill="none" stroke="#2b2f36" stroke-width="5"/>
    <path d="M32 78l18-30h28l10 30M50 48l15 30h23M65 78l13-30" stroke="#d8402b" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M42 44h14M74 40h12" stroke="#2b2f36" stroke-width="5" stroke-linecap="round"/>`},
  shirt:{label:'服・おしゃれ', bg:'#e6e8fd', svg:`
    <path d="M42 22l-26 14 10 20 10-6v48h48V50l10 6 10-20-26-14q-8 10-18 10t-18-10z" fill="#5b6cff"/>
    <path d="M42 22q8 10 18 10t18-10" fill="none" stroke="#3f4fd6" stroke-width="3"/>
    <path d="M36 52v46" stroke="#fff" stroke-opacity=".2" stroke-width="6"/>`},
  book:{label:'本・学び', bg:'#dcefe7', svg:`
    <path d="M16 90q22-4 44 6q22-10 44-6v6q-22-4-44 6q-22-10-44-6z" fill="#2e8b6e"/>
    <path d="M60 32q-18-10-40-6v62q22-4 40 6z" fill="#f4f6f8" stroke="#cfd6dc" stroke-width="2"/>
    <path d="M60 32q18-10 40-6v62q-22-4-40 6z" fill="#fff" stroke="#cfd6dc" stroke-width="2"/>
    <path d="M28 42q12-2 22 2M28 52q12-2 22 2M28 62q12-2 22 2M70 44q10-4 22-2M70 54q10-4 22-2M70 64q10-4 22-2" stroke="#b9c2ca" stroke-width="2.5" fill="none"/>`},
  camera:{label:'カメラ・趣味', bg:'#e3e6ea', svg:`
    <path d="M20 42h21l6-11h26l6 11h21v52H20z" fill="#3a3f45"/>
    <circle cx="60" cy="68" r="18" fill="#c9ced3"/><circle cx="60" cy="68" r="12" fill="#2b4a6e"/>
    <circle cx="55" cy="63" r="3.5" fill="#fff" opacity=".7"/>
    <rect x="82" y="50" width="10" height="5" rx="2" fill="#f2b705"/>`},
  gift:{label:'プレゼント・その他', bg:'#fbe0dc', svg:`
    <rect x="26" y="50" width="68" height="48" rx="4" fill="#d8402b"/>
    <rect x="22" y="40" width="76" height="14" rx="3" fill="#e8584a"/>
    <rect x="54" y="40" width="12" height="58" fill="#f2b705"/>
    <path d="M60 40q-22-20-24-4q2 6 24 4zM60 40q22-20 24-4q-2 6-24 4z" fill="#f2b705"/>`}
};
for (const k in ART) ART[k].svg = `<svg viewBox="0 0 120 120" aria-hidden="true">${ART_SHADOW}${ART[k].svg}</svg>`;
