// ============================================================================
// GATEKEEPER OF IRONKEEP — Main Game Engine, GSAP Choreography, Lenis Smooth
// Scroll, Achievement System, Audio Mixer, Fullscreen & PNG Decree Generator.
// ============================================================================

window.Gatekeeper = window.Gatekeeper || {};

(function (GK) {
  const ACHIEVEMENTS = {
    eagle_eye: {
      title: 'EAGLE EYE',
      desc: 'Found a fake seal using the check tool!'
    },
    interrogator: {
      title: 'GOOD DETECTIVE',
      desc: 'Asked questions to 5 visitors at the gate!'
    },
    dungeon_master: {
      title: 'SPY CATCHER',
      desc: 'Sent 3 criminals or spies to the Dungeon!'
    },
    perfect_day: {
      title: 'PERFECT DAY',
      desc: 'Got 6 out of 6 right on a full day!'
    },
    dungeon_escapee: {
      title: 'PUNISHMENT SURVIVOR',
      desc: 'Survived PUNISHMENT and escaped with all 3 keys!'
    },
    grand_warden: {
      title: 'MASTER GUARD',
      desc: 'Finished all 3 days with at least 85% accuracy!'
    }
  };

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  class GatekeeperGame {
    constructor() {
      this.state = 'menu'; // menu | playing | verdict | paused | dayend | gameover | victory | dungeon3d
      this.activeDays = [];
      this.lastDay1FirstId = null;
      this.dayIndex = 0;
      this.visitorIndex = 0;
      this.dungeonFromGameOver = false;
      this.gold = 100;
      this.dayGoldEarned = 0;
      this.security = 100;
      this.streak = 0;
      this.maxStreak = 0;
      this.dayCorrect = 0;
      this.totalCorrect = 0;
      this.totalProcessed = 0;
      this.spiesCaught = 0;
      this.interrogateCount = 0;
      this.sealInspected = false;
      this.interrogatedVisitor = false;

      this.dayGoldHistory = [100, 100, 100];
      this.daySecurityHistory = [100, 100, 100];
      this.decisionCounts = { approved: 0, denied: 0, dungeon: 0, mistakes: 0 };

      this.timerTotal = 95;
      this.timerRemaining = 95;
      this.timerInterval = null;
      this.verdictTimeout = null;

      this.unlockedAchievements = new Set();
      this.toastQueue = [];
      this.toastActive = false;
      this.toastTimer = null;

      this.lenis = null;
      this.dom = this._collectDOM();
    }

    _collectDOM() {
      const $ = (id) => document.getElementById(id);
      return {
        shell: $('game-shell'),
        hud: $('hud'),
        workspace: $('booth-workspace'),
        hudDay: $('hud-day'),
        hudQueue: $('hud-queue'),
        hudSecText: $('hud-security-text'),
        hudSecFill: $('hud-security-fill'),
        hudTimerText: $('hud-timer-text'),
        hudTimerFill: $('hud-timer-fill'),
        hudGold: $('hud-gold'),
        hudStreak: $('hud-streak'),

        btnMixer: $('btn-mixer'),
        btnCloseMixer: $('btn-close-mixer'),
        audioMixer: $('audio-mixer'),
        btnMute: $('btn-mute'),
        btnFullscreen: $('btn-fullscreen'),
        btnFullscreenStart: $('btn-fullscreen-start'),
        btnPause: $('btn-pause'),
        volBgm: $('vol-bgm'),
        volBgmVal: $('vol-bgm-val'),
        volSfx: $('vol-sfx'),
        volSfxVal: $('vol-sfx-val'),
        pauseVolBgm: $('pause-vol-bgm'),
        pauseVolBgmVal: $('pause-vol-bgm-val'),
        pauseVolSfx: $('pause-vol-sfx'),
        pauseVolSfxVal: $('pause-vol-sfx-val'),

        gateBgImg: $('gate-bg-img'),
        portcullis: $('portcullis'),
        visitorPortrait: $('visitor-portrait'),
        visualBadge: $('visual-badge'),
        visitorSpeaker: $('visitor-speaker'),
        dialogueText: $('dialogue-text'),
        dialoguePanel: document.querySelector('.dialogue-panel'),
        btnInterrogate: $('btn-interrogate'),

        passCard: $('pass-card'),
        passSerial: $('pass-serial'),
        passName: $('pass-name'),
        passOrigin: $('pass-origin'),
        passRole: $('pass-role'),
        passExpiry: $('pass-expiry'),
        passCargo: $('pass-cargo'),
        sealBox: $('seal-box'),
        sealEmblem: $('seal-emblem'),
        sealLabel: $('seal-label'),
        sealLoupeResult: $('seal-loupe-result'),
        btnInspectSeal: $('btn-inspect-seal'),
        inkStamp: $('ink-stamp'),
        verdictBanner: $('verdict-banner'),

        btnApprove: $('btn-approve'),
        btnDeny: $('btn-deny'),
        btnDungeon: $('btn-dungeon'),

        edictTitle: $('edict-title'),
        edictList: $('edict-list'),

        toast: $('achievement-toast'),
        achTitle: $('ach-title'),
        achDesc: $('ach-desc'),

        screenStart: $('screen-start'),
        screenControls: $('screen-controls'),
        screenPunishmentWarn: $('screen-punishment-warn'),
        screenPause: $('screen-pause'),
        screenDayend: $('screen-dayend'),
        screenGameover: $('screen-gameover'),
        screenVictory: $('screen-victory'),

        startHighscore: $('start-highscore'),
        startBestacc: $('start-bestacc'),
        startAudioState: $('start-audio-state'),

        btnPlay: $('btn-play'),
        btnDemoDungeonStart: $('btn-demo-dungeon-start'),
        btnDemoDungeonCodex: $('btn-demo-dungeon-codex'),
        btnConfirmPunishment: $('btn-confirm-punishment'),
        btnCancelPunishment: $('btn-cancel-punishment'),
        btnExploreCodex: $('btn-explore-codex'),
        btnControls: $('btn-controls'),
        btnCloseControls: $('btn-close-controls'),
        btnBackStart: $('btn-back-start'),
        btnResume: $('btn-resume'),
        btnRestartPause: $('btn-restart-pause'),
        btnMenuPause: $('btn-menu-pause'),

        dayendKicker: $('dayend-kicker'),
        dayendTitle: $('dayend-title'),
        dayendLordQuote: $('dayend-lord-quote'),
        dayendCorrect: $('dayend-correct'),
        dayendGold: $('dayend-gold'),
        dayendSec: $('dayend-sec'),
        dayendNextRule: $('dayend-next-rule'),
        btnNextDay: $('btn-next-day'),

        goDay: $('go-day'),
        goGold: $('go-gold'),
        goAcc: $('go-acc'),
        btnEnterDungeon: $('btn-enter-dungeon'),
        btnRetry: $('btn-retry'),
        btnMenuGo: $('btn-menu-go'),

        winHeadline: $('win-headline'),
        winLordQuote: $('win-lord-quote'),
        winRank: $('win-rank'),
        winAcc: $('win-acc'),
        winGold: $('win-gold'),
        winSpies: $('win-spies'),
        winBadges: $('win-badges'),
        wardenNameInput: $('warden-name-input'),
        btnDownloadCert: $('btn-download-cert'),
        btnPlayAgain: $('btn-play-again'),
        btnMenuWin: $('btn-menu-win'),

        btnExitDungeon: $('btn-exit-dungeon'),
        btnRetryDungeon: $('btn-retry-dungeon'),
        btnDungeonNewgame: $('btn-dungeon-newgame'),
        btnDungeonSecondchance: $('btn-dungeon-secondchance'),
        btnDungeonWinRestart: $('btn-dungeon-win-restart'),

        scrollCue: $('scroll-cue'),
        btnBackToGate: $('btn-back-to-gate')
      };
    }

    init() {
      this._loadRecords();
      this._initAudioControls();
      this._bindUI();
      this._bindKeyboard();
      this._initSmoothScrollAndGSAP();
      if (GK.Dossier) GK.Dossier.init();
    }

    // ==================== RECORDS & PERSISTENCE ====================
    _loadRecords() {
      try {
        const bestGold = Number(localStorage.getItem('gatekeeper_best_gold') || 0);
        const bestAcc = Number(localStorage.getItem('gatekeeper_best_acc') || 0);
        if (this.dom.startHighscore) this.dom.startHighscore.textContent = `${bestGold}g`;
        if (this.dom.startBestacc) this.dom.startBestacc.textContent = `${bestAcc}%`;
      } catch (_) {}
    }

    _saveRecords(gold, acc) {
      try {
        const prevGold = Number(localStorage.getItem('gatekeeper_best_gold') || 0);
        const prevAcc = Number(localStorage.getItem('gatekeeper_best_acc') || 0);
        const nextGold = Math.max(prevGold, gold);
        const nextAcc = Math.max(prevAcc, acc);
        localStorage.setItem('gatekeeper_best_gold', String(nextGold));
        localStorage.setItem('gatekeeper_best_acc', String(nextAcc));
        this._loadRecords();
      } catch (_) {}
    }

    // ==================== AUDIO MIXER SYNC ====================
    _initAudioControls() {
      const audio = GK.Audio;
      if (!audio) return;

      const syncSliders = () => {
        const bgmPct = Math.round(audio.bgmVolume * 100);
        const sfxPct = Math.round(audio.sfxVolume * 100);
        [this.dom.volBgm, this.dom.pauseVolBgm].forEach((el) => { if (el) el.value = String(bgmPct); });
        [this.dom.volBgmVal, this.dom.pauseVolBgmVal].forEach((el) => { if (el) el.textContent = `${bgmPct}%`; });
        [this.dom.volSfx, this.dom.pauseVolSfx].forEach((el) => { if (el) el.value = String(sfxPct); });
        [this.dom.volSfxVal, this.dom.pauseVolSfxVal].forEach((el) => { if (el) el.textContent = `${sfxPct}%`; });
      };

      syncSliders();

      const onBgmInput = (e) => {
        audio.init();
        audio.setBgmVolume(Number(e.target.value) / 100);
        syncSliders();
      };
      const onSfxInput = (e) => {
        audio.init();
        audio.setSfxVolume(Number(e.target.value) / 100);
        syncSliders();
      };

      [this.dom.volBgm, this.dom.pauseVolBgm].forEach((el) => el && el.addEventListener('input', onBgmInput));
      [this.dom.volSfx, this.dom.pauseVolSfx].forEach((el) => el && el.addEventListener('input', onSfxInput));
    }

    _updateMuteUI() {
      const muted = GK.Audio && GK.Audio.muted;
      if (this.dom.btnMute) this.dom.btnMute.textContent = muted ? '🔇' : '🔊';
      if (this.dom.startAudioState) this.dom.startAudioState.textContent = muted ? 'MUTED' : 'ON';
    }

    toggleMute() {
      if (!GK.Audio) return;
      GK.Audio.toggleMute();
      this._updateMuteUI();
    }

    toggleFullscreen() {
      const shell = this.dom.shell;
      if (!shell) return;
      if (!document.fullscreenElement) {
        const req = shell.requestFullscreen || shell.webkitRequestFullscreen;
        if (req) {
          const p = req.call(shell);
          if (p && p.catch) p.catch(() => {});
        }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) {
          const p = exit.call(document);
          if (p && p.catch) p.catch(() => {});
        }
      }
    }

    // ==================== GSAP + SCROLLTRIGGER + LENIS ====================
    _initSmoothScrollAndGSAP() {
      const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const hasGSAP = typeof window.gsap !== 'undefined';
      const hasST = typeof window.ScrollTrigger !== 'undefined';

      if (hasGSAP && hasST) {
        gsap.registerPlugin(ScrollTrigger);
      }

      if (!prefersReduced && typeof window.Lenis !== 'undefined') {
        this.lenis = new Lenis({
          duration: 1.05,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true
        });
        if (hasST) {
          this.lenis.on('scroll', ScrollTrigger.update);
        }
        if (hasGSAP) {
          gsap.ticker.add((time) => { this.lenis.raf(time * 1000); });
          gsap.ticker.lagSmoothing(0);
        } else {
          const raf = (t) => { this.lenis.raf(t); requestAnimationFrame(raf); };
          requestAnimationFrame(raf);
        }
      }

      if (!hasGSAP || prefersReduced) return;

      // Start menu staggered entrance
      gsap.from('#screen-start .gsap-hero-item', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      // Subtle bounce on scroll cue arrow
      gsap.to('.scroll-arrow', {
        y: 4,
        duration: 0.85,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      if (hasST) {
        gsap.utils.toArray('.gsap-reveal').forEach((el) => {
          gsap.from(el, {
            y: 28,
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true
            }
          });
        });

        gsap.from('.gsap-codex-card', {
          y: 26,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.codex-grid',
            start: 'top 86%',
            once: true
          }
        });
      }
    }

    _scrollTo(selector) {
      const target = document.querySelector(selector);
      if (!target) return;
      if (this.lenis) {
        this.lenis.scrollTo(target, { offset: 0, duration: 1.0 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }

    // ==================== EVENT BINDINGS ====================
    _bindUI() {
      const d = this.dom;

      d.btnPlay && d.btnPlay.addEventListener('click', () => this.startGame());
      d.btnExploreCodex && d.btnExploreCodex.addEventListener('click', () => this._scrollTo('#visitor-dossier'));
      d.scrollCue && d.scrollCue.addEventListener('click', (e) => { e.preventDefault(); this._scrollTo('#visitor-dossier'); });
      d.btnBackToGate && d.btnBackToGate.addEventListener('click', () => this._scrollTo('#gatehouse-stage'));

      d.btnControls && d.btnControls.addEventListener('click', () => {
        d.screenStart.classList.add('hidden');
        d.screenControls.classList.remove('hidden');
      });
      const closeControls = () => {
        d.screenControls.classList.add('hidden');
        d.screenStart.classList.remove('hidden');
      };
      d.btnCloseControls && d.btnCloseControls.addEventListener('click', closeControls);
      d.btnBackStart && d.btnBackStart.addEventListener('click', closeControls);

      d.btnMixer && d.btnMixer.addEventListener('click', () => d.audioMixer.classList.toggle('hidden'));
      d.btnCloseMixer && d.btnCloseMixer.addEventListener('click', () => d.audioMixer.classList.add('hidden'));
      d.btnMute && d.btnMute.addEventListener('click', () => this.toggleMute());
      d.btnFullscreen && d.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
      d.btnFullscreenStart && d.btnFullscreenStart.addEventListener('click', () => this.toggleFullscreen());

      d.btnPause && d.btnPause.addEventListener('click', () => this.togglePause());
      d.btnResume && d.btnResume.addEventListener('click', () => this.resumeGame());
      d.btnRestartPause && d.btnRestartPause.addEventListener('click', () => this.startGame());
      d.btnMenuPause && d.btnMenuPause.addEventListener('click', () => this.returnToMenu());

      d.btnInspectSeal && d.btnInspectSeal.addEventListener('click', () => this.inspectSeal());
      d.sealBox && d.sealBox.addEventListener('click', () => this.inspectSeal());
      d.btnInterrogate && d.btnInterrogate.addEventListener('click', () => this.interrogate());

      d.btnApprove && d.btnApprove.addEventListener('click', () => this.decide('approve'));
      d.btnDeny && d.btnDeny.addEventListener('click', () => this.decide('deny'));
      d.btnDungeon && d.btnDungeon.addEventListener('click', () => this.decide('dungeon'));

      d.btnNextDay && d.btnNextDay.addEventListener('click', () => this.loadDay(this.dayIndex + 1));
      d.btnEnterDungeon && d.btnEnterDungeon.addEventListener('click', () => this.enterHorrorDungeon(true));
      d.btnDemoDungeonStart && d.btnDemoDungeonStart.addEventListener('click', () => this.openPunishmentWarning());
      d.btnDemoDungeonCodex && d.btnDemoDungeonCodex.addEventListener('click', () => {
        this._scrollTo('#gatehouse-stage');
        this.openPunishmentWarning();
      });
      d.btnConfirmPunishment && d.btnConfirmPunishment.addEventListener('click', () => this.enterHorrorDungeon(false));
      d.btnCancelPunishment && d.btnCancelPunishment.addEventListener('click', () => {
        if (d.screenPunishmentWarn) d.screenPunishmentWarn.classList.add('hidden');
        if (this.state === 'menu' && d.screenStart) d.screenStart.classList.remove('hidden');
      });
      d.btnRetry && d.btnRetry.addEventListener('click', () => this.startGame());
      d.btnMenuGo && d.btnMenuGo.addEventListener('click', () => this.returnToMenu());
      d.btnPlayAgain && d.btnPlayAgain.addEventListener('click', () => this.startGame());
      d.btnMenuWin && d.btnMenuWin.addEventListener('click', () => this.returnToMenu());
      d.btnDownloadCert && d.btnDownloadCert.addEventListener('click', () => this.downloadCertificatePNG());

      d.btnExitDungeon && d.btnExitDungeon.addEventListener('click', () => this.returnToMenu());
      d.btnRetryDungeon && d.btnRetryDungeon.addEventListener('click', () => {
        if (GK.Dungeon3D) GK.Dungeon3D.start();
      });
      d.btnDungeonNewgame && d.btnDungeonNewgame.addEventListener('click', () => this.startGame());
      d.btnDungeonWinRestart && d.btnDungeonWinRestart.addEventListener('click', () => this.startGame());
      d.btnDungeonSecondchance && d.btnDungeonSecondchance.addEventListener('click', () => this.returnFromDungeonEscape());
    }

    _bindKeyboard() {
      window.addEventListener('keydown', (e) => {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;

        const code = e.code;
        if (code === 'KeyM') { this.toggleMute(); return; }
        if (code === 'KeyF') { this.toggleFullscreen(); return; }

        if (code === 'Escape' || code === 'KeyP') {
          if (this.dom.screenPunishmentWarn && !this.dom.screenPunishmentWarn.classList.contains('hidden')) {
            this.dom.screenPunishmentWarn.classList.add('hidden');
            if (this.state === 'menu') this.dom.screenStart.classList.remove('hidden');
            return;
          }
          if (!this.dom.screenControls.classList.contains('hidden')) {
            this.dom.screenControls.classList.add('hidden');
            this.dom.screenStart.classList.remove('hidden');
            return;
          }
          if (this.state === 'playing' || this.state === 'paused') {
            this.togglePause();
          }
          return;
        }

        if (this.state !== 'playing') return;

        if (code === 'KeyA') this.decide('approve');
        else if (code === 'KeyD') this.decide('deny');
        else if (code === 'KeyS') this.decide('dungeon');
        else if (code === 'KeyL') this.inspectSeal();
        else if (code === 'KeyI') this.interrogate();
      });
    }

    // ==================== CORE GAMEPLAY LIFECYCLE ====================
    _clearTimers() {
      if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
      if (this.verdictTimeout) { clearTimeout(this.verdictTimeout); this.verdictTimeout = null; }
    }

    _hideAllOverlays() {
      [
        this.dom.screenStart,
        this.dom.screenControls,
        this.dom.screenPunishmentWarn,
        this.dom.screenPause,
        this.dom.screenDayend,
        this.dom.screenGameover,
        this.dom.screenVictory
      ].forEach((el) => el && el.classList.add('hidden'));
    }

    openPunishmentWarning() {
      if (this.dom.screenStart) this.dom.screenStart.classList.add('hidden');
      if (this.dom.screenControls) this.dom.screenControls.classList.add('hidden');
      if (this.dom.screenPunishmentWarn) this.dom.screenPunishmentWarn.classList.remove('hidden');
    }

    clearToasts() {
      if (this.toastTimer) { clearTimeout(this.toastTimer); this.toastTimer = null; }
      this.toastQueue = [];
      this.toastActive = false;
      if (typeof window.gsap !== 'undefined' && this.dom.toast) {
        gsap.killTweensOf(this.dom.toast);
      }
      if (this.dom.toast) {
        this.dom.toast.classList.add('hidden');
        this.dom.toast.style.opacity = '';
        this.dom.toast.style.transform = '';
      }
    }

    _buildShuffledDays() {
      const source = GK.DAYS || [];
      return source.map((dayObj, dIdx) => {
        const visitors = shuffleArray(dayObj.visitors);
        if (dIdx === 0 && visitors.length > 1 && visitors[0].id === this.lastDay1FirstId) {
          const first = visitors.shift();
          visitors.push(first);
        }
        if (dIdx === 0 && visitors.length > 0) {
          this.lastDay1FirstId = visitors[0].id;
        }
        return Object.assign({}, dayObj, { visitors });
      });
    }

    enterHorrorDungeon(fromGameOver) {
      this._clearTimers();
      this.clearToasts();
      this.dom.audioMixer.classList.add('hidden');
      this._hideAllOverlays();
      this.dom.hud.classList.add('hidden');
      this.dom.workspace.classList.add('hidden');
      this.dungeonFromGameOver = Boolean(fromGameOver);
      this.state = 'dungeon3d';
      if (GK.Audio) GK.Audio.stopBGM();
      if (GK.Dungeon3D) GK.Dungeon3D.start();
    }

    returnFromDungeonEscape() {
      if (GK.Dungeon3D) GK.Dungeon3D.stop();
      this.unlockAchievement('dungeon_escapee');
      if (this.dungeonFromGameOver && this.activeDays.length > 0) {
        this.security = 50;
        this.dungeonFromGameOver = false;
        this._hideAllOverlays();
        this.dom.hud.classList.remove('hidden');
        this.dom.workspace.classList.remove('hidden');
        if (GK.Audio) GK.Audio.startBGM();
        const dayData = this.activeDays[this.dayIndex];
        const nextIdx = (this.visitorIndex + 1 < dayData.visitors.length) ? this.visitorIndex + 1 : 0;
        this.loadDay(this.dayIndex);
        if (nextIdx > 0) this.loadVisitor(nextIdx);
      } else {
        this.startGame();
      }
    }

    startGame() {
      this._clearTimers();
      this.clearToasts();
      if (GK.Dungeon3D) GK.Dungeon3D.stop();
      this.dom.audioMixer.classList.add('hidden');
      this._hideAllOverlays();

      this.activeDays = this._buildShuffledDays();
      this.dungeonFromGameOver = false;
      this.dayIndex = 0;
      this.visitorIndex = 0;
      this.gold = 100;
      this.dayGoldEarned = 0;
      this.security = 100;
      this.streak = 0;
      this.maxStreak = 0;
      this.dayCorrect = 0;
      this.totalCorrect = 0;
      this.totalProcessed = 0;
      this.spiesCaught = 0;
      this.interrogateCount = 0;
      this.unlockedAchievements.clear();

      this.dayGoldHistory = [100, 100, 100];
      this.daySecurityHistory = [100, 100, 100];
      this.decisionCounts = { approved: 0, denied: 0, dungeon: 0, mistakes: 0 };

      this.dom.hud.classList.remove('hidden');
      this.dom.workspace.classList.remove('hidden');

      if (GK.Audio) {
        GK.Audio.init();
        GK.Audio.startBGM();
      }
      if (GK.Dossier) GK.Dossier.resetRun();
      this.loadDay(0);
    }

    returnToMenu() {
      this._clearTimers();
      this.clearToasts();
      if (GK.Dungeon3D) GK.Dungeon3D.stop();
      this.dom.audioMixer.classList.add('hidden');
      this._hideAllOverlays();
      this.dom.hud.classList.add('hidden');
      this.dom.workspace.classList.add('hidden');
      this.dom.screenStart.classList.remove('hidden');
      this.state = 'menu';
      if (GK.Audio) {
        GK.Audio.stopBGM();
        GK.Audio.stopHorrorDrone();
      }
      this._loadRecords();
    }

    togglePause() {
      if (this.state === 'playing') {
        this.state = 'paused';
        this.dom.audioMixer.classList.add('hidden');
        this.dom.screenPause.classList.remove('hidden');
      } else if (this.state === 'paused') {
        this.resumeGame();
      }
    }

    resumeGame() {
      if (this.state !== 'paused') return;
      this.dom.screenPause.classList.add('hidden');
      this.state = 'playing';
    }

    loadDay(index) {
      const days = this.activeDays.length ? this.activeDays : (GK.DAYS || []);
      if (index < 0 || index >= days.length) return;
      this._clearTimers();
      this._hideAllOverlays();

      this.dayIndex = index;
      this.visitorIndex = 0;
      this.dayCorrect = 0;
      this.dayGoldEarned = 0;

      const dayData = days[this.dayIndex];
      this.timerTotal = dayData.shiftSeconds || 65;
      this.timerRemaining = this.timerTotal;

      // Render Daily Rules Board
      this.dom.edictTitle.textContent = dayData.title;
      this.dom.edictList.innerHTML = dayData.rules
        .map((r) => `<li class="${r.isNew ? 'new-rule' : ''}">${r.text}</li>`)
        .join('');

      if (dayData.bgImage && this.dom.gateBgImg) {
        this.dom.gateBgImg.src = dayData.bgImage;
      }

      // Start shift timer
      this.timerInterval = setInterval(() => {
        if (this.state !== 'playing') return;
        this.timerRemaining = Math.max(0, this.timerRemaining - 0.1);
        this._updateTimerHUD();
        if (this.timerRemaining <= 0) {
          this._handleShiftTimeout();
        }
      }, 100);

      this.loadVisitor(0);
    }

    _currentVisitor() {
      const days = this.activeDays.length ? this.activeDays : (GK.DAYS || []);
      const dayData = days[this.dayIndex];
      return dayData && dayData.visitors[this.visitorIndex];
    }

    loadVisitor(idx) {
      const days = this.activeDays.length ? this.activeDays : (GK.DAYS || []);
      const dayData = days[this.dayIndex];
      const v = dayData && dayData.visitors[idx];
      if (!v) return;

      this.visitorIndex = idx;
      this.state = 'playing';
      this.sealInspected = false;
      this.interrogatedVisitor = false;

      // Render Portrait
      this.dom.visitorPortrait.innerHTML = GK.renderPortrait(v.portrait);
      this.dom.visualBadge.textContent = v.visualTag;
      this.dom.visitorSpeaker.textContent = v.name.toUpperCase();
      this.dom.dialogueText.textContent = v.greeting;

      // Fill Entry Pass
      const serialNum = 1347 + this.dayIndex * 100 + (idx + 1);
      this.dom.passSerial.textContent = `#IK-${serialNum}`;
      this.dom.passName.textContent = v.name;
      this.dom.passOrigin.textContent = v.origin;
      this.dom.passRole.textContent = v.role;
      this.dom.passExpiry.textContent = v.expiry;
      this.dom.passCargo.textContent = v.cargo;

      // Wax Seal setup
      const sealIconMap = { gold: '👑', crimson: '🦁', merchant: '⚖' };
      this.dom.sealEmblem.className = `seal-emblem ${v.sealType || 'gold'}`;
      this.dom.sealEmblem.textContent = sealIconMap[v.sealType] || '👑';
      this.dom.sealLabel.textContent = v.sealLabel;
      this.dom.sealLoupeResult.className = 'loupe-hint';
      this.dom.sealLoupeResult.textContent = 'Click [L] to check seal';

      // Reset Stamp & Verdict UI
      this.dom.inkStamp.className = 'ink-stamp hidden';
      this.dom.verdictBanner.className = 'verdict-banner hidden';
      this.dom.verdictBanner.textContent = '';
      this._setActionButtonsDisabled(false);

      this._updateHUD();
      this._updateTimerHUD();

      if (GK.Audio) {
        GK.Audio.playHorn();
        GK.Audio.playParchment();
      }

      // GSAP Visitor & Parchment Entrance Choreography
      if (typeof window.gsap !== 'undefined') {
        gsap.killTweensOf([this.dom.portcullis, this.dom.visitorPortrait, this.dom.passCard]);
        gsap.to(this.dom.portcullis, { y: '-92%', duration: 0.28, ease: 'power2.out' });
        gsap.fromTo(
          this.dom.visitorPortrait,
          { x: -65, opacity: 0, scale: 0.94 },
          { x: 0, opacity: 1, scale: 1, duration: 0.36, ease: 'power2.out' }
        );
        gsap.fromTo(
          this.dom.passCard,
          { y: 26, opacity: 0, rotation: -1.8 },
          { y: 0, opacity: 1, rotation: 0, duration: 0.34, ease: 'power2.out' }
        );
      } else {
        this.dom.portcullis.style.transform = 'translateY(-92%)';
      }
    }

    _setActionButtonsDisabled(disabled) {
      [
        this.dom.btnApprove,
        this.dom.btnDeny,
        this.dom.btnDungeon,
        this.dom.btnInspectSeal,
        this.dom.btnInterrogate
      ].forEach((b) => { if (b) b.disabled = disabled; });
    }

    // ==================== INSPECTION TOOLS ====================
    inspectSeal() {
      if (this.state !== 'playing') return;
      const v = this._currentVisitor();
      if (!v) return;

      this.sealInspected = true;
      if (GK.Audio) GK.Audio.playLoupeScan(v.sealForged);

      if (v.sealForged) {
        this.dom.sealLoupeResult.className = 'loupe-hint forged';
        this.dom.sealLoupeResult.textContent = '⚠ FAKE SEAL — CRACKS FOUND!';
      } else {
        this.dom.sealLoupeResult.className = 'loupe-hint valid';
        this.dom.sealLoupeResult.textContent = '✓ REAL SEAL — LOOKS GOOD';
      }

      if (typeof window.gsap !== 'undefined') {
        gsap.fromTo(this.dom.sealBox, { scale: 1.04 }, { scale: 1, duration: 0.25, ease: 'back.out(2)' });
      }
    }

    interrogate() {
      if (this.state !== 'playing') return;
      const v = this._currentVisitor();
      if (!v) return;

      this.dom.dialogueText.textContent = v.interrogate;
      if (GK.Audio) GK.Audio.playTalk();

      if (!this.interrogatedVisitor) {
        this.interrogatedVisitor = true;
        this.interrogateCount += 1;
        if (this.interrogateCount >= 5) {
          this.unlockAchievement('interrogator');
        }
      }

      if (typeof window.gsap !== 'undefined' && this.dom.dialoguePanel) {
        gsap.fromTo(this.dom.dialoguePanel, { y: -3 }, { y: 0, duration: 0.2, ease: 'power2.out' });
      }
    }

    // ==================== VERDICT & SCORING ====================
    decide(choice) {
      if (this.state !== 'playing') return;
      const v = this._currentVisitor();
      if (!v) return;

      this.state = 'verdict';
      this._setActionButtonsDisabled(true);

      if (GK.Audio) GK.Audio.playStamp(choice);

      // Show slammed ink stamp
      const labels = { approve: 'APPROVED', deny: 'DENIED', dungeon: 'DUNGEON' };
      this.dom.inkStamp.textContent = labels[choice] || 'STAMPED';
      this.dom.inkStamp.className = `ink-stamp ${choice}`;

      if (typeof window.gsap !== 'undefined') {
        gsap.fromTo(
          this.dom.inkStamp,
          { scale: 2.35, opacity: 0, rotation: -22 },
          { scale: 1, opacity: 1, rotation: -12, duration: 0.24, ease: 'back.out(1.9)' }
        );
        gsap.fromTo(this.dom.passCard, { y: 4 }, { y: 0, duration: 0.16, ease: 'power2.out' });

        if (choice === 'dungeon') {
          gsap.to(this.dom.portcullis, { y: '0%', duration: 0.24, ease: 'power3.in' });
        } else if (choice === 'approve') {
          gsap.to(this.dom.visitorPortrait, { x: 80, opacity: 0, duration: 0.45, delay: 0.25, ease: 'power2.in' });
        } else {
          gsap.to(this.dom.visitorPortrait, { x: -80, opacity: 0, duration: 0.45, delay: 0.25, ease: 'power2.in' });
        }
      }

      // Evaluate Verdict
      const isCorrect = choice === v.expected;
      this.totalProcessed += 1;

      if (isCorrect) {
        this.dayCorrect += 1;
        this.totalCorrect += 1;
        this.streak += 1;
        if (this.streak > this.maxStreak) this.maxStreak = this.streak;

        const baseReward = choice === 'dungeon' ? 35 : 20;
        const streakBonus = this.streak >= 3 ? 5 : 0;
        const reward = baseReward + streakBonus;
        this.gold += reward;
        this.dayGoldEarned += reward;

        if (choice === 'approve') this.decisionCounts.approved += 1;
        else if (choice === 'deny') this.decisionCounts.denied += 1;
        else if (choice === 'dungeon') {
          this.decisionCounts.dungeon += 1;
          this.spiesCaught += 1;
          if (this.spiesCaught >= 3) this.unlockAchievement('dungeon_master');
        }

        if (v.sealForged && this.sealInspected) {
          this.unlockAchievement('eagle_eye');
        }

        const bonusTxt = streakBonus > 0 ? ' (Streak +5g!)' : '';
        this._showVerdictBanner(true, `✓ CORRECT (+${reward}g${bonusTxt}) — ${v.reason}`);
      } else {
        this.streak = 0;
        this.decisionCounts.mistakes += 1;
        const penalty = (v.expected === 'dungeon' && choice === 'approve') ? 35 : 25;
        this.security = Math.max(0, this.security - penalty);
        this._showVerdictBanner(false, `✕ WRONG (-${penalty}% Safety) — ${v.reason}`);
      }

      if (GK.Audio) GK.Audio.playVerdict(isCorrect);

      this._recordDaySnapshot();
      this._updateHUD();
      if (GK.Dossier) GK.Dossier.recordVerdict(v.id, choice, isCorrect);

      this.verdictTimeout = setTimeout(() => {
        if (this.security <= 0) {
          this._triggerGameOver();
          return;
        }
        const days = this.activeDays.length ? this.activeDays : (GK.DAYS || []);
        const dayData = days[this.dayIndex];
        if (this.visitorIndex + 1 < dayData.visitors.length) {
          this.loadVisitor(this.visitorIndex + 1);
        } else {
          this._finishDay();
        }
      }, 1400);
    }

    _handleShiftTimeout() {
      if (this.state !== 'playing') return;
      this.state = 'verdict';
      this._setActionButtonsDisabled(true);

      this.streak = 0;
      this.totalProcessed += 1;
      this.decisionCounts.mistakes += 1;
      this.security = Math.max(0, this.security - 15);
      if (GK.Audio) GK.Audio.playVerdict(false);
      this._showVerdictBanner(false, '⏰ TIME UP! You waited too long (-15% Safety).');

      this._recordDaySnapshot();
      this._updateHUD();

      this.verdictTimeout = setTimeout(() => {
        if (this.security <= 0) {
          this._triggerGameOver();
        } else {
          this._finishDay();
        }
      }, 1450);
    }

    _showVerdictBanner(good, text) {
      this.dom.verdictBanner.className = `verdict-banner ${good ? 'good' : 'bad'}`;
      this.dom.verdictBanner.textContent = text;
      if (typeof window.gsap !== 'undefined') {
        gsap.fromTo(this.dom.verdictBanner, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.24, ease: 'power2.out' });
      }
    }

    _recordDaySnapshot() {
      for (let i = this.dayIndex; i < 3; i++) {
        this.dayGoldHistory[i] = this.gold;
        this.daySecurityHistory[i] = this.security;
      }
    }

    _finishDay() {
      this._clearTimers();
      const days = this.activeDays.length ? this.activeDays : (GK.DAYS || []);
      const dayData = days[this.dayIndex];
      const totalInDay = dayData.visitors.length;

      if (this.dayCorrect === totalInDay) {
        this.unlockAchievement('perfect_day');
      }

      // Final day complete -> Victory!
      if (this.dayIndex >= days.length - 1) {
        this._triggerVictory();
        return;
      }

      this.state = 'dayend';
      this.dom.dayendKicker.textContent = `DAY ${dayData.day} FINISHED • THRONE HALL REPORT`;
      this.dom.dayendTitle.textContent = `DAY ${dayData.day} COMPLETE!`;
      if (this.dom.dayendLordQuote && GK.LORD_QUOTES) {
        if (this.dayCorrect === totalInDay) this.dom.dayendLordQuote.textContent = GK.LORD_QUOTES.dayPerfect;
        else if (this.security >= 50) this.dom.dayendLordQuote.textContent = GK.LORD_QUOTES.dayGood;
        else this.dom.dayendLordQuote.textContent = GK.LORD_QUOTES.dayClose;
      }
      this.dom.dayendCorrect.textContent = `${this.dayCorrect} / ${totalInDay}`;
      this.dom.dayendGold.textContent = `+${this.dayGoldEarned}g`;
      this.dom.dayendSec.textContent = `${this.security}%`;
      this.dom.dayendNextRule.innerHTML = dayData.nextDayTeaser || '';
      this.dom.btnNextDay.textContent = `▶ START DAY ${dayData.day + 1}`;
      this.dom.screenDayend.classList.remove('hidden');

      if (GK.Audio) GK.Audio.playVictory();
    }

    _triggerGameOver() {
      this._clearTimers();
      this.state = 'gameover';
      const acc = this.totalProcessed > 0 ? Math.round((this.totalCorrect / this.totalProcessed) * 100) : 0;
      this.dom.goDay.textContent = `DAY ${this.dayIndex + 1}`;
      this.dom.goGold.textContent = `${this.gold}g`;
      this.dom.goAcc.textContent = `${acc}%`;
      this.dom.screenGameover.classList.remove('hidden');
      if (GK.Audio) {
        GK.Audio.stopBGM();
        GK.Audio.playGameOver();
      }
    }

    _triggerVictory() {
      this._clearTimers();
      this.state = 'victory';
      const acc = this.totalProcessed > 0 ? Math.round((this.totalCorrect / this.totalProcessed) * 100) : 0;

      if (acc >= 85) {
        this.unlockAchievement('grand_warden');
      }

      let rank = 'CASTLE GUARD';
      let headline = 'YOU FINISHED ALL 3 DAYS!';
      if (acc >= 93) {
        rank = 'MASTER GUARD';
        headline = 'IRONKEEP IS 100% SAFE!';
      } else if (acc >= 75) {
        rank = 'GATE CAPTAIN';
        headline = 'IRONKEEP IS SAFE!';
      }

      this.dom.winHeadline.textContent = headline;
      if (this.dom.winLordQuote && GK.LORD_QUOTES) {
        this.dom.winLordQuote.textContent = acc >= 93 ? GK.LORD_QUOTES.victoryMaster : GK.LORD_QUOTES.victoryGood;
      }
      this.dom.winRank.textContent = rank;
      this.dom.winAcc.textContent = `${acc}%`;
      this.dom.winGold.textContent = `${this.gold}g`;
      this.dom.winSpies.textContent = String(this.spiesCaught);

      const badges = Array.from(this.unlockedAchievements).map((id) => ACHIEVEMENTS[id]?.title).filter(Boolean);
      this.dom.winBadges.innerHTML = badges.length > 0
        ? badges.map((title) => `<span class="win-badge-chip">★ ${title}</span>`).join('')
        : '<span class="win-badge-chip">IRONKEEP GUARD</span>';

      this._saveRecords(this.gold, acc);
      this.dom.screenVictory.classList.remove('hidden');

      if (GK.Dossier) GK.Dossier.renderVictory(this.decisionCounts);

      if (GK.Audio) {
        GK.Audio.stopBGM();
        GK.Audio.playVictory();
      }
    }

    // ==================== HUD UPDATES ====================
    _updateHUD() {
      const days = this.activeDays.length ? this.activeDays : (GK.DAYS || []);
      const dayData = days[this.dayIndex];
      const totalV = dayData ? dayData.visitors.length : 5;
      this.dom.hudDay.textContent = `DAY ${this.dayIndex + 1} / ${days.length}`;
      this.dom.hudQueue.textContent = `${Math.min(this.visitorIndex + 1, totalV)} / ${totalV}`;
      this.dom.hudSecText.textContent = `${this.security}%`;
      this.dom.hudSecFill.style.width = `${this.security}%`;
      this.dom.hudGold.textContent = `${this.gold}g`;
      this.dom.hudStreak.textContent = `x${this.streak}`;
    }

    _updateTimerHUD() {
      const sec = Math.ceil(this.timerRemaining);
      const pct = Math.max(0, Math.min(100, (this.timerRemaining / Math.max(1, this.timerTotal)) * 100));
      this.dom.hudTimerText.textContent = `${sec}s`;
      this.dom.hudTimerFill.style.width = `${pct}%`;
    }

    // ==================== ACHIEVEMENT TOAST SYSTEM ====================
    unlockAchievement(id) {
      if (this.unlockedAchievements.has(id) || !ACHIEVEMENTS[id]) return;
      this.unlockedAchievements.add(id);
      this.toastQueue.push(ACHIEVEMENTS[id]);
      if (!this.toastActive) this._pumpToastQueue();
    }

    _pumpToastQueue() {
      if (this.toastQueue.length === 0) {
        this.toastActive = false;
        return;
      }
      this.toastActive = true;
      const item = this.toastQueue.shift();
      this.dom.achTitle.textContent = item.title;
      this.dom.achDesc.textContent = item.desc;
      this.dom.toast.classList.remove('hidden');

      if (GK.Audio) GK.Audio.playAchievement();

      if (typeof window.gsap !== 'undefined') {
        gsap.killTweensOf(this.dom.toast);
        gsap.fromTo(
          this.dom.toast,
          { x: 40, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }
        );
      }

      this.toastTimer = setTimeout(() => {
        if (typeof window.gsap !== 'undefined') {
          gsap.to(this.dom.toast, {
            x: 30,
            opacity: 0,
            duration: 0.25,
            onComplete: () => {
              this.dom.toast.classList.add('hidden');
              this._pumpToastQueue();
            }
          });
        } else {
          this.dom.toast.classList.add('hidden');
          this._pumpToastQueue();
        }
      }, 2600);
    }

    // ==================== DOWNLOADABLE ROYAL DECREE PNG ====================
    // Pure Canvas 2D geometry & text (zero external <img> calls -> zero CORS taint on file://)
    downloadCertificatePNG() {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rawName = (this.dom.wardenNameInput && this.dom.wardenNameInput.value || '').trim();
      const wardenName = (rawName || 'IRONKEEP GUARD').toUpperCase().slice(0, 24);
      const rank = (this.dom.winRank && this.dom.winRank.textContent) || 'MASTER GUARD';
      const acc = (this.dom.winAcc && this.dom.winAcc.textContent) || '100%';
      const gold = `${this.gold}g`;
      const spies = String(this.spiesCaught);
      const badges = Array.from(this.unlockedAchievements)
        .map((id) => ACHIEVEMENTS[id]?.title)
        .filter(Boolean);
      if (badges.length === 0) badges.push('IRONKEEP GUARD');

      // Deep Obsidian & Parchment Decree Background
      ctx.fillStyle = '#140d1d';
      ctx.fillRect(0, 0, 1200, 720);

      // Warm Parchment Sheet
      const grad = ctx.createLinearGradient(0, 40, 0, 680);
      grad.addColorStop(0, '#f8edd2');
      grad.addColorStop(1, '#e4ca92');
      ctx.fillStyle = grad;
      ctx.fillRect(42, 42, 1116, 636);

      // Ornate Royal Borders
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 10;
      ctx.strokeRect(52, 52, 1096, 616);

      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.strokeRect(70, 70, 1060, 580);

      // Decorative Gold Corner Medallions
      [[70, 70], [1130, 70], [70, 650], [1130, 650]].forEach(([cx, cy]) => {
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f5b82e';
        ctx.lineWidth = 4;
        ctx.stroke();
      });

      // Header Banner
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(320, 92, 560, 42);
      ctx.strokeStyle = '#f5b82e';
      ctx.lineWidth = 3;
      ctx.strokeRect(320, 92, 560, 42);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 20px "Courier New", monospace';
      ctx.fillText('IRONKEEP CASTLE // YEAR 1347', 600, 119);

      // Title
      ctx.fillStyle = '#2b1a0f';
      ctx.font = 'bold 46px Georgia, serif';
      ctx.fillText('OFFICIAL GATE GUARD CERTIFICATE', 600, 192);

      ctx.fillStyle = '#78350f';
      ctx.font = 'bold 18px "Segoe UI", sans-serif';
      ctx.fillText('THIS CERTIFICATE IS AWARDED TO', 600, 232);

      // Guard Name
      ctx.fillStyle = '#7f1d1d';
      ctx.font = 'bold 48px "Courier New", monospace';
      ctx.fillText(wardenName, 600, 292);

      // Divider
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(220, 314);
      ctx.lineTo(980, 314);
      ctx.stroke();

      ctx.fillStyle = '#3b2416';
      ctx.font = '19px Georgia, serif';
      ctx.fillText('Successfully protected Ironkeep Castle across all 3 days at the gate.', 600, 348);

      // 4 Stat Boxes
      const statCards = [
        { label: 'FINAL RANK', val: rank },
        { label: 'ACCURACY', val: acc },
        { label: 'GOLD', val: gold },
        { label: 'SPIES CAUGHT', val: spies }
      ];
      statCards.forEach((s, i) => {
        const bx = 128 + i * 244;
        ctx.fillStyle = '#241634';
        ctx.fillRect(bx, 376, 212, 84);
        ctx.strokeStyle = '#f5b82e';
        ctx.lineWidth = 3;
        ctx.strokeRect(bx, 376, 212, 84);

        ctx.fillStyle = '#b8a8ca';
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.fillText(s.label, bx + 106, 404);

        ctx.fillStyle = '#f5b82e';
        ctx.font = 'bold 24px "Segoe UI", sans-serif';
        ctx.fillText(s.val, bx + 106, 440);
      });

      // Earned Badges (Auto-wrap into 1 or 2 clean rows so >3 badges never overflow)
      ctx.fillStyle = '#5c3a1e';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText('EARNED BADGES', 600, 496);

      const rows = [];
      for (let i = 0; i < badges.length; i += 3) {
        rows.push(badges.slice(i, i + 3));
      }

      rows.forEach((rowItems, rIdx) => {
        const chipW = 226;
        const gap = 14;
        const totalW = rowItems.length * chipW + (rowItems.length - 1) * gap;
        const startX = (1200 - totalW) / 2;
        const y = 510 + rIdx * 40;

        rowItems.forEach((title, cIdx) => {
          const cx = startX + cIdx * (chipW + gap);
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(cx, y, chipW, 30);
          ctx.strokeStyle = '#f5b82e';
          ctx.lineWidth = 2;
          ctx.strokeRect(cx, y, chipW, 30);
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 13px "Courier New", monospace';
          ctx.fillText(`★ ${title}`, cx + chipW / 2, y + 20);
        });
      });

      // Crimson Wax Seal Emblem (Bottom Right)
      const sx = 1042;
      const sy = 576;
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(sx, sy, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5b82e';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, 35, 0, Math.PI * 2);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText('ROYAL', sx, sy - 4);
      ctx.fillText('SEAL', sx, sy + 14);

      // Footer Signature Line
      ctx.textAlign = 'left';
      ctx.fillStyle = '#5c3a1e';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('Checked by: Muhammet Emre Özkan — Ironkeep Castle', 105, 624);

      try {
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = 'ironkeep-guard-certificate.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch (_) {}
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    GK.Game = new GatekeeperGame();
    GK.Game.init();
  });
})(window.Gatekeeper);
