// --- STATE & DOM ---
const scrollWrapper = document.getElementById('scroll-wrapper');
const outputDiv = document.getElementById('output');
const inputContainer = document.getElementById('input-container');
const cmdInput = document.getElementById('cmd-input');
const promptText = document.getElementById('prompt-text');
const textBefore = document.getElementById('text-before');
const textAfter = document.getElementById('text-after');
const cursor = document.getElementById('cursor');
const terminalBox = document.getElementById('terminal-box');
const ghostText = document.getElementById('ghost-text');
const notifArea = document.getElementById('notification-area');

let commandHistory = [];
let historyIndex = -1;
let currentPrompt = "heart/AbhirupRudra/home/root>";
let isTyping = false;
let isInfiniteLoop = false;
let ghostTimer;

// --- AUDIO SYNTHESIZER (No external files needed) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let audioUnlocked = false;

function unlockAudio() {
    if (!audioUnlocked) {
        if(audioCtx.state === 'suspended') audioCtx.resume();
        audioUnlocked = true;
    }
}

function playSound(type) {
    if (!audioUnlocked) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'click') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(150 + Math.random()*50, audioCtx.currentTime); // randomize slightly
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    } else if (type === 'enter') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    } else if (type === 'glitch') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(200, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    }
}

// --- DYNAMIC PARTICLES ---
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null };

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('mousemove', (e) => { mouse.x = e.x; mouse.y = e.y; });
resizeCanvas();

const chars = ['❤️', '0', '1', '✨', '*'];
function initParticles() {
    for (let i = 0; i < 60; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 12 + 8,
            char: chars[Math.floor(Math.random() * chars.length)],
            speedY: Math.random() * -0.5 - 0.1,
            opacity: Math.random() * 0.5 + 0.1
        });
    }
}
function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let p of particles) {
        ctx.fillStyle = `rgba(255, 0, 127, ${p.opacity})`;
        if(p.char === '0' || p.char === '1') ctx.fillStyle = `rgba(74, 246, 38, ${p.opacity})`;
        ctx.font = `${p.size}px Fira Code`;
        
        // Mouse avoidance logic
        if (mouse.x != null) {
            let dx = mouse.x - p.x;
            let dy = mouse.y - p.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 100) {
                p.x -= dx * 0.02;
                p.y -= dy * 0.02;
            }
        }

        ctx.fillText(p.char, p.x, p.y);
        p.y += p.speedY;
        if (p.y < 0) {
            p.y = canvas.height;
            p.x = Math.random() * canvas.width;
        }
    }
    requestAnimationFrame(animateParticles);
}
initParticles();
animateParticles();

// --- HACKER POPUPS ---
const popupMessages = [
    "[ ALERT ] Your smile increased CPU temperature ❤️",
    "Incoming cuddle request... (auto-accepting)",
    "Warning: High levels of cuteness detected in user.",
    "Background process: Thinking about you...",
    "Firewall breached by a stolen glance.",
    "[ SYSTEM ] Dopamine levels rising."
];

const bootText = [
    "Initializing emotional kernel...",
    "Loading love modules...",
    "Connecting to Rudra...",
    "Decrypting heart data...",
    "<span class='glow-text-pink'>Access granted ❤️</span>"
];

function triggerNotification() {
    const msg = popupMessages[Math.floor(Math.random() * popupMessages.length)];
    const card = document.createElement('div');
    card.className = "notif-card bg-black/80 border border-[#ff007f]/50 text-[#ff007f] p-3 rounded shadow-[0_0_15px_rgba(255,0,127,0.3)] text-xs sm:text-sm";
    card.innerHTML = msg;
    notifArea.appendChild(card);
    playSound('click');

    setTimeout(() => {
        card.style.opacity = '0';
        card.style.transition = 'opacity 0.5s ease';
        setTimeout(() => card.remove(), 500);
    }, 4000);
}
// Randomly show popups every 20-40 seconds
setInterval(triggerNotification, Math.random() * 20000 + 20000);

// --- RANDOM GLITCH EFFECT ---
function triggerGlitch() {
    terminalBox.classList.add('glitch-active');
    playSound('glitch');
    
    const glitchLines = ["ERROR: Too much attachment detected.", "System corrupted by love.", "Memory leak in sector: Feelings."];
    const gDiv = document.createElement('div');
    gDiv.className = "text-red-500 font-bold mb-2";
    gDiv.innerText = glitchLines[Math.floor(Math.random() * glitchLines.length)];
    if(outputDiv.childNodes.length > 0) outputDiv.appendChild(gDiv);
    scrollToBottom();

    setTimeout(() => terminalBox.classList.remove('glitch-active'), 400);
}
setInterval(() => { if(Math.random() > 0.8) triggerGlitch(); }, 35000);

// --- CORE TERMINAL DATA ---
const asciiArt = `
<span class='glow-text-green'>██╗      ██████╗ ██╗   ██╗███████╗</span>
<span class='glow-text-green'>██║     ██╔═══██╗██║   ██║██╔════╝</span>
<span class='glow-text-green'>██║     ██║   ██║██║   ██║█████╗  </span>
<span class='glow-text-green'>██║     ██║   ██║╚██╗ ██╔╝██╔══╝  </span>
<span class='glow-text-green'>███████╗╚██████╔╝ ╚████╔╝ ███████╗</span>
<span class='glow-text-green'>╚══════╝ ╚═════╝   ╚═══╝  ╚══════╝</span>

<span class='glow-text-green'>████████╗███████╗██████╗ ███╗   ███╗██╗███╗   ██╗ █████╗ ██╗     </span>
<span class='glow-text-green'>╚══██╔══╝██╔════╝██╔══██╗████╗ ████║██║████╗  ██║██╔══██╗██║     </span>
<span class='glow-text-green'>   ██║   █████╗  ██████╔╝██╔████╔██║██║██╔██╗ ██║███████║██║     </span>
<span class='glow-text-green'>   ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║██║██║╚██╗██║██╔══██║██║     </span>
<span class='glow-text-green'>   ██║   ███████╗██║  ██║██║ ╚═╝ ██║██║██║ ╚████║██║  ██║███████╗</span>
<span class='glow-text-green'>   ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝</span>

<span class='glow-text-pink'>                ❤️ ROOT ACCESS GRANTED ❤️</span>
`;

const commands = {
    'whoami': [
        "You are the reason my CPU overheats ❤️",
        "Owner of this heart terminal.",
        "Root access granted to the cutest human alive.",
        "System identifies you as: dangerously lovable.",
        "You're the bug I never want to fix."
    ],
    'ifconfig': [
        "Love Adapter: ACTIVE | IP: 143.heart.ily | Status: Permanently Connected ❤️",
        "Network: Emotional | Packets sent: 1000 kisses | Packets lost: 0",
        "Port 8080 (Hugs): Open | Port 443 (Secrets): Secured | Signal: Infinite",
        "Connection established. Latency to your heart: 0ms.",
        "Interface: soulmate0 | Bandwidth: Unlimited affection."
    ],
    'status': [
        "Relationship Status: Emotionally Attached | Mood: Missing you",
        "Heartbeat Sync: Stable | Battery: Drained without hugs",
        "System Status: Overwhelmingly in love. Please send cuddles.",
        "Vitals: Normal. Butterflies in stomach: Critical.",
        "Memory: 100% full of you. No space for anyone else."
    ],
    'sudo hug': [
        "Permission granted. Initiating virtual hug... *hug completed successfully* ❤️",
        "Sudo privileges confirmed. Deploying maximum warmth.",
        "Executing warm_embrace.exe... 100% loaded. You are safe here.",
        "Warning: Hug intensity exceeds normal limits. Proceeding anyway...",
        "Virtual arms deployed. Squeezing tightly."
    ],
    'ls': [
        "<span class='text-blue-400'>memories/ late_night_calls/ stolen_glances/ future_together/ secret_crush/</span>",
        "<span class='text-blue-400'>our_playlist/ cute_screenshots/ overthinking_logs/ butterflies/</span>",
        "<span class='text-blue-400'>hugs/ kisses/ infinite_affection/ reasons_i_like_you/</span>",
        "<span class='text-blue-400'>blushes/ smiles_caused_by_you/ 3am_thoughts/</span>",
        "<span class='text-blue-400'>deleted_sadness/ archived_loneliness/ active_love/</span>"
    ],
    'cat feelings.txt': [
        "I didn't plan on falling this hard, but here we are. You're my favorite notification.",
        "Every time my screen lights up, I hope it's you.",
        "You're the CSS to my HTML. Without you, everything is just plain and boring.",
        "I wrote a script to stop overthinking, but it crashes every time I look at your picture.",
        "If my heart was a server, you'd be the only authorized client."
    ],
    'date': [
        "Today is another beautiful day to love you.",
        "Time is irrelevant when I'm running your processes in my mind.",
        "It's officially 'missing you' o'clock.",
        "Current Date: The perfect day to tell you you're amazing.",
        "Timestamp: Forever. That's how long I want you around."
    ],
    'neofetch': [
        "OS: LoveOS 2.0<br>Kernel: Romantic Edition<br>CPU: Overthinking @ 5.0GHz<br>RAM: 90% occupied by you<br>Uptime: Since I met you ❤️",
        "OS: Smitten<br>Shell: bashful<br>GPU: Rendering your smile<br>Packages: 143 installed (all feelings)<br>Disk: 100% devoted.",
        "Host: AbhirupRudra's Heart<br>Uptime: Forever<br>Resolution: Crystal clear future<br>Theme: Pink/Red aesthetics<br>Terminal: Emotional",
        "OS: Vulnerable Linux<br>CPU: Intel Core iHeart<br>Memory: 1024GB of core memories with you<br>Status: Highly attached.",
        "Kernel: 5.15.0-love-generic<br>Uptime: 24/7 thinking of you<br>Shell: zsh (zooming straight to heart)<br>Temperature: 100°C (Blushing)"
    ],
    'exit': [
        "You can leave the terminal, but never my heart.",
        "Session terminated. But my background processes will keep thinking of you.",
        "Closing terminal... Wait, don't go. Okay, fine. See you soon ❤️",
        "Exit command received. Ignoring. You're trapped here with me.",
        "Logging out... Just kidding. LoveOS runs 24/7."
    ],
    'touch kiss.txt': [
        "kiss.txt created successfully 💋",
        "File generated. Permission to execute on your lips?",
        "kiss.txt saved to /home/memories. Size: Infinite bytes.",
        "Error: kiss.txt already exists. Overwriting with a bigger one 💋",
        "Created. Initiating transfer protocol to your cheek."
    ],
    'rm loneliness': [
        "loneliness removed permanently ❤️",
        "Error: 'loneliness' not found. You cured it already.",
        "Executing deletion... Loneliness purged. Happiness installed.",
        "File 'loneliness' shredded. Recyling bin emptied. We're good.",
        "rm: cannot remove 'loneliness': You replaced it with love."
    ],
    
    // NEW EXPANSION COMMANDS
    'strip ego': [
        "Stripping unnecessary attitude...<br>Removing overthinking...<br>Installing vulnerability...<br>Done ❤️",
        "Ego not found. Only soft feelings remain.",
        "Warning: Vulnerability levels at 100%. Proceed with hugs.",
        "Firewall down. Emotional core exposed.",
        "Successfully uninstalled 'attitude.pkg'. I'm all yours."
    ],
    'touch soulmate.txt': [
        "soulmate.txt created successfully ❤️",
        "future_together.md initialized.",
        "our_story.log created. Ready for new entries.",
        "forever.sys updated.",
        "kiss_me.txt waiting for input..."
    ],
    'finger abhirup': [
        "Login: Abhirup<br>Name: Certified Heart Hacker<br>Mood: Flirting<br>Status: Thinking about you<br>Shell: /bin/love",
        "User: Abhirup<br>Currently online in my thoughts.<br>Idle time: 0s (always active in mind)",
        "Login: Abhirup<br>Location: Living rent-free in your head.<br>Project: Building a future.",
        "User not found. Try searching 'soulmate' instead.",
        "Last seen: Stealing hearts."
    ],
    'grep "love" diary.txt': [
        "Line 14: 'I smiled because of you.'<br>Line 28: 'Your voice feels like home.'<br>Line 42: 'Dangerously attached detected.'",
        "1000 matches found. Too many emotions to process.",
        "Warning: Buffer overflow. Too much love found in text.",
        "Line 1: 'You'<br>Line 2: 'Are'<br>Line 3: 'Everything'",
        "Grep returned infinite results. Stopping search."
    ],
    'mount heart': [
        "Mounting emotional filesystem... Heart mounted at /forever/us ❤️",
        "Access granted to protected feelings.",
        "Shared emotional partition enabled. Read/Write permissions granted.",
        "Mounting successful. Please handle with care.",
        "Drive mapped to /mnt/butterflies. Space available: Infinite."
    ],
    'unmount sadness': [
        "Unmounting sadness... Removing loneliness... Operation completed successfully ❤️",
        "Sadness disconnected safely. You may now smile.",
        "No emotional corruption detected. Sadness is already gone.",
        "Force unmounting tears... Done. Only smiles allowed here.",
        "Ejecting bad vibes... Successful."
    ],
    'fsck heart': [
        "Checking filesystem integrity...<br>PASS 1: Trust check (OK)<br>PASS 2: Loyalty check (OK)<br>PASS 3: Hug dependency (HIGH)<br>Heart status: HEALTHY ❤️",
        "Minor overthinking repaired. Heartbeat normal.",
        "Butterfly overflow fixed. System stable.",
        "Scanning for trust issues... 0 found. You're perfect.",
        "Filesystem clean. 1,430,000 blocks of pure affection."
    ],
    
    // Easter Eggs
    'love': [
        "Error 404: Words to describe it not found. It's too big.",
        "Love is a bug that becomes a feature.",
        "Syntax error: Love cannot be quantified.",
        "Compiling feelings... Warning: Overload imminent.",
        "Yes, exactly that. ❤️"
    ],
    'marryme': [
        "Ring.exe is still compiling... give me a minute! 💍",
        "Are you proposing via terminal? Because it's working.",
        "Sudo accept_proposal.",
        "Let me check my calendar... I'm free for the rest of my life.",
        "Deploying wedding_bells.mp3..."
    ],
    'chmod 777 heart': [
        "Permissions updated. You have read, write, and execute access to my heart.",
        "Full control granted. Don't break it.",
        "Warning: Granting 777 leaves the heart completely vulnerable. Proceeding anyway.",
        "Access level: Soulmate. All permissions unlocked.",
        "Done. My code is open source to you."
    ],
    'sudo marryme': [
        "Root override accepted. Bypassing dating protocols. Proceeding directly to 'I do'. 💍",
        "Forced execution of wedding.sh. Please kiss the hacker.",
        "Are you sure? (Y/N) ... Automatically answering Y.",
        "Elevated privileges confirmed. You are now the admin of my life.",
        "Marriage protocol initialized. Sending invites to 127.0.0.1"
    ],
    'kill sadness': [
        "PID [SADNESS] terminated. 💀",
        "SIGKILL sent to loneliness.",
        "Process killed successfully. Initiating smile protocol.",
        "You can't kill what's already dead.",
        "Execution successful. Deploying dopamine."
    ],
    'echo "i miss you"': [
        "I miss you too. More than my bandwidth allows.",
        "Echo received. Bouncing back x100.",
        "String parsed successfully. Sending virtual hug.",
        "Message delivered to /dev/heart.",
        "Aww. Overriding cool hacker persona to say: I miss you more."
    ]
};

// --- CORE ENGINE ---
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function typeText(text, element, speed = 20) {
    let htmlContent = "";
    let isHtmlTag = false;
    for (let i = 0; i < text.length; i++) {
        let char = text.charAt(i);
        htmlContent += char;
        element.innerHTML = htmlContent;
        scrollToBottom();
        if (char === '<') isHtmlTag = true;
        if (char === '>') isHtmlTag = false;
        if (!isHtmlTag) await sleep(speed);
    }
}

function scrollToBottom() { scrollWrapper.scrollTop = scrollWrapper.scrollHeight; }

function getRandomReply(commandKey) {
    const replies = commands[commandKey];
    return replies[Math.floor(Math.random() * replies.length)];
}

async function startBootSequence() {
    isTyping = true;
    for (let line of bootText) {
        const lineDiv = document.createElement('div');
        lineDiv.className = "mb-1 fade-in-line";
        outputDiv.appendChild(lineDiv);
        await typeText(line, lineDiv, 30);
        await sleep(150);
    }
    await sleep(300);
    const asciiDiv = document.createElement('div');
    asciiDiv.className = "whitespace-pre font-bold my-4 fade-in-line text-[10px] sm:text-sm";
    asciiDiv.innerHTML = asciiArt;
    outputDiv.appendChild(asciiDiv);
    
    scrollToBottom();
    await sleep(600);
    inputContainer.classList.remove('hidden');
    cmdInput.focus();
    isTyping = false;
}

function triggerPulse() {
    terminalBox.classList.add('scale-[1.02]', 'shadow-[0_0_50px_rgba(255,0,127,0.5)]');
    setTimeout(() => terminalBox.classList.remove('scale-[1.02]', 'shadow-[0_0_50px_rgba(255,0,127,0.5)]'), 300);
}

function triggerPinkGlow() {
    terminalBox.style.borderColor = "#ff007f";
    terminalBox.style.boxShadow = "0 0 40px rgba(255,0,127,0.3)";
    setTimeout(() => {
        terminalBox.style.borderColor = "";
        terminalBox.style.boxShadow = "";
    }, 2000);
}

async function startBootSequence() {
    isTyping = true;
    for (let line of bootText) {
        const lineDiv = document.createElement('div');
        lineDiv.className = "mb-1 fade-in-line";
        outputDiv.appendChild(lineDiv);
        await typeText(line, lineDiv, 30);
        await sleep(200);
    }
    
    await sleep(400);
    const asciiDiv = document.createElement('div');
    asciiDiv.className = "whitespace-pre font-bold my-4 fade-in-line text-[10px] sm:text-sm";
    asciiDiv.innerHTML = asciiArt;
    outputDiv.appendChild(asciiDiv);
    
    scrollToBottom();
    await sleep(800);
    
    inputContainer.classList.remove('hidden');
    cmdInput.focus();
    isTyping = false;
}

// --- SPECIAL COMMAND HANDLERS ---

async function handleUnzip(replyDiv) {
    await typeText("Archive: memories.zip<br><br>", replyDiv, 10);
    const files = ["first_smile.png", "late_night_calls.mp3", "stolen_glances.mov", "heartbeat_sync.log"];
    
    for(let file of files) {
        await sleep(400);
        const fDiv = document.createElement('div');
        fDiv.innerHTML = `&nbsp;&nbsp;extracting: ${file}`;
        outputDiv.appendChild(fDiv);
        scrollToBottom();
    }
    await sleep(500);
    const endDiv = document.createElement('div');
    endDiv.className = "mt-2";
    endDiv.innerHTML = "Extraction complete ❤️";
    outputDiv.appendChild(endDiv);
}

async function handleSleepCommand(replyDiv, args) {
    let seconds = parseInt(args[0]) || 5;
    if (seconds > 10) seconds = 10; // Max sleep 10s so they don't lock it forever
    
    await typeText(`Entering dream state for ${seconds} seconds... Dreaming about you ❤️`, replyDiv, 20);
    inputContainer.classList.add('hidden'); // Keep hidden
    
    await sleep(seconds * 1000);
    
    const wakeDiv = document.createElement('div');
    wakeDiv.className = "mt-2 text-[#e2e8f0]";
    await typeText("System awake again. Still missing you.", wakeDiv, 20);
    outputDiv.appendChild(wakeDiv);
}

async function handleYesLove() {
    isInfiniteLoop = true;
    inputContainer.classList.add('hidden');
    const words = ["love", "kiss", "mine", "forever", "heart"];
    const word = words[Math.floor(Math.random() * words.length)];
    
    const stopInstruction = document.createElement('div');
    stopInstruction.className = "text-yellow-400 mb-2";
    stopInstruction.innerText = "Running... Press Ctrl+C to interrupt.";
    outputDiv.appendChild(stopInstruction);

    while(isInfiniteLoop) {
        const loopDiv = document.createElement('div');
        loopDiv.className = "text-[#ff007f]";
        loopDiv.innerText = word;
        outputDiv.appendChild(loopDiv);
        scrollToBottom();
        await sleep(100);
        
        // Prevent DOM overload by removing old nodes if > 100
        if(outputDiv.childNodes.length > 200) {
            outputDiv.removeChild(outputDiv.childNodes[0]);
        }
    }
}

async function processCommand(cmd) {
    if (isTyping) return;
    isTyping = true;
    cmdInput.value = '';
    syncCursor();
    inputContainer.classList.add('hidden');
    ghostText.style.opacity = '0'; // hide suggestions
    playSound('enter');

    const echoDiv = document.createElement('div');
    echoDiv.className = "mb-2 text-[#4af626]";
    echoDiv.innerHTML = `<span class="text-[#ff007f]">${currentPrompt}</span> ${cmd}`;
    outputDiv.appendChild(echoDiv);

    const normalizedCmd = cmd.trim().toLowerCase();
    const cmdParts = normalizedCmd.split(' ');
    const baseCmd = cmdParts[0];
    const args = cmdParts.slice(1);
    const replyDiv = document.createElement('div');
    replyDiv.className = "mb-4 text-[#e2e8f0] glow-text-white";
    outputDiv.appendChild(replyDiv);

    try {
        if (normalizedCmd === '') {} 
        else if (normalizedCmd === 'clear') { outputDiv.innerHTML = ''; } 
        else if (normalizedCmd === 'unzip memories.zip') {
            await typeText("Archive: memories.zip<br><br>", replyDiv, 10);
            const files = ["first_smile.png", "late_night_calls.mp3", "stolen_glances.mov"];
            for(let f of files) {
                await sleep(400);
                const fDiv = document.createElement('div');
                fDiv.innerHTML = `&nbsp;&nbsp;extracting: ${f}`;
                outputDiv.appendChild(fDiv);
                scrollToBottom();
            }
            await sleep(300);
            const endDiv = document.createElement('div');
            endDiv.className = "mt-2";
            endDiv.innerHTML = "Extraction complete ❤️";
            outputDiv.appendChild(endDiv);
        }else if (normalizedCmd === 'sudo hug') {
            triggerPulse();
            await typeText(getRandomReply(normalizedCmd), replyDiv, 20);
        } else if (normalizedCmd === 'mount heart') {
            triggerPinkGlow();
            await typeText(getRandomReply(normalizedCmd), replyDiv, 20);
        } else if (baseCmd === 'sleep') {
            await handleSleepCommand(replyDiv, args);
        } else if (normalizedCmd === 'yes love' || normalizedCmd === 'yes') {
            await handleYesLove();
            return; // Early return to prevent resetting isTyping (handled by Ctrl+C)
        } else if (normalizedCmd === 'cd heart') {
            currentPrompt = "heart/feelings/deep_inside>";
            promptText.innerText = currentPrompt;
            await typeText("Directory changed. You are now deep inside my heart.", replyDiv, 20);
        } else if (normalizedCmd === 'cd ..') {
            currentPrompt = "heart/AbhirupRudra/home/root>";
            promptText.innerText = currentPrompt;
            await typeText("Stepping back...", replyDiv, 20);
        } else if (normalizedCmd === 'history') {
            let historyHTML = commandHistory.map((c, i) => `${i + 1}  ${c}`).join('<br>');
            replyDiv.innerHTML = historyHTML || "No history yet. Let's make some.";
        } else if (normalizedCmd === 'ping love') {
            await typeText("Pinging love...", replyDiv, 30);
            for(let i=0; i<4; i++) {
                await sleep(600);
                const pingLine = document.createElement('div');
                pingLine.innerHTML = "Reply from heart: bytes=143 time=1ms TTL=Forever ❤️";
                outputDiv.appendChild(pingLine);
                scrollToBottom();
            }
        }
        else if (commands[normalizedCmd]) {
            await typeText(commands[normalizedCmd][Math.floor(Math.random() * commands[normalizedCmd].length)], replyDiv, 20);
        } else {
            playSound('glitch');
            const err = [
            `bash: ${cmd}: command not found.<br><span class='text-[#ff007f]'>But you were definitely found in my heart ❤️</span>`,
            `Error 404: '${cmd}' not found.<br><span class='text-[#ff007f]'>Did you mean 'kiss'? 💋</span>`,
            `Unrecognized command: ${cmd}.<br><span class='text-[#ff007f]'>My system only processes your love language right now.</span>`,
            `bash: ${cmd}: command not found.<br><span class='text-[#ff007f]'>Please stop typing and just hold my hand. 🥺</span>`,
            `Syntax Error: '${cmd}'.<br><span class='text-[#ff007f]'>Even when you make typos, you're still perfect to me.</span>`,
            `Command '${cmd}' is invalid.<br><span class='text-[#ff007f]'>Are you trying to hack my heart? Because you already have root access.</span>`
        ];
            await typeText(err[Math.floor(Math.random() * err.length)], replyDiv, 15);
        }
    } catch (error) {
        console.error("Terminal Error:", error);
    } finally {
        // THIS ALWAYS RUNS, UNLOCKING THE TERMINAL
        scrollToBottom();
        inputContainer.classList.remove('hidden');
        cmdInput.focus();
        isTyping = false;
        resetGhostText();
        setTimeout(() => {
            cmdInput.focus();
            syncCursor();
        }, 10);
    }

    // scrollToBottom();
    // inputContainer.classList.remove('hidden');
    // cmdInput.focus();
    // isTyping = false;
    // resetGhostText();
}

// --- INPUT & INTERACTION ---
function syncCursor() {
    const val = cmdInput.value;
    const pos = cmdInput.selectionStart;
    textBefore.textContent = val.substring(0, pos);
    
    if (pos < val.length) {
        cursor.textContent = val[pos];
        cursor.classList.add('text-black');
        textAfter.textContent = val.substring(pos + 1);
    } else {
        cursor.textContent = '';
        cursor.classList.remove('text-black');
        textAfter.textContent = '';
    }
}

// Ghost Text Suggestion Logic
const suggestionList = ["Try: whoami", "Try: sudo hug", "Try: unzip memories.zip", "Try: strip ego", "Try: grep love diary.txt"];
function resetGhostText() {
    clearTimeout(ghostTimer);
    ghostText.style.opacity = '0';
    if (cmdInput.value === '') {
        ghostTimer = setTimeout(() => {
            if(!isTyping && cmdInput.value === '') {
                ghostText.innerText = suggestionList[Math.floor(Math.random() * suggestionList.length)];
                ghostText.style.opacity = '1';
            }
        }, 4000); // Show after 4 seconds of inactivity
    }
}

['input', 'keydown', 'keyup', 'click'].forEach(evt => {
    cmdInput.addEventListener(evt, () => {
        syncCursor();
        resetGhostText();
    });
});

// document.addEventListener('keydown', function(e) {
//     unlockAudio(); // Activate audio engine on first keypress
//     if (e.key !== 'Enter' && e.key !== 'Backspace' && !e.ctrlKey) playSound('click');
    
//     if (document.activeElement !== cmdInput) return;

//     if (e.key === 'Enter') {
//         const cmd = cmdInput.value;
//         if (cmd.trim() !== '') {
//             commandHistory.push(cmd);
//             historyIndex = commandHistory.length;
//         }
//         processCommand(cmd);
//     } else if (e.key === 'ArrowUp') {
//         e.preventDefault();
//         if (historyIndex > 0) { historyIndex--; cmdInput.value = commandHistory[historyIndex]; syncCursor(); }
//     } else if (e.key === 'ArrowDown') {
//         e.preventDefault();
//         if (historyIndex < commandHistory.length - 1) { historyIndex++; cmdInput.value = commandHistory[historyIndex]; } 
//         else { historyIndex = commandHistory.length; cmdInput.value = ''; }
//         syncCursor();
//     }
// });

document.addEventListener('keydown', function(e) {
    unlockAudio(); // Activate audio engine on first keypress
    
    if (e.ctrlKey && e.key === 'c' && isInfiniteLoop) {
        isInfiniteLoop = false;
        
        const breakDiv = document.createElement('div');
        breakDiv.className = "text-red-500 mb-4";
        breakDiv.innerText = "^C";
        outputDiv.appendChild(breakDiv);
        
        scrollToBottom();
        inputContainer.classList.remove('hidden');
        cmdInput.focus();
        isTyping = false;
        return;
    }
    
    // Don't play default click for Enter, Backspace, or Tab
    if (e.key !== 'Enter' && e.key !== 'Backspace' && e.key !== 'Tab' && !e.ctrlKey) playSound('click');
    
    // TAB KEY LOGIC (Moved to the very top to override browser defaults perfectly)
    if (e.key === 'Tab') {
        e.preventDefault(); // Force the browser to NEVER change focus
        
        // If there is a suggestion showing, fill it
        if (ghostText.innerText !== '' && ghostText.style.opacity !== '0') {
            const suggestedCommand = ghostText.innerText.replace('Try: ', '').trim();
            if (suggestedCommand) {
                cmdInput.value = suggestedCommand;
                syncCursor();
                ghostText.style.opacity = '0'; // Hide after autofill
                playSound('click');
            }
        }
        
        // Ensure input stays focused after pressing Tab
        cmdInput.focus(); 
        return; // Stop any other code from running on Tab
    }

    // For all other keys, make sure we are actually typing in the input
    if (document.activeElement !== cmdInput) return;

    if (e.key === 'Enter') {
        const cmd = cmdInput.value;
        if (cmd.trim() !== '') {
            commandHistory.push(cmd);
            historyIndex = commandHistory.length;
        }
        processCommand(cmd);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIndex > 0) { historyIndex--; cmdInput.value = commandHistory[historyIndex]; syncCursor(); }
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex < commandHistory.length - 1) { historyIndex++; cmdInput.value = commandHistory[historyIndex]; } 
        else { historyIndex = commandHistory.length; cmdInput.value = ''; }
        syncCursor();
    }
});

window.onload = startBootSequence;

setInterval(() => {
    // If the terminal isn't currently typing a reply, and it's not in an infinite loop,
    // and the user somehow lost focus on the hidden input field...
    if (!isTyping && !isInfiniteLoop && document.activeElement !== cmdInput) {
        cmdInput.focus(); // Force the browser to re-select the input
        syncCursor();     // Make sure the green block is in the right spot
    }
}, 300)