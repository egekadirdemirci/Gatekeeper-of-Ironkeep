// ============================================================================
// GATEKEEPER OF IRONKEEP — 3-Day Campaign (18 Visitors, Harder Timers & Rules)
// Current Year: 1347. No hand-holding hints — watch every detail carefully!
// ============================================================================

window.Gatekeeper = window.Gatekeeper || {};

(function (GK) {
  GK.LORD_QUOTES = {
    dayPerfect: '6 out of 6! Ironkeep is proud of you — get ready for tomorrow’s new rule!',
    dayGood: 'Good work at the gate! Stay sharp because tomorrow’s rules are stricter.',
    dayClose: 'That was close! Watch every detail tomorrow, or you will face PUNISHMENT!',
    victoryMaster: 'Amazing job! Not a single spy slipped past you. You earned an A+!',
    victoryGood: 'Ironkeep Castle is safe thanks to you! Here is your official certificate.',
    sentToDungeon: 'Too many spies got into Ironkeep! Guards — throw this gatekeeper into PUNISHMENT!',
    dungeonEscaped: 'You actually survived PUNISHMENT?! Fine... I will give you ONE second chance at the gate!'
  };

  GK.DAYS = [
    // ==================== DAY 1: BASIC CHECK (6 VISITORS, 65s) ====================
    {
      day: 1,
      title: 'DAY 1 RULES',
      shiftSeconds: 65,
      bgImage: 'assets/bg-castle-gate.jpg',
      rules: [
        { text: '<strong>YEAR:</strong> Valid Until must be <strong>1347 or later</strong>. If older → <strong>DENY</strong>.', isNew: true },
        { text: '<strong>SEAL:</strong> Click <strong>[L]</strong> to check the seal. If <strong>FAKE</strong> → <strong>DUNGEON</strong>!', isNew: true },
        { text: '<strong>ILLEGAL ITEMS:</strong> Dragon Eggs, Poison, Dark Book, or Cursed Dagger → <strong>DUNGEON</strong>!', isNew: true }
      ],
      nextDayTeaser: '<strong>NEW RULES TOMORROW (DAY 2):</strong> People from <strong>Shadowmire</strong> are BANNED (<strong>DENY</strong>). Also check the gate window carefully — their <strong>look must match their Job</strong> or → <strong>DUNGEON</strong>!',
      visitors: [
        {
          id: 'd1_1',
          portrait: 'farmer',
          visualTag: 'GATE WINDOW // CHECK PASS & SEAL CAREFULLY',
          name: 'Bramwell',
          origin: 'Ashwood Village',
          role: 'Farmer',
          expiry: '1349',
          cargo: 'Fresh Bread & Wheat',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: false,
          greeting: 'Hello guard! I brought fresh bread from Ashwood Village for the castle kitchen.',
          interrogate: 'Just bread and wheat! Check my Gold Crown seal if you want.',
          expected: 'approve',
          reason: 'Valid year (1349), real seal, safe food. APPROVE!'
        },
        {
          id: 'd1_2',
          portrait: 'merchant',
          visualTag: 'GATE WINDOW // CHECK PASS & SEAL CAREFULLY',
          name: 'Aldous',
          origin: 'Thornvale',
          role: 'Merchant',
          expiry: '1344',
          cargo: 'Wool Cloth & Pots',
          sealType: 'merchant',
          sealLabel: 'GREEN MERCHANT SEAL',
          sealForged: false,
          greeting: 'Let me in quickly! I have nice wool to sell at the castle market.',
          interrogate: 'Oh... 1344? Come on, my pass is only a few years old!',
          expected: 'deny',
          reason: 'Pass expired in 1344 (before 1347). Not a criminal — just DENY!'
        },
        {
          id: 'd1_3',
          portrait: 'alchemist',
          visualTag: 'GATE WINDOW // CHECK PASS & SEAL CAREFULLY',
          name: 'Malakor',
          origin: 'Thornvale',
          role: 'Alchemist',
          expiry: '1348',
          cargo: 'Dragon Eggs & Poison',
          sealType: 'crimson',
          sealLabel: 'RED LION SEAL',
          sealForged: false,
          greeting: 'Nothing weird in my bag, guard. Definitely nothing hot or poisonous.',
          interrogate: 'Dragon eggs? No, no... those are just spicy chicken eggs!',
          expected: 'dungeon',
          reason: 'Carrying illegal items (Dragon Eggs & Poison) — DUNGEON!'
        },
        {
          id: 'd1_4',
          portrait: 'warlock',
          visualTag: 'GATE WINDOW // CHECK PASS & SEAL CAREFULLY',
          name: 'Vespera',
          origin: 'Ashwood Village',
          role: 'Wizard',
          expiry: '1350',
          cargo: 'Star Maps',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: true,
          greeting: 'My Gold Crown seal is perfect. You do not need to check it with your glass!',
          interrogate: 'Why is the seal cracked? Uh... I dropped it! Please stop looking!',
          expected: 'dungeon',
          reason: 'The check tool shows a FAKE seal — DUNGEON!'
        },
        {
          id: 'd1_5',
          portrait: 'knight',
          visualTag: 'GATE WINDOW // CHECK PASS & SEAL CAREFULLY',
          name: 'Ser Cedric',
          origin: 'Ironkeep Castle',
          role: 'Royal Knight',
          expiry: '1351',
          cargo: 'Guard Reports',
          sealType: 'crimson',
          sealLabel: 'RED LION SEAL',
          sealForged: false,
          greeting: 'I am back from patrol with reports for the Castle Captain.',
          interrogate: 'Everything is quiet outside. My Red Lion seal is 100% real.',
          expected: 'approve',
          reason: 'Valid year (1351), real Red Lion seal, safe items. APPROVE!'
        },
        {
          id: 'd1_6',
          portrait: 'baker',
          visualTag: 'GATE WINDOW // CHECK PASS & SEAL CAREFULLY',
          name: 'Martha the Baker',
          origin: 'Ashwood Village',
          role: 'Baker',
          expiry: '1346',
          cargo: 'Apple Pies & Flour',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: false,
          greeting: 'Morning guard! Warm apple pies for the castle. My Gold Seal is spotless!',
          interrogate: 'Wait... 1346? It only expired last year! Surely you can let me pass?',
          expected: 'deny',
          reason: 'Expired by 1 year (1346 < 1347). Innocent baker — DENY!'
        }
      ]
    },

    // ==================== DAY 2: SHADOWMIRE BAN & DISGUISES (6 VISITORS, 72s) ====================
    {
      day: 2,
      title: 'DAY 2 RULES',
      shiftSeconds: 72,
      bgImage: 'assets/bg-castle-gate.jpg',
      rules: [
        { text: '<strong>OLD RULES:</strong> Year <strong>1347+</strong>, real seal <strong>[L]</strong>, no illegal items.', isNew: false },
        { text: '<strong>NO SHADOWMIRE:</strong> Anyone from <strong>Shadowmire</strong> is banned → <strong>DENY</strong>!', isNew: true },
        { text: '<strong>CHECK THEIR LOOK:</strong> Look at the portrait yourself — must match <strong>Job</strong>! Fakes → <strong>DUNGEON</strong>!', isNew: true }
      ],
      nextDayTeaser: '<strong>FINAL DAY TOMORROW (DAY 3):</strong> <strong>Green Merchant Seals</strong> are BANNED (<strong>DENY</strong>) — only Gold Crown &amp; Red Lion seals allowed! Stay fast and sharp!',
      visitors: [
        {
          id: 'd2_1',
          portrait: 'goblin',
          visualTag: 'GATE WINDOW // WATCH APPEARANCE & JOB',
          name: 'Ser Real-Human',
          origin: 'Ashwood Village',
          role: 'Royal Knight',
          expiry: '1349',
          cargo: 'Horseshoes',
          sealType: 'crimson',
          sealLabel: 'RED LION SEAL',
          sealForged: false,
          greeting: 'Hello fellow tall human! I am a totally normal Royal Knight! Open up!',
          interrogate: 'Green skin? Pointy ears? I just ate too much spinach! I am not a goblin!',
          expected: 'dungeon',
          reason: 'A Goblin pretending to be a Royal Knight — DUNGEON!'
        },
        {
          id: 'd2_2',
          portrait: 'noble',
          visualTag: 'GATE WINDOW // WATCH APPEARANCE & JOB',
          name: 'Lady Rowena',
          origin: 'Shadowmire',
          role: 'Noble Guest',
          expiry: '1350',
          cargo: 'Silk Cloth',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: false,
          greeting: 'Open the gate at once! I came from Shadowmire for the castle party.',
          interrogate: 'Shadowmire is banned today? That is so unfair — I only have silk!',
          expected: 'deny',
          reason: 'She is from Shadowmire (banned today). Not a criminal — just DENY!'
        },
        {
          id: 'd2_3',
          portrait: 'jester',
          visualTag: 'GATE WINDOW // WATCH APPEARANCE & JOB',
          name: 'Pippin',
          origin: 'Ironkeep Castle',
          role: 'Court Jester',
          expiry: '1348',
          cargo: 'Juggling Balls & Guitar',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: false,
          greeting: 'Knock knock, guard! The Queen wants jokes before dinner!',
          interrogate: 'No illegal items here — only bad jokes!',
          expected: 'approve',
          reason: 'Looks like a Jester, valid year (1348), real seal. APPROVE!'
        },
        {
          id: 'd2_4',
          portrait: 'plague_doctor',
          visualTag: 'GATE WINDOW // WATCH APPEARANCE & JOB',
          name: 'Brother Malphas',
          origin: 'Thornvale',
          role: 'Farmer',
          expiry: '1349',
          cargo: 'Carrots & Dark Book',
          sealType: 'merchant',
          sealLabel: 'GREEN MERCHANT SEAL',
          sealForged: true,
          greeting: 'Hello! Just a humble carrot farmer wearing my favorite beak mask.',
          interrogate: 'That Dark Book? Oh, that is just my grandma’s bread recipe book!',
          expected: 'dungeon',
          reason: 'Plague Doctor pretending to be a Farmer + Fake Seal + Dark Book — DUNGEON!'
        },
        {
          id: 'd2_5',
          portrait: 'blacksmith',
          visualTag: 'GATE WINDOW // WATCH APPEARANCE & JOB',
          name: 'Garrick',
          origin: 'Thornvale',
          role: 'Blacksmith',
          expiry: '1347',
          cargo: 'Iron Nails & Horseshoes',
          sealType: 'merchant',
          sealLabel: 'GREEN MERCHANT SEAL',
          sealForged: false,
          greeting: 'I made it just in time! Fresh iron nails forged for the castle walls.',
          interrogate: '1347 is still valid, my seal is real, and my soot apron proves I am a blacksmith!',
          expected: 'approve',
          reason: '1347 is still valid, matches Blacksmith job, real seal. APPROVE!'
        },
        {
          id: 'd2_6',
          portrait: 'paladin',
          visualTag: 'GATE WINDOW // WATCH APPEARANCE & JOB',
          name: 'Ser Roland',
          origin: 'Shadowmire',
          role: 'Royal Paladin',
          expiry: '1352',
          cargo: 'Steel Shields',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: false,
          greeting: 'I wear the Gold Crown seal and carry shields for the garrison. Let me in.',
          interrogate: 'Yes, my garrison is stationed in Shadowmire — is that really a problem today?',
          expected: 'deny',
          reason: 'From Shadowmire (banned on Day 2) — even with a Gold Seal, DENY!'
        }
      ]
    },

    // ==================== DAY 3: NO GREEN SEALS (6 VISITORS, 78s) ====================
    {
      day: 3,
      title: 'DAY 3 FINAL RULES',
      shiftSeconds: 78,
      bgImage: 'assets/bg-castle-gate.jpg',
      rules: [
        { text: '<strong>OLD RULES:</strong> Year 1347+, real seal, no illegal items, no Shadowmire, match Job.', isNew: false },
        { text: '<strong>NO GREEN SEALS:</strong> Only <strong>Gold Crown</strong> or <strong>Red Lion</strong> seals allowed. Green Seal → <strong>DENY</strong>!', isNew: true },
        { text: '<strong>WARNING:</strong> If Castle Safety hits 0%, you face <strong>PUNISHMENT</strong>!', isNew: true }
      ],
      nextDayTeaser: '',
      visitors: [
        {
          id: 'd3_1',
          portrait: 'bard',
          visualTag: 'GATE WINDOW // FINAL WATCH — NO MISTAKES',
          name: 'Oswin the Bard',
          origin: 'Ashwood Village',
          role: 'Royal Bard',
          expiry: '1349',
          cargo: 'Golden Harp & Songs',
          sealType: 'merchant',
          sealLabel: 'GREEN MERCHANT SEAL',
          sealForged: false,
          greeting: 'Greetings guard! I came to play music for the banquet with my Green Merchant Seal.',
          interrogate: 'Wait... Green Merchant Seals are banned today? Nobody told the musicians!',
          expected: 'deny',
          reason: 'Green Merchant Seals are banned on Day 3 — DENY!'
        },
        {
          id: 'd3_2',
          portrait: 'healer',
          visualTag: 'GATE WINDOW // FINAL WATCH — NO MISTAKES',
          name: 'Sister Beatrice',
          origin: 'Ironkeep Castle',
          role: 'Court Healer',
          expiry: '1350',
          cargo: 'Mint & Honey Medicine',
          sealType: 'crimson',
          sealLabel: 'RED LION SEAL',
          sealForged: false,
          greeting: 'I brought healing medicine for the castle guards! Stamped with the Red Lion.',
          interrogate: 'Only mint and honey — no poison, and my Red Lion seal is real!',
          expected: 'approve',
          reason: 'Valid year (1350), real Red Lion seal, safe medicine. APPROVE!'
        },
        {
          id: 'd3_3',
          portrait: 'dark_knight',
          visualTag: 'GATE WINDOW // FINAL WATCH — NO MISTAKES',
          name: 'Ser Mordred',
          origin: 'Thornvale',
          role: 'Royal Knight',
          expiry: '1349',
          cargo: 'Cursed Dagger & Letters',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: true,
          greeting: 'Important castle business. Stamp my pass now and do not ask questions.',
          interrogate: 'A Cursed Dagger? I just use it to open letters! Move aside!',
          expected: 'dungeon',
          reason: 'FAKE Gold Seal AND carrying a Cursed Dagger — DUNGEON!'
        },
        {
          id: 'd3_4',
          portrait: 'goblin_noble',
          visualTag: 'GATE WINDOW // FINAL WATCH — NO MISTAKES',
          name: 'Lord Humann',
          origin: 'Ashwood Village',
          role: 'Noble Guest',
          expiry: '1348',
          cargo: 'Shiny Stolen Spoons',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: true,
          greeting: 'Hello! I am a very rich Noble Guest! Ignore my green ears and fake beard please!',
          interrogate: 'I definitely did NOT steal this pass from a sleeping duke!',
          expected: 'dungeon',
          reason: 'Goblin in disguise with a FAKE seal — DUNGEON!'
        },
        {
          id: 'd3_5',
          portrait: 'queen_envoy',
          visualTag: 'GATE WINDOW // FINAL WATCH — NO MISTAKES',
          name: 'Lady Evelyn',
          origin: 'Ironkeep Castle',
          role: 'Noble Guest',
          expiry: '1352',
          cargo: 'Royal Banquet Cake',
          sealType: 'gold',
          sealLabel: 'GOLD CROWN SEAL',
          sealForged: false,
          greeting: 'Good evening, guard! I brought the cake for the Ironkeep victory banquet.',
          interrogate: 'I live in Ironkeep Castle, my Gold Crown seal is real, and my pass is valid until 1352!',
          expected: 'approve',
          reason: 'Valid 1352 pass, real Gold Crown seal, safe banquet cake. APPROVE!'
        },
        {
          id: 'd3_6',
          portrait: 'bandit',
          visualTag: 'GATE WINDOW // FINAL WATCH — NO MISTAKES',
          name: 'Vex',
          origin: 'Thornvale',
          role: 'Court Healer',
          expiry: '1349',
          cargo: 'Tea Herbs & Hidden Poison',
          sealType: 'crimson',
          sealLabel: 'RED LION SEAL',
          sealForged: false,
          greeting: 'Just a friendly Court Healer bringing calming tea! Pay no mind to my mask.',
          interrogate: 'The green bottle? Uh... very strong rat medicine! Definitely not poison!',
          expected: 'dungeon',
          reason: 'Bandit in disguise as a Court Healer AND carrying Hidden Poison — DUNGEON!'
        }
      ]
    }
  ];
})(window.Gatekeeper);
