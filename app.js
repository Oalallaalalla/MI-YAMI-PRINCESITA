// Cupid's Catch - Romantic Game Code

// Sweet Lofi Synthesizer
class LoveMusicSynth {
    constructor() {
        this.ctx = null;
        this.lofiInterval = null;
        this.isMuted = false;
        this.notesLoop = [
            // Chord progression: Cmaj7 - Am7 - Fmaj7 - G7
            [261.63, 329.63, 392.00, 493.88], // C E G B (Cmaj7)
            [220.00, 261.63, 329.63, 392.00], // A C E G (Am7)
            [174.61, 218.27, 261.63, 349.23], // F A C F (Fmaj7)
            [196.00, 246.94, 293.66, 392.00]  // G B D G (G7)
        ];
        this.chordStep = 0;
    }

    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }

    startMusic() {
        this.init();
        if (this.lofiInterval) return;

        let noteIndex = 0;
        
        // Loop a soft music-box arpeggio
        this.lofiInterval = setInterval(() => {
            if (this.isMuted) return;
            try {
                const chord = this.notesLoop[this.chordStep % this.notesLoop.length];
                const noteFreq = chord[noteIndex % chord.length];
                
                // Play soft chime note
                this.playChime(noteFreq, 0.8, 0.05);

                noteIndex++;
                if (noteIndex % 4 === 0) {
                    this.chordStep++; // Move to next chord
                }
            } catch (e) {
                console.error("Audio error", e);
            }
        }, 450); // Relaxed lofi tempo
    }

    stopMusic() {
        if (this.lofiInterval) {
            clearInterval(this.lofiInterval);
            this.lofiInterval = null;
        }
    }

    playChime(freq, duration, volume = 0.08) {
        if (this.isMuted || !this.ctx) return;
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine'; // Pure sweet bell sound
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playCatchSound(isGold = false) {
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(isGold ? 880 : 523.25, now);
        osc.frequency.exponentialRampToValueAtTime(isGold ? 1320 : 783.99, now + 0.15);
        
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(now + 0.15);
    }

    playCloudPenalty() {
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.2);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(now + 0.2);
    }

    playVictorySound() {
        if (this.isMuted || !this.ctx) return;
        // Sweets chords scale upwards
        const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // C5 to C6 arpeggio
        scale.forEach((freq, index) => {
            setTimeout(() => {
                this.playChime(freq, 0.6, 0.1);
            }, index * 120);
        });
    }
}

const synth = new LoveMusicSynth();

// Game Configuration and State
const config = {
    noviaName: 'Mi Amor',
    message: 'Eres lo mejor que me ha pasado en la vida. Gracias por llenar mis días de alegría y amor. ¡Te amo con todo mi corazón!',
    musicEnabled: true,
    targetScore: 300
};

const gameState = {
    score: 0,
    active: false,
    catcher: { x: 250, y: 0, width: 85, height: 40, targetX: 250 },
    entities: [],
    floaterTexts: [],
    tickerTexts: [
        "¡Cada corazón cuenta! ♥",
        "Atrapa las flores y corazones dorados ✨",
        "Esquiva las nubes grises de lluvia ☁",
        "Cupido tiene un regalo preparado al final..."
    ],
    milestones: [
        { score: 50, text: "¡Eres maravillosa! ♥" },
        { score: 100, text: "¡Tu sonrisa es mi favorita! ✨" },
        { score: 150, text: "¡Me haces inmensamente feliz! ✿" },
        { score: 200, text: "¡Gracias por existir! ☺" },
        { score: 250, text: "¡Casi listo... se acerca tu sorpresa! 🎁" }
    ],
    lastMilestoneIndex: -1,
    frameCount: 0,
    keys: { ArrowLeft: false, ArrowRight: false }
};

// DOM Cache
const viewConfig = document.getElementById('view-config');
const viewGame = document.getElementById('view-game');
const viewLetter = document.getElementById('view-letter');

const inputNoviaName = document.getElementById('novia-name');
const textareaMessage = document.getElementById('novia-message');
const checkboxMusic = document.getElementById('enable-lofi');
const btnSaveConfig = document.getElementById('btn-save-config');

const displayNoviaName = document.getElementById('display-novia-name');
const hudScore = document.getElementById('hud-score');
const btnGameMute = document.getElementById('btn-game-mute');
const tickerText = document.getElementById('ticker-text');

const gameCanvas = document.getElementById('game-canvas');
const ctx = gameCanvas.getContext('2d');

const loveEnvelope = document.getElementById('love-envelope');
const envelopeSeal = document.getElementById('envelope-seal');
const letterNoviaName = document.getElementById('letter-novia-name');
const letterBodyText = document.getElementById('letter-body-text');
const envelopeHint = document.getElementById('envelope-hint');
const letterActionsPanel = document.getElementById('letter-actions-panel');

const btnReplay = document.getElementById('btn-replay');
const btnReconfigure = document.getElementById('btn-reconfigure');

// LocalStorage Persistence
function loadStoredConfig() {
    const storedName = localStorage.getItem('noviaName');
    const storedMsg = localStorage.getItem('noviaMessage');
    
    if (storedName) {
        config.noviaName = storedName;
        inputNoviaName.value = storedName;
    }
    if (storedMsg) {
        config.message = storedMsg;
        textareaMessage.value = storedMsg;
    } else {
        textareaMessage.value = config.message; // Set default message
    }
}

// Generate Sparkles on backdrop
function createSparklesBackground() {
    const container = document.getElementById('sparkles-bg');
    container.innerHTML = "";
    const count = 30;
    for (let i = 0; i < count; i++) {
        const dot = document.createElement('div');
        dot.className = 'sparkle-dot';
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.top = `${Math.random() * 100}%`;
        dot.style.animationDelay = `${Math.random() * 2}s`;
        container.appendChild(dot);
    }
}

// Update HUD stats
function updateHUD() {
    hudScore.textContent = `${gameState.score} / ${config.targetScore}`;
}

// Setup Catcher Size & Position
function initCatcher() {
    gameState.catcher.y = gameCanvas.height / window.devicePixelRatio - 55;
    gameState.catcher.x = gameCanvas.width / window.devicePixelRatio / 2 - gameState.catcher.width / 2;
    gameState.catcher.targetX = gameState.catcher.x;
}

// Canvas Resize
function resizeCanvas() {
    const wrapper = gameCanvas.parentElement;
    gameCanvas.width = wrapper.clientWidth * window.devicePixelRatio;
    gameCanvas.height = wrapper.clientHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    initCatcher();
}

// Draw Heart in Canvas using vector paths
function drawHeart(x, y, size, color) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + size / 4);
    // Left curve
    ctx.bezierCurveTo(x - size / 2, y - size / 2, x - size, y + size / 3, x, y + size);
    // Right curve
    ctx.bezierCurveTo(x + size, y + size / 3, x + size / 2, y - size / 2, x, y + size / 4);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
}

// Draw Rose Flower
function drawRose(x, y, radius) {
    ctx.save();
    // Green leaves
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(x - radius/2, y + radius/2, radius/2, radius/3, Math.PI/4, 0, Math.PI*2);
    ctx.ellipse(x + radius/2, y + radius/2, radius/2, radius/3, -Math.PI/4, 0, Math.PI*2);
    ctx.fill();
    
    // Flower Petals
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(x, y, radius - 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.arc(x - 3, y - 2, radius/2, 0, Math.PI * 2);
    ctx.arc(x + 3, y - 2, radius/2, 0, Math.PI * 2);
    ctx.arc(x, y + 3, radius/2, 0, Math.PI * 2);
    ctx.fill();

    // Center yellow pistil
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x, y, radius/4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// Draw Cute Cloud Catcher
function drawCatcherCloud() {
    const c = gameState.catcher;
    ctx.save();

    // Soft shadow
    ctx.shadowColor = 'rgba(255, 133, 161, 0.2)';
    ctx.shadowBlur = 10;

    // Draw cartoon wings on cloud for cuteness!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    // Left Wing
    ctx.beginPath();
    ctx.ellipse(c.x - 5, c.y + c.height/2, 22, 10, -Math.PI/6, 0, Math.PI*2);
    ctx.fill();
    // Right Wing
    ctx.beginPath();
    ctx.ellipse(c.x + c.width + 5, c.y + c.height/2, 22, 10, Math.PI/6, 0, Math.PI*2);
    ctx.fill();

    // Main Fluffy Cloud body (overlapping circles)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    // Base oval
    ctx.ellipse(c.x + c.width/2, c.y + c.height - 15, c.width/2, 15, 0, 0, Math.PI*2);
    // Fluff circles
    ctx.arc(c.x + 20, c.y + c.height - 20, 16, 0, Math.PI*2);
    ctx.arc(c.x + c.width/2, c.y + 12, 20, 0, Math.PI*2);
    ctx.arc(c.x + c.width - 20, c.y + c.height - 20, 16, 0, Math.PI*2);
    ctx.closePath();
    ctx.fill();

    // Cute face on cloud!
    ctx.strokeStyle = '#8e5d6c';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    // Left Eye
    ctx.beginPath();
    ctx.arc(c.x + c.width/2 - 12, c.y + 22, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#8e5d6c';
    ctx.fill();
    // Right Eye
    ctx.beginPath();
    ctx.arc(c.x + c.width/2 + 12, c.y + 22, 2, 0, Math.PI * 2);
    ctx.fill();
    // Happy mouth arc
    ctx.beginPath();
    ctx.arc(c.x + c.width/2, c.y + 24, 3, 0, Math.PI);
    ctx.stroke();

    // Pink cheeks
    ctx.fillStyle = 'rgba(255, 51, 102, 0.35)';
    ctx.beginPath();
    ctx.arc(c.x + c.width/2 - 16, c.y + 26, 3, 0, Math.PI * 2);
    ctx.arc(c.x + c.width/2 + 16, c.y + 26, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// Draw Rain Cloud (Grey/negative cloud)
function drawRainCloud(x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#94a3b8'; // Grey cloud
    ctx.beginPath();
    ctx.ellipse(x + w/2, y + h - 8, w/2, 8, 0, 0, Math.PI*2);
    ctx.arc(x + 10, y + h - 12, 10, 0, Math.PI*2);
    ctx.arc(x + w/2, y + 8, 12, 0, Math.PI*2);
    ctx.arc(x + w - 10, y + h - 12, 10, 0, Math.PI*2);
    ctx.closePath();
    ctx.fill();

    // Little rain drop strokes below it
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h + 2); ctx.lineTo(x + 8, y + h + 6);
    ctx.moveTo(x + w/2, y + h + 4); ctx.lineTo(x + w/2 - 2, y + h + 8);
    ctx.moveTo(x + w - 10, y + h + 2); ctx.lineTo(x + w - 12, y + h + 6);
    ctx.stroke();
    ctx.restore();
}

// Spawn entities randomly
function spawnGameEntity() {
    const W = gameCanvas.width / window.devicePixelRatio;
    
    // Choose type randomly
    // Pink Heart: 60%, Rose: 18%, Gold Heart: 10%, Rain Cloud: 12%
    const rand = Math.random();
    let type = 'heart';
    let size = 16;
    
    if (rand < 0.60) {
        type = 'heart';
        size = 18 + Math.random() * 6; // random size
    } else if (rand < 0.78) {
        type = 'rose';
        size = 13;
    } else if (rand < 0.88) {
        type = 'gold_heart';
        size = 16;
    } else {
        type = 'rain_cloud';
        size = 36;
    }

    gameState.entities.push({
        x: Math.random() * (W - size * 2) + size,
        y: -size - 10,
        type: type,
        size: size,
        speed: 1.5 + Math.random() * 1.8,
        swayOffset: Math.random() * 100, // horizontal sway start
        swayFreq: 0.02 + Math.random() * 0.02
    });
}

// Physics & render updates
function updateGameLoop() {
    if (!gameState.active) return;
    
    gameState.frameCount++;

    const W = gameCanvas.width / window.devicePixelRatio;
    const H = gameCanvas.height / window.devicePixelRatio;

    ctx.clearRect(0, 0, W, H);

    // 1. Move Catcher (mouse easing or keyboard)
    const catcher = gameState.catcher;
    
    // Support Keyboard Left/Right arrow movements
    if (gameState.keys.ArrowLeft) {
        catcher.targetX = Math.max(0, catcher.targetX - 8);
    }
    if (gameState.keys.ArrowRight) {
        catcher.targetX = Math.min(W - catcher.width, catcher.targetX + 8);
    }

    // Smooth ease toward targetX
    catcher.x += (catcher.targetX - catcher.x) * 0.22;

    // Draw Catcher
    drawCatcherCloud();

    // 2. Spawn Items
    if (gameState.frameCount % 45 === 0) {
        spawnGameEntity();
    }

    // 3. Update & Draw falling entities
    for (let i = gameState.entities.length - 1; i >= 0; i--) {
        const ent = gameState.entities[i];
        
        // Apply vertical gravity and horizontal sway swing
        ent.y += ent.speed;
        const sway = Math.sin((gameState.frameCount + ent.swayOffset) * ent.swayFreq) * 1.6;
        ent.x += sway;

        // Render Entity
        if (ent.type === 'heart') {
            drawHeart(ent.x, ent.y, ent.size, '#ff6584'); // pink heart
        } else if (ent.type === 'gold_heart') {
            ctx.save();
            ctx.shadowColor = '#ffd700';
            ctx.shadowBlur = 12;
            drawHeart(ent.x, ent.y, ent.size, '#ffd700'); // gold heart
            ctx.restore();
        } else if (ent.type === 'rose') {
            drawRose(ent.x, ent.y, ent.size);
        } else if (ent.type === 'rain_cloud') {
            drawRainCloud(ent.x - ent.size/2, ent.y, ent.size, ent.size * 0.6);
        }

        // Bounding Box Collision Check
        const colliderWidth = ent.size * (ent.type === 'rain_cloud' ? 1.5 : 1.0);
        const didCollide = (
            ent.y + ent.size >= catcher.y && 
            ent.y <= catcher.y + catcher.height &&
            ent.x + colliderWidth >= catcher.x &&
            ent.x <= catcher.x + catcher.width
        );

        if (didCollide) {
            // Collision events!
            handleCollision(ent);
            gameState.entities.splice(i, 1);
            continue;
        }

        // Out of bounds removal
        if (ent.y > H + 50) {
            gameState.entities.splice(i, 1);
        }
    }

    // 4. Update & Draw Floater texts
    for (let i = gameState.floaterTexts.length - 1; i >= 0; i--) {
        const txt = gameState.floaterTexts[i];
        txt.y -= 1.2;
        txt.opacity -= 0.02;

        ctx.save();
        ctx.fillStyle = `rgba(${txt.color}, ${txt.opacity})`;
        ctx.font = `bold 13px ${config.fontMain}`;
        ctx.fillText(txt.text, txt.x, txt.y);
        ctx.restore();

        if (txt.opacity <= 0) {
            gameState.floaterTexts.splice(i, 1);
        }
    }

    // Check Victory
    if (gameState.score >= config.targetScore) {
        triggerVictory();
    } else {
        requestAnimationFrame(updateGameLoop);
    }
}

// Catch details scoring
function handleCollision(ent) {
    let pts = 0;
    let text = "";
    let color = "255, 101, 132"; // pink

    if (ent.type === 'heart') {
        pts = 10;
        text = "+10";
        synth.playCatchSound(false);
    } else if (ent.type === 'rose') {
        pts = 20;
        text = "+20";
        synth.playCatchSound(false);
        color = "244, 63, 94"; // rose red
    } else if (ent.type === 'gold_heart') {
        pts = 50;
        text = "+50 ¡Lluvia de Amor!";
        synth.playCatchSound(true);
        color = "218, 165, 32"; // gold
        
        // Spawn small flash effects
        triggerLoveSparkleFlash(ent.x, ent.y);
    } else if (ent.type === 'rain_cloud') {
        pts = -15;
        text = "-15 ☁";
        synth.playCloudPenalty();
        color = "74, 85, 104"; // dark grey
    }

    // Apply score bounds
    gameState.score = Math.max(0, gameState.score + pts);
    updateHUD();

    // Spawn floating indicator text
    gameState.floaterTexts.push({
        x: ent.x,
        y: ent.y - 15,
        text: text,
        color: color,
        opacity: 1
    });

    // Check Milestones for love texts ticker updates
    checkMilestonePopups();
}

function triggerLoveSparkleFlash(x, y) {
    for (let i = 0; i < 6; i++) {
        gameState.floaterTexts.push({
            x: x + (Math.random() - 0.5) * 30,
            y: y + (Math.random() - 0.5) * 30,
            text: "♥",
            color: "255, 215, 0",
            opacity: 0.8
        });
    }
}

// Cute love notes updates on ticker based on score progression
function checkMilestonePopups() {
    for (let i = 0; i < gameState.milestones.length; i++) {
        const milestone = gameState.milestones[i];
        if (gameState.score >= milestone.score && i > gameState.lastMilestoneIndex) {
            gameState.lastMilestoneIndex = i;
            
            // Highlight ticker with milestone message
            tickerText.textContent = milestone.text;
            tickerText.style.animation = "none";
            // trigger re-flow to reset CSS animation
            void tickerText.offsetWidth;
            tickerText.style.animation = "softBounce 1.5s infinite ease-in-out";
            
            // Play milestone chime
            synth.playChime(659.25, 0.4, 0.08);
            break;
        }
    }
}

// Victory handler: Stops game, prepares envelope letter
function triggerVictory() {
    gameState.active = false;
    synth.stopMusic();
    synth.playVictorySound();

    // Populate envelope letter text fields
    letterNoviaName.textContent = config.noviaName;
    
    // Convert newlines in textarea message to HTML breaks
    const formattedMsg = config.message.replace(/\n/g, '<br>');
    letterBodyText.innerHTML = formattedMsg;

    // Transition panels
    setTimeout(() => {
        // Show letter view, hide game view
        viewGame.classList.add('hidden');
        viewLetter.classList.remove('hidden');
        
        // Reset envelope states
        loveEnvelope.classList.remove('open');
        envelopeSeal.classList.remove('hidden');
        envelopeHint.classList.remove('hidden');
        letterActionsPanel.classList.add('hidden');
    }, 1000);
}

// Start playing
function startGamePlay() {
    // Read config values
    config.noviaName = inputNoviaName.value.trim() || 'Mi Amor';
    config.message = textareaMessage.value.trim() || '¡Te amo!';
    config.musicEnabled = checkboxMusic.checked;

    // Save to localstorage
    localStorage.setItem('noviaName', config.noviaName);
    localStorage.setItem('noviaMessage', config.message);

    // Sync HUD display name
    displayNoviaName.textContent = config.noviaName;

    // Reset game metrics
    gameState.score = 0;
    gameState.lastMilestoneIndex = -1;
    gameState.entities = [];
    gameState.floaterTexts = [];
    gameState.frameCount = 0;
    
    tickerText.textContent = gameState.tickerTexts[0];
    updateHUD();

    // Transition screens
    viewConfig.classList.add('hidden');
    viewGame.classList.remove('hidden');

    resizeCanvas();
    
    gameState.active = true;

    // Start Audio loop
    if (config.musicEnabled) {
        synth.startMusic();
    }

    requestAnimationFrame(updateGameLoop);
}

// Setup Event Listeners
function setupControls() {
    // Config panel confirm
    btnSaveConfig.addEventListener('click', startGamePlay);

    // Replay victories
    btnReplay.addEventListener('click', () => {
        viewLetter.classList.add('hidden');
        viewGame.classList.remove('hidden');
        gameState.score = 0;
        gameState.lastMilestoneIndex = -1;
        gameState.entities = [];
        gameState.floaterTexts = [];
        gameState.frameCount = 0;
        tickerText.textContent = gameState.tickerTexts[0];
        updateHUD();
        gameState.active = true;
        if (config.musicEnabled) synth.startMusic();
        requestAnimationFrame(updateGameLoop);
    });

    // Re-configuration
    btnReconfigure.addEventListener('click', () => {
        viewLetter.classList.add('hidden');
        viewConfig.classList.remove('hidden');
    });

    // Interactive 3D Envelope Click open
    loveEnvelope.addEventListener('click', () => {
        if (!loveEnvelope.classList.contains('open')) {
            loveEnvelope.classList.add('open');
            envelopeHint.classList.add('hidden');
            
            // Soft chord play when opening
            synth.playChime(523.25, 1.2, 0.12);
            
            // Show action buttons after letter rises
            setTimeout(() => {
                letterActionsPanel.classList.remove('hidden');
            }, 1000);
        }
    });

    // Mouse Catcher track X coordinate
    gameCanvas.addEventListener('mousemove', (e) => {
        const rect = gameCanvas.getBoundingClientRect();
        // Scale mouse X appropriately
        const scaleX = gameCanvas.width / window.devicePixelRatio / rect.width;
        const mouseX = (e.clientX - rect.left) * scaleX;
        gameState.catcher.targetX = Math.max(0, Math.min(mouseX - gameState.catcher.width / 2, gameCanvas.width / window.devicePixelRatio - gameState.catcher.width));
    });

    // Touch support track coordinates
    gameCanvas.addEventListener('touchmove', (e) => {
        const rect = gameCanvas.getBoundingClientRect();
        const scaleX = gameCanvas.width / window.devicePixelRatio / rect.width;
        const touchX = (e.touches[0].clientX - rect.left) * scaleX;
        gameState.catcher.targetX = Math.max(0, Math.min(touchX - gameState.catcher.width / 2, gameCanvas.width / window.devicePixelRatio - gameState.catcher.width));
        e.preventDefault(); // stop scroll bounce
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
        if (e.code === 'ArrowLeft') gameState.keys.ArrowLeft = true;
        if (e.code === 'ArrowRight') gameState.keys.ArrowRight = true;
    });

    window.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft') gameState.keys.ArrowLeft = false;
        if (e.code === 'ArrowRight') gameState.keys.ArrowRight = false;
    });

    // Game Mute toggle button
    btnGameMute.addEventListener('click', (e) => {
        synth.isMuted = !synth.isMuted;
        const icon = btnGameMute.querySelector('i');
        if (synth.isMuted) {
            icon.className = 'fa-solid fa-volume-xmark text-muted';
            synth.stopMusic();
        } else {
            icon.className = 'fa-solid fa-volume-high';
            if (config.musicEnabled && gameState.active) {
                synth.startMusic();
            }
        }
    });

    // Slide random love ticker texts on schedule
    setInterval(() => {
        if (gameState.active && gameState.score < config.targetScore && gameState.lastMilestoneIndex === -1) {
            const index = Math.floor(Math.random() * gameState.tickerTexts.length);
            tickerText.textContent = gameState.tickerTexts[index];
        }
    }, 8000);
}

// Window resizing
window.addEventListener('resize', () => {
    if (gameState.active) {
        resizeCanvas();
    }
});

// App Startup
document.addEventListener('DOMContentLoaded', () => {
    loadStoredConfig();
    createSparklesBackground();
    setupControls();
});
