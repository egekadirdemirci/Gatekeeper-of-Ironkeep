// ============================================================================
// GATEKEEPER OF IRONKEEP — Rich 16-Bit Pixel-Art Portrait System (18 Unique)
// Sculpted medieval shoulders, shaded pixel faces, expressive eyes, distinct
// headgear, armor, beards & hand-held props — zero repeated visitor faces!
// ============================================================================

window.Gatekeeper = window.Gatekeeper || {};

(function (GK) {
  const OUT = '#140c1c';

  function baseTorso(main, shade, hi, inner, clasp) {
    return `
      <!-- Sculpted Medieval Shoulders & Tunic -->
      <path d="M12 45 H17 V42 H47 V45 H52 V50 H55 V72 H9 V50 H12 Z" fill="${main}" stroke="${OUT}" stroke-width="2" />
      <rect x="11" y="50" width="7" height="21" fill="${shade}" />
      <rect x="46" y="50" width="7" height="21" fill="${shade}" />
      <rect x="17" y="43" width="30" height="3" fill="${hi}" />
      <rect x="24" y="44" width="16" height="27" fill="${inner}" />
      <rect x="24" y="44" width="2" height="27" fill="${OUT}" opacity="0.45" />
      <rect x="38" y="44" width="2" height="27" fill="${OUT}" opacity="0.45" />
      ${clasp ? `<rect x="29" y="46" width="6" height="5" fill="${clasp}" stroke="${OUT}" stroke-width="1" />` : ''}
    `;
  }

  function baseHumanHead(opts) {
    const skin = opts.skin || '#f4c59f';
    const shade = opts.skinShade || '#d49a72';
    const hi = opts.skinHi || '#fde2c8';
    const brow = opts.brow || '#4a2c1a';
    const eye = opts.eye || '#1e293b';
    const blush = opts.blush || false;
    const mood = opts.mood || 'neutral'; // smile | smirk | stern | gentle | grin

    let mouth = `<rect x="28" y="34" width="8" height="2" fill="#8b4532" />`;
    if (mood === 'smile') {
      mouth = `<rect x="27" y="33" width="2" height="2" fill="#7c3a27" /><rect x="29" y="34" width="6" height="2" fill="#7c3a27" /><rect x="35" y="33" width="2" height="2" fill="#7c3a27" />`;
    } else if (mood === 'smirk') {
      mouth = `<rect x="28" y="34" width="6" height="2" fill="#7c3a27" /><rect x="34" y="33" width="3" height="2" fill="#7c3a27" />`;
    } else if (mood === 'stern') {
      mouth = `<rect x="28" y="34" width="8" height="2" fill="#5c281b" /><rect x="27" y="35" width="2" height="1" fill="#5c281b" /><rect x="35" y="35" width="2" height="1" fill="#5c281b" />`;
    } else if (mood === 'grin') {
      mouth = `<rect x="27" y="33" width="10" height="3" fill="#ffffff" stroke="${OUT}" stroke-width="1" />`;
    } else if (mood === 'gentle') {
      mouth = `<rect x="29" y="34" width="6" height="2" fill="#b45353" />`;
    }

    const browL = mood === 'stern'
      ? `<rect x="23" y="22" width="6" height="2" fill="${brow}" /><rect x="27" y="23" width="2" height="2" fill="${brow}" />`
      : `<rect x="23" y="22" width="6" height="2" fill="${brow}" />`;
    const browR = mood === 'stern'
      ? `<rect x="35" y="22" width="6" height="2" fill="${brow}" /><rect x="35" y="23" width="2" height="2" fill="${brow}" />`
      : `<rect x="35" y="22" width="6" height="2" fill="${brow}" />`;

    return `
      <!-- Neck & Chin Shadow -->
      <rect x="27" y="37" width="10" height="8" fill="${shade}" stroke="${OUT}" stroke-width="1.5" />
      <rect x="29" y="38" width="6" height="5" fill="${skin}" />
      <!-- Ears -->
      <rect x="17" y="25" width="4" height="7" fill="${shade}" stroke="${OUT}" stroke-width="1.5" />
      <rect x="43" y="25" width="4" height="7" fill="${shade}" stroke="${OUT}" stroke-width="1.5" />
      <!-- Sculpted Head -->
      <path d="M21 17 H43 V20 H45 V35 H42 V39 H22 V35 H19 V20 H21 Z" fill="${skin}" stroke="${OUT}" stroke-width="2" />
      <rect x="20" y="20" width="4" height="15" fill="${shade}" />
      <rect x="40" y="20" width="4" height="15" fill="${shade}" opacity="0.5" />
      <rect x="25" y="19" width="14" height="3" fill="${hi}" opacity="0.6" />
      ${blush ? `<rect x="22" y="30" width="4" height="2" fill="#f472b6" opacity="0.55" /><rect x="38" y="30" width="4" height="2" fill="#f472b6" opacity="0.55" />` : ''}
      <!-- Eyes + Eyebrows + Nose -->
      ${browL}${browR}
      <rect x="23" y="25" width="5" height="4" fill="#ffffff" />
      <rect x="25" y="25" width="3" height="4" fill="${eye}" />
      <rect x="25" y="25" width="1" height="1" fill="#ffffff" />
      <rect x="36" y="25" width="5" height="4" fill="#ffffff" />
      <rect x="36" y="25" width="3" height="4" fill="${eye}" />
      <rect x="36" y="25" width="1" height="1" fill="#ffffff" />
      <rect x="31" y="29" width="2" height="3" fill="${shade}" />
      ${mouth}
    `;
  }

  function renderPortrait(kind) {
    let body = '';

    switch (kind) {
      case 'farmer':
        // Bramwell: Golden Straw Hat, bushy warm beard, plaid suspenders, holding wheat sheaf!
        body = `
          ${baseTorso('#784212', '#562e0c', '#9c5a20', '#e6d5b8', '')}
          <rect x="20" y="44" width="4" height="27" fill="#5c2c16" />
          <rect x="40" y="44" width="4" height="27" fill="#5c2c16" />
          <rect x="21" y="55" width="2" height="2" fill="#f5b82e" />
          <rect x="41" y="55" width="2" height="2" fill="#f5b82e" />
          ${baseHumanHead({ skin: '#f0be96', skinShade: '#cc936b', brow: '#6b3a1e', mood: 'smile', blush: true })}
          <!-- Bushy Farmer Beard -->
          <path d="M21 31 H25 V34 H39 V31 H43 V38 H39 V41 H25 V38 H21 Z" fill="#7c4724" stroke="${OUT}" stroke-width="1.5" />
          <rect x="26" y="34" width="12" height="3" fill="#9a5b32" />
          <rect x="29" y="34" width="6" height="2" fill="#f0be96" />
          <!-- Wide Straw Hat with Red Ribbon -->
          <rect x="8" y="15" width="48" height="5" fill="#d97706" stroke="${OUT}" stroke-width="2" />
          <rect x="10" y="16" width="44" height="2" fill="#fbbf24" />
          <path d="M18 6 H46 V15 H18 Z" fill="#f59e0b" stroke="${OUT}" stroke-width="2" />
          <rect x="19" y="12" width="26" height="3" fill="#b91c1c" />
          <!-- Golden Wheat Sheaf Prop -->
          <rect x="51" y="48" width="4" height="22" fill="#d97706" stroke="${OUT}" stroke-width="1" />
          <rect x="49" y="42" width="8" height="8" fill="#facc15" stroke="${OUT}" stroke-width="1.5" />
          <rect x="51" y="40" width="4" height="4" fill="#fef08a" />
        `;
        break;

      case 'merchant':
        // Aldous: Emerald velvet coat, feathered cap, neat grey mustache, holding coin bag!
        body = `
          ${baseTorso('#166534', '#0f4724', '#228b49', '#fef08a', '#f5b82e')}
          <rect x="27" y="45" width="10" height="26" fill="#78350f" />
          <rect x="31" y="46" width="2" height="24" fill="#f5b82e" />
          ${baseHumanHead({ skin: '#f3c6a5', skinShade: '#cf9a77', brow: '#64748b', mood: 'smirk' })}
          <!-- Neat Grey Mustache & Sideburns -->
          <rect x="19" y="21" width="3" height="8" fill="#64748b" />
          <rect x="42" y="21" width="3" height="8" fill="#64748b" />
          <rect x="25" y="31" width="14" height="3" fill="#94a3b8" stroke="${OUT}" stroke-width="1" />
          <!-- Feathered Emerald Merchant Beret -->
          <path d="M14 14 H50 V20 H14 Z" fill="#166534" stroke="${OUT}" stroke-width="2" />
          <path d="M18 8 H46 V15 H18 Z" fill="#15803d" stroke="${OUT}" stroke-width="2" />
          <rect x="19" y="15" width="26" height="2" fill="#f5b82e" />
          <!-- Golden Plume Feather -->
          <path d="M45 3 H51 V13 H45 Z" fill="#facc15" stroke="${OUT}" stroke-width="1.5" />
          <rect x="47" y="5" width="2" height="7" fill="#fef9c3" />
          <!-- Coin Pouch -->
          <rect x="48" y="52" width="11" height="14" fill="#b45309" stroke="${OUT}" stroke-width="1.5" />
          <rect x="51" y="56" width="5" height="5" fill="#fde047" />
        `;
        break;

      case 'alchemist':
        // Malakor: Dark hooded robe, brass glowing green goggles, leather potion belt, bubbling toxic vial!
        body = `
          ${baseTorso('#134e4a', '#0a302e', '#1f6f69', '#27272a', '#f59e0b')}
          <!-- Leather Potion Bandolier -->
          <path d="M16 45 L48 68" stroke="#78350f" stroke-width="5" />
          <rect x="22" y="51" width="4" height="6" fill="#22c55e" stroke="${OUT}" stroke-width="1" />
          <rect x="30" y="56" width="4" height="6" fill="#a855f7" stroke="${OUT}" stroke-width="1" />
          <rect x="38" y="61" width="4" height="6" fill="#22c55e" stroke="${OUT}" stroke-width="1" />
          ${baseHumanHead({ skin: '#e8c4a8', skinShade: '#ba9276', brow: '#1f2937', mood: 'smirk' })}
          <!-- Deep Alchemist Hood -->
          <path d="M14 16 L22 7 H42 L50 16 V36 H44 V20 H20 V36 H14 Z" fill="#115e59" stroke="${OUT}" stroke-width="2" />
          <rect x="22" y="9" width="20" height="4" fill="#14b8a6" opacity="0.35" />
          <!-- Brass Glowing Green Goggles -->
          <rect x="19" y="23" width="26" height="7" fill="#78350f" stroke="${OUT}" stroke-width="1.5" />
          <rect x="21" y="24" width="9" height="5" fill="#4ade80" stroke="${OUT}" stroke-width="1" />
          <rect x="34" y="24" width="9" height="5" fill="#4ade80" stroke="${OUT}" stroke-width="1" />
          <rect x="23" y="25" width="2" height="2" fill="#ecfdf5" />
          <rect x="36" y="25" width="2" height="2" fill="#ecfdf5" />
          <!-- Bubbling Poison Flask -->
          <rect x="50" y="50" width="10" height="15" fill="#16a34a" stroke="${OUT}" stroke-width="1.5" />
          <rect x="53" y="45" width="4" height="5" fill="#cbd5e1" stroke="${OUT}" stroke-width="1" />
          <rect x="52" y="54" width="3" height="3" fill="#bbf7d0" />
        `;
        break;

      case 'warlock':
        // Vespera: Tall starry midnight-purple wizard hat, flowing silver hair, violet glowing eyes, arcane staff!
        body = `
          ${baseTorso('#3b0764', '#240440', '#6b21a8', '#1e1033', '#c084fc')}
          <rect x="29" y="50" width="6" height="20" fill="#a855f7" opacity="0.65" />
          <!-- Flowing Silver Wizard Hair -->
          <rect x="16" y="20" width="6" height="24" fill="#cbd5e1" stroke="${OUT}" stroke-width="1.5" />
          <rect x="42" y="20" width="6" height="24" fill="#cbd5e1" stroke="${OUT}" stroke-width="1.5" />
          ${baseHumanHead({ skin: '#ead5ce', skinShade: '#bfa39b', brow: '#94a3b8', eye: '#a855f7', mood: 'stern' })}
          <!-- Tall Starry Pointed Wizard Hat -->
          <rect x="7" y="16" width="50" height="5" fill="#4c1d95" stroke="${OUT}" stroke-width="2" />
          <path d="M17 16 L31 2 L47 16 Z" fill="#581c87" stroke="${OUT}" stroke-width="2" />
          <rect x="19" y="13" width="26" height="3" fill="#f5b82e" />
          <rect x="30" y="7" width="3" height="3" fill="#fde047" />
          <rect x="25" y="10" width="2" height="2" fill="#e9d5ff" />
          <!-- Arcane Crystal Staff -->
          <rect x="53" y="42" width="4" height="28" fill="#581c87" stroke="${OUT}" stroke-width="1" />
          <rect x="50" y="34" width="10" height="10" fill="#c084fc" stroke="${OUT}" stroke-width="1.5" />
          <rect x="53" y="37" width="4" height="4" fill="#faf5ff" />
        `;
        break;

      case 'knight':
        // Ser Cedric: Polished Steel Greathelm with crimson plume, riveted pauldrons, royal blue & gold cross tabard!
        body = `
          <!-- Heavy Steel Plate & Pauldrons -->
          <path d="M8 44 H18 V41 H46 V44 H56 V52 H54 V72 H10 V52 H8 Z" fill="#64748b" stroke="${OUT}" stroke-width="2" />
          <rect x="10" y="44" width="10" height="10" fill="#94a3b8" stroke="${OUT}" stroke-width="1.5" />
          <rect x="44" y="44" width="10" height="10" fill="#94a3b8" stroke="${OUT}" stroke-width="1.5" />
          <rect x="20" y="43" width="24" height="28" fill="#1d4ed8" stroke="${OUT}" stroke-width="1.5" />
          <rect x="30" y="47" width="4" height="18" fill="#f5b82e" />
          <rect x="24" y="52" width="16" height="4" fill="#f5b82e" />
          <!-- Red Feather Plume -->
          <path d="M27 2 H37 V10 H27 Z" fill="#dc2626" stroke="${OUT}" stroke-width="1.5" />
          <rect x="29" y="3" width="4" height="5" fill="#f87171" />
          <!-- Detailed Steel Greathelm -->
          <path d="M18 11 H46 V38 H42 V42 H22 V38 H18 Z" fill="#cbd5e1" stroke="${OUT}" stroke-width="2" />
          <rect x="20" y="13" width="6" height="24" fill="#f1f5f9" />
          <rect x="38" y="13" width="6" height="24" fill="#94a3b8" />
          <!-- Helmet Visor Slit & Glowing Eyes -->
          <rect x="21" y="21" width="22" height="5" fill="${OUT}" />
          <rect x="25" y="22" width="4" height="3" fill="#38bdf8" />
          <rect x="35" y="22" width="4" height="3" fill="#38bdf8" />
          <!-- Breathing Vents -->
          <rect x="24" y="29" width="16" height="2" fill="#475569" />
          <rect x="24" y="33" width="16" height="2" fill="#475569" />
          <rect x="31" y="26" width="2" height="13" fill="#475569" />
        `;
        break;

      case 'baker':
        // Martha the Baker: Puffy white chef toque hat, warm bun hair, rosy cheeks, flour-dusted apron, steaming pie!
        body = `
          ${baseTorso('#9a3412', '#7c2d12', '#c2410c', '#f8fafc', '')}
          <!-- White Flour-Dusted Apron -->
          <rect x="21" y="46" width="22" height="25" fill="#f8fafc" stroke="${OUT}" stroke-width="1.5" />
          <rect x="23" y="43" width="3" height="6" fill="#e2e8f0" />
          <rect x="38" y="43" width="3" height="6" fill="#e2e8f0" />
          <rect x="25" y="57" width="14" height="8" fill="#e2e8f0" />
          <!-- Warm Chestnut Hair -->
          <rect x="17" y="19" width="5" height="15" fill="#78350f" stroke="${OUT}" stroke-width="1.5" />
          <rect x="42" y="19" width="5" height="15" fill="#78350f" stroke="${OUT}" stroke-width="1.5" />
          ${baseHumanHead({ skin: '#f7ceb0', skinShade: '#d9a47e', brow: '#78350f', mood: 'smile', blush: true })}
          <!-- Puffy White Baker Hat -->
          <path d="M16 14 H48 V20 H16 Z" fill="#e2e8f0" stroke="${OUT}" stroke-width="2" />
          <path d="M14 8 H23 V5 H41 V8 H50 V15 H14 Z" fill="#ffffff" stroke="${OUT}" stroke-width="2" />
          <rect x="22" y="8" width="20" height="4" fill="#f1f5f9" />
          <!-- Steaming Apple Pie Prop -->
          <rect x="46" y="57" width="15" height="8" fill="#d97706" stroke="${OUT}" stroke-width="1.5" />
          <rect x="48" y="54" width="11" height="4" fill="#f59e0b" stroke="${OUT}" stroke-width="1" />
          <rect x="51" y="48" width="2" height="4" fill="#e2e8f0" />
          <rect x="55" y="46" width="2" height="5" fill="#e2e8f0" />
        `;
        break;

      case 'goblin':
        // Ser Real-Human: Sneaky green goblin with HUGE pointy ears, crooked yellow fangs, borrowed crooked red cape & tin helm!
        body = `
          ${baseTorso('#3f3f46', '#27272a', '#52525b', '#991b1b', '#f5b82e')}
          <!-- Oversized Crooked Cardboard Badge -->
          <rect x="26" y="49" width="12" height="12" fill="#1d4ed8" stroke="${OUT}" stroke-width="1.5" />
          <rect x="30" y="51" width="4" height="8" fill="#facc15" />
          <!-- Huge Pointy Green Goblin Ears! -->
          <path d="M4 21 L20 20 V29 L8 28 Z" fill="#65a30d" stroke="${OUT}" stroke-width="2" />
          <rect x="9" y="23" width="8" height="3" fill="#84cc16" />
          <path d="M60 21 L44 20 V29 L56 28 Z" fill="#65a30d" stroke="${OUT}" stroke-width="2" />
          <rect x="47" y="23" width="8" height="3" fill="#84cc16" />
          <!-- Green Goblin Head -->
          <rect x="27" y="37" width="10" height="7" fill="#4d7c0f" stroke="${OUT}" stroke-width="1.5" />
          <path d="M20 18 H44 V36 H40 V40 H24 V36 H20 Z" fill="#65a30d" stroke="${OUT}" stroke-width="2" />
          <rect x="21" y="20" width="4" height="15" fill="#4d7c0f" />
          <!-- Sneaky Red Eyes & Big Fanged Grin -->
          <rect x="23" y="22" width="6" height="2" fill="#365314" />
          <rect x="35" y="22" width="6" height="2" fill="#365314" />
          <rect x="23" y="24" width="6" height="4" fill="#fef08a" stroke="${OUT}" stroke-width="1" />
          <rect x="25" y="25" width="3" height="3" fill="#dc2626" />
          <rect x="35" y="24" width="6" height="4" fill="#fef08a" stroke="${OUT}" stroke-width="1" />
          <rect x="36" y="25" width="3" height="3" fill="#dc2626" />
          <rect x="25" y="32" width="14" height="4" fill="${OUT}" />
          <rect x="27" y="32" width="2" height="3" fill="#fef9c3" />
          <rect x="35" y="32" width="2" height="3" fill="#fef9c3" />
          <!-- Crooked Borrowed Tin Helmet -->
          <path d="M17 12 H47 V19 H17 Z" fill="#94a3b8" stroke="${OUT}" stroke-width="2" />
          <rect x="21" y="8" width="22" height="5" fill="#cbd5e1" stroke="${OUT}" stroke-width="1.5" />
          <rect x="29" y="5" width="6" height="4" fill="#dc2626" />
        `;
        break;

      case 'noble':
        // Lady Rowena: Sapphire velvet gown, white lace collar, auburn curled hair, ruby gold tiara!
        body = `
          ${baseTorso('#1e3a8a', '#172554', '#2563eb', '#f8f1dc', '#f5b82e')}
          <!-- Lace Collar & Pearl Necklace -->
          <path d="M20 42 L32 52 L44 42 H20 Z" fill="#f8fafc" stroke="${OUT}" stroke-width="1.5" />
          <rect x="26" y="43" width="2" height="2" fill="#fde047" />
          <rect x="31" y="45" width="2" height="2" fill="#dc2626" />
          <rect x="36" y="43" width="2" height="2" fill="#fde047" />
          <!-- Flowing Auburn Hair -->
          <path d="M15 16 H49 V40 H43 V22 H21 V40 H15 Z" fill="#7c2d12" stroke="${OUT}" stroke-width="2" />
          <rect x="17" y="18" width="3" height="18" fill="#9a3412" />
          ${baseHumanHead({ skin: '#fae0cb', skinShade: '#deb396', brow: '#7c2d12', eye: '#1d4ed8', mood: 'gentle', blush: true })}
          <!-- Golden Tiara with Ruby Gem -->
          <path d="M19 15 L23 8 L28 13 L32 5 L36 13 L41 8 L45 15 Z" fill="#facc15" stroke="${OUT}" stroke-width="1.5" />
          <rect x="30" y="10" width="4" height="4" fill="#dc2626" />
        `;
        break;

      case 'jester':
        // Pippin: Split red/blue doublet, ruffled collar, 3-point jester hood with golden bells, wooden lute!
        body = `
          <path d="M12 45 H17 V42 H47 V45 H52 V50 H55 V72 H9 V50 H12 Z" fill="#dc2626" stroke="${OUT}" stroke-width="2" />
          <rect x="32" y="43" width="22" height="28" fill="#1d4ed8" />
          <!-- Ruffled Gold & White Jester Collar -->
          <path d="M15 43 L22 50 L27 44 L32 51 L37 44 L42 50 L49 43 Z" fill="#facc15" stroke="${OUT}" stroke-width="1.5" />
          ${baseHumanHead({ skin: '#f6cca9', skinShade: '#d5a179', brow: '#991b1b', mood: 'grin', blush: true })}
          <!-- 3-Point Jester Cap with Jingling Bells -->
          <path d="M8 14 L18 7 L32 10 L46 7 L56 14 L50 20 L44 16 H20 L14 20 Z" fill="#dc2626" stroke="${OUT}" stroke-width="2" />
          <path d="M32 10 L46 7 L56 14 L50 20 L44 16 H32 Z" fill="#1d4ed8" stroke="${OUT}" stroke-width="1.5" />
          <rect x="21" y="15" width="22" height="3" fill="#facc15" />
          <rect x="6" y="15" width="5" height="5" fill="#fde047" stroke="${OUT}" stroke-width="1" />
          <rect x="53" y="15" width="5" height="5" fill="#fde047" stroke="${OUT}" stroke-width="1" />
          <!-- Wooden Lute Prop -->
          <rect x="49" y="44" width="4" height="14" fill="#78350f" stroke="${OUT}" stroke-width="1" />
          <circle cx="51" cy="61" r="7" fill="#d97706" stroke="${OUT}" stroke-width="1.5" />
          <circle cx="51" cy="61" r="2.5" fill="#451a03" />
        `;
        break;

      case 'plague_doctor':
        // Brother Malphas: Wide dark hat, eerie white plague beak mask, amber glowing lenses, black cloak!
        body = `
          ${baseTorso('#18181b', '#09090b', '#3f3f46', '#27272a', '#d97706')}
          <rect x="28" y="44" width="8" height="26" fill="#451a03" />
          <!-- Dark Hooded Head -->
          <path d="M18 16 H46 V40 H18 Z" fill="#18181b" stroke="${OUT}" stroke-width="2" />
          <!-- Wide-Brimmed Leather Hat -->
          <rect x="6" y="15" width="52" height="5" fill="#27272a" stroke="${OUT}" stroke-width="2" />
          <path d="M18 6 H46 V15 H18 Z" fill="#18181b" stroke="${OUT}" stroke-width="2" />
          <rect x="19" y="13" width="26" height="2" fill="#b45309" />
          <!-- Glowing Amber Lenses & Curved White Plague Beak Mask -->
          <rect x="21" y="22" width="8" height="6" fill="#f59e0b" stroke="${OUT}" stroke-width="1.5" />
          <rect x="35" y="22" width="8" height="6" fill="#f59e0b" stroke="${OUT}" stroke-width="1.5" />
          <rect x="23" y="23" width="2" height="2" fill="#fef9c3" />
          <rect x="37" y="23" width="2" height="2" fill="#fef9c3" />
          <path d="M23 28 H41 L37 39 L32 45 L27 39 Z" fill="#e7e5e4" stroke="${OUT}" stroke-width="2" />
          <rect x="31" y="29" width="2" height="14" fill="#a8a29e" />
        `;
        break;

      case 'blacksmith':
        // Garrick: Fiery red beard, iron brow-band, soot-smudged heavy leather apron, forged iron hammer!
        body = `
          ${baseTorso('#57534e', '#3f3b37', '#78716c', '#451a03', '')}
          <!-- Heavy Brown Leather Apron with Iron Rivets -->
          <rect x="19" y="44" width="26" height="27" fill="#5c2c16" stroke="${OUT}" stroke-width="1.5" />
          <rect x="22" y="47" width="3" height="3" fill="#cbd5e1" />
          <rect x="39" y="47" width="3" height="3" fill="#cbd5e1" />
          <rect x="23" y="58" width="18" height="4" fill="#292524" />
          ${baseHumanHead({ skin: '#ebb692', skinShade: '#c68a64', brow: '#9a3412', mood: 'stern' })}
          <!-- Fiery Red Hair & Braided Beard -->
          <path d="M18 11 H46 V20 H18 Z" fill="#b45309" stroke="${OUT}" stroke-width="2" />
          <rect x="18" y="16" width="28" height="3" fill="#64748b" stroke="${OUT}" stroke-width="1" />
          <path d="M20 31 H44 V40 H38 V44 H26 V40 H20 Z" fill="#c2410c" stroke="${OUT}" stroke-width="1.5" />
          <rect x="28" y="33" width="8" height="2" fill="#ebb692" />
          <!-- Forged Iron Hammer Prop -->
          <rect x="52" y="48" width="4" height="22" fill="#78350f" stroke="${OUT}" stroke-width="1" />
          <rect x="46" y="41" width="15" height="9" fill="#64748b" stroke="${OUT}" stroke-width="1.5" />
          <rect x="48" y="43" width="11" height="3" fill="#cbd5e1" />
        `;
        break;

      case 'paladin':
        // Ser Roland: Open-faced silver-crested knight helm, dark beard, gleaming white & gold plate armor, red cape!
        body = `
          <!-- Red Cloak + White-Gold Paladin Breastplate -->
          <path d="M8 45 H56 V72 H8 Z" fill="#991b1b" stroke="${OUT}" stroke-width="2" />
          <path d="M14 43 H50 V72 H14 Z" fill="#e2e8f0" stroke="${OUT}" stroke-width="2" />
          <rect x="16" y="44" width="10" height="8" fill="#f5b82e" stroke="${OUT}" stroke-width="1.5" />
          <rect x="38" y="44" width="10" height="8" fill="#f5b82e" stroke="${OUT}" stroke-width="1.5" />
          <rect x="30" y="48" width="4" height="18" fill="#d97706" />
          <rect x="24" y="53" width="16" height="4" fill="#d97706" />
          ${baseHumanHead({ skin: '#f1c19b', skinShade: '#cb936b', brow: '#1f2937', mood: 'stern' })}
          <!-- Neat Dark Beard -->
          <rect x="22" y="33" width="20" height="7" fill="#1e293b" stroke="${OUT}" stroke-width="1" />
          <rect x="28" y="34" width="8" height="2" fill="#f1c19b" />
          <!-- Open-Faced Silver Winged Helm -->
          <path d="M17 12 H47 V22 H42 V36 H46 V12 Z" fill="#cbd5e1" stroke="${OUT}" stroke-width="2" />
          <path d="M17 12 H47 V20 H17 Z" fill="#e2e8f0" stroke="${OUT}" stroke-width="2" />
          <rect x="17" y="20" width="5" height="15" fill="#94a3b8" stroke="${OUT}" stroke-width="1.5" />
          <rect x="42" y="20" width="5" height="15" fill="#94a3b8" stroke="${OUT}" stroke-width="1.5" />
          <rect x="29" y="6" width="6" height="10" fill="#facc15" stroke="${OUT}" stroke-width="1.5" />
        `;
        break;

      case 'bard':
        // Oswin the Bard: Stylish burgundy feathered beret, charming goatee, teal embroidered doublet, golden harp!
        body = `
          ${baseTorso('#0f766e', '#115e59', '#14b8a6', '#fef3c7', '#f5b82e')}
          <!-- Diagonal Burgundy Sash -->
          <path d="M18 44 L46 70" stroke="#9f1239" stroke-width="6" />
          ${baseHumanHead({ skin: '#f5c7a3', skinShade: '#d19b74', brow: '#5c2c16', eye: '#0f766e', mood: 'smile' })}
          <!-- Charming Goatee & Wavy Hair -->
          <rect x="18" y="18" width="4" height="12" fill="#78350f" />
          <rect x="42" y="18" width="4" height="12" fill="#78350f" />
          <rect x="29" y="37" width="6" height="4" fill="#78350f" />
          <!-- Burgundy Feathered Beret -->
          <path d="M13 13 H49 V19 H13 Z" fill="#881337" stroke="${OUT}" stroke-width="2" />
          <path d="M17 7 H45 V14 H17 Z" fill="#be123c" stroke="${OUT}" stroke-width="2" />
          <path d="M44 2 H51 V13 H44 Z" fill="#f8fafc" stroke="${OUT}" stroke-width="1.5" />
          <!-- Mini Golden Harp -->
          <path d="M49 48 H59 V64 H49 Z" fill="none" stroke="#f5b82e" stroke-width="2.5" />
          <rect x="52" y="50" width="1" height="12" fill="#fef08a" />
          <rect x="55" y="50" width="1" height="12" fill="#fef08a" />
        `;
        break;

      case 'healer':
        // Sister Beatrice: Soft white medieval wimple/veil, gentle emerald herbalist cloak, gold leaf clasp, healing tonic!
        body = `
          ${baseTorso('#15803d', '#14532d', '#22c55e', '#f8fafc', '#facc15')}
          <!-- White Medieval Veil / Wimple framing head -->
          <path d="M14 14 H50 V44 H42 V20 H22 V44 H14 Z" fill="#f8fafc" stroke="${OUT}" stroke-width="2" />
          <rect x="16" y="15" width="32" height="4" fill="#e2e8f0" />
          ${baseHumanHead({ skin: '#fae0cc', skinShade: '#dfb597', brow: '#78350f', eye: '#15803d', mood: 'gentle', blush: true })}
          <!-- Gold Forehead Circlet -->
          <rect x="20" y="16" width="24" height="3" fill="#f5b82e" stroke="${OUT}" stroke-width="1" />
          <!-- Glowing Mint Healing Vial -->
          <rect x="49" y="50" width="10" height="14" fill="#34d399" stroke="${OUT}" stroke-width="1.5" />
          <rect x="52" y="46" width="4" height="4" fill="#f8fafc" stroke="${OUT}" stroke-width="1" />
          <rect x="51" y="53" width="3" height="5" fill="#ecfdf5" />
        `;
        break;

      case 'dark_knight':
        // Ser Mordred: Menacing horned black-iron helmet, glowing crimson visor slit, spiked pauldrons & crimson cape!
        body = `
          <path d="M8 44 H56 V72 H8 Z" fill="#7f1d1d" stroke="${OUT}" stroke-width="2" />
          <path d="M12 43 H52 V72 H12 Z" fill="#27272a" stroke="${OUT}" stroke-width="2" />
          <!-- Spiked Black Pauldrons -->
          <path d="M6 42 L18 42 V54 H10 Z" fill="#3f3f46" stroke="${OUT}" stroke-width="2" />
          <path d="M58 42 L46 42 V54 H54 Z" fill="#3f3f46" stroke="${OUT}" stroke-width="2" />
          <rect x="28" y="46" width="8" height="22" fill="#991b1b" />
          <!-- Curved Black Helmet Horns -->
          <path d="M18 16 L8 6 L16 22 Z" fill="#52525b" stroke="${OUT}" stroke-width="2" />
          <path d="M46 16 L56 6 L48 22 Z" fill="#52525b" stroke="${OUT}" stroke-width="2" />
          <!-- Black Iron Helm with Glowing Red Visor -->
          <path d="M18 12 H46 V38 L32 44 L18 38 Z" fill="#27272a" stroke="${OUT}" stroke-width="2" />
          <rect x="20" y="14" width="6" height="22" fill="#3f3f46" />
          <rect x="21" y="23" width="22" height="5" fill="#09090b" />
          <rect x="24" y="24" width="6" height="3" fill="#ef4444" />
          <rect x="34" y="24" width="6" height="3" fill="#ef4444" />
        `;
        break;

      case 'goblin_noble':
        // Lord Humann: Green goblin wearing a comically crooked giant noble hat & FAKE white cotton beard!
        body = `
          ${baseTorso('#581c87', '#3b0764', '#7e22ce', '#fef08a', '#facc15')}
          <!-- Huge Pointy Green Ears sticking straight out! -->
          <path d="M4 22 L20 20 V29 L7 29 Z" fill="#65a30d" stroke="${OUT}" stroke-width="2" />
          <path d="M60 22 L44 20 V29 L57 29 Z" fill="#65a30d" stroke="${OUT}" stroke-width="2" />
          <!-- Green Face -->
          <path d="M20 17 H44 V38 H20 Z" fill="#65a30d" stroke="${OUT}" stroke-width="2" />
          <rect x="23" y="23" width="6" height="4" fill="#fef08a" stroke="${OUT}" stroke-width="1" />
          <rect x="25" y="24" width="3" height="3" fill="#dc2626" />
          <rect x="35" y="23" width="6" height="4" fill="#fef08a" stroke="${OUT}" stroke-width="1" />
          <rect x="36" y="24" width="3" height="3" fill="#dc2626" />
          <!-- Obviously FAKE White Cotton Beard (taped crookedly!) -->
          <path d="M20 31 H44 V42 H38 V46 H26 V42 H20 Z" fill="#f8fafc" stroke="${OUT}" stroke-width="1.5" />
          <rect x="22" y="33" width="20" height="2" fill="#cbd5e1" />
          <!-- Giant Fancy Velvet Hat with Gold Crown Band -->
          <rect x="10" y="13" width="44" height="6" fill="#7e22ce" stroke="${OUT}" stroke-width="2" />
          <path d="M16 4 H48 V14 H16 Z" fill="#9333ea" stroke="${OUT}" stroke-width="2" />
          <rect x="17" y="11" width="30" height="3" fill="#facc15" />
          <rect x="30" y="6" width="4" height="4" fill="#dc2626" />
        `;
        break;

      case 'queen_envoy':
        // Lady Evelyn: Golden blonde braided hair, silver royal diadem, crimson velvet gown & Banquet Cake!
        body = `
          ${baseTorso('#881337', '#500724', '#be123c', '#fef3c7', '#facc15')}
          <rect x="27" y="44" width="10" height="26" fill="#f5b82e" opacity="0.28" />
          <!-- Golden Blonde Hair -->
          <path d="M15 15 H49 V42 H42 V21 H22 V42 H15 Z" fill="#eab308" stroke="${OUT}" stroke-width="2" />
          <rect x="17" y="17" width="3" height="20" fill="#fde047" />
          ${baseHumanHead({ skin: '#fde2cc', skinShade: '#e0b394', brow: '#a16207', eye: '#0284c7', mood: 'smile', blush: true })}
          <!-- Silver & Sapphire Royal Crown -->
          <path d="M19 15 L23 7 L28 12 L32 4 L36 12 L41 7 L45 15 Z" fill="#e2e8f0" stroke="${OUT}" stroke-width="1.5" />
          <rect x="30" y="9" width="4" height="4" fill="#38bdf8" />
          <!-- Royal Banquet Cake -->
          <rect x="46" y="55" width="15" height="12" fill="#fef3c7" stroke="${OUT}" stroke-width="1.5" />
          <rect x="46" y="55" width="15" height="4" fill="#f43f5e" />
          <rect x="52" y="50" width="3" height="5" fill="#facc15" />
        `;
        break;

      case 'bandit':
      default:
        // Vex the Bandit: Dark rogue hood, lower-face red bandana mask, scarred eyebrow, leather straps & hidden vial!
        body = `
          ${baseTorso('#27272a', '#18181b', '#3f3f46', '#451a03', '#71717a')}
          <!-- Leather Cross Straps -->
          <path d="M16 44 L48 70" stroke="#78350f" stroke-width="4.5" />
          <path d="M48 44 L16 70" stroke="#78350f" stroke-width="4.5" />
          ${baseHumanHead({ skin: '#e6b898', skinShade: '#be8c6a', brow: '#18181b', eye: '#7f1d1d', mood: 'stern' })}
          <!-- Scar across left eyebrow -->
          <rect x="24" y="20" width="2" height="7" fill="#dc2626" opacity="0.8" />
          <!-- Dark Rogue Hood -->
          <path d="M13 18 L22 6 H42 L51 18 V39 H44 V20 H20 V39 H13 Z" fill="#1f2937" stroke="${OUT}" stroke-width="2" />
          <!-- Crimson Lower-Face Bandit Bandana -->
          <path d="M19 30 H45 V39 L32 43 L19 39 Z" fill="#991b1b" stroke="${OUT}" stroke-width="1.5" />
          <rect x="22" y="32" width="20" height="2" fill="#dc2626" />
          <!-- Suspicious Glowing Poison Bottle peeking out -->
          <rect x="49" y="53" width="9" height="13" fill="#22c55e" stroke="${OUT}" stroke-width="1.5" />
          <rect x="51" y="49" width="5" height="4" fill="#cbd5e1" />
        `;
        break;
    }

    return `
      <svg viewBox="0 0 64 72" width="212" height="232" style="shape-rendering:crispEdges">
        ${body}
      </svg>
    `;
  }

  GK.renderPortrait = renderPortrait;
})(window.Gatekeeper);
