/* ==========================================================================
   FIREWORKS EFFECT FOR DIGITAL PROFILE
   ========================================================================== */

(function () {
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const giftBtn = document.getElementById('send-gift-btn');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let rockets = [];
    let particles = [];

    // Aesthetic color palette (Gold, Bronze, Champagne, White)
    const colors = [
        '#ffffff', // Pure White
        '#f5ebe6', // Cream
        '#e5c19d', // Champagne Gold
        '#c19a6b', // Deep Gold
        '#e58e4f', // Amber / Copper
        '#b87333', // Bronze
        '#ffd700'  // Bright Gold
    ];

    // Handle Window Resize
    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    // Helper: Random number in a range
    function random(min, max) {
        return Math.random() * (max - min) + min;
    }

    // Helper: Get random color from palette
    function getRandomColor() {
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /* ==========================================================================
       PARTICLE CLASS
       ========================================================================== */
    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.color = color;
            
            // Explosion velocity (radial direction)
            const angle = random(0, Math.PI * 2);
            const speed = random(1.5, 7.5);
            
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;

            // Physics elements
            this.gravity = 0.08;
            this.friction = 0.96; // decelerate slightly
            
            this.alpha = 1;
            this.decay = random(0.01, 0.025);
            
            this.size = random(1, 3.5);
            this.shimmer = Math.random() > 0.3; // 70% chance to twinkle
        }

        update() {
            // Apply friction and gravity
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;

            // Move
            this.x += this.vx;
            this.y += this.vy;

            // Decay alpha
            this.alpha -= this.decay;

            return this.alpha <= 0;
        }

        draw() {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            
            let alpha = this.alpha;
            // Shimmer / twinkling effect
            if (this.shimmer && Math.random() > 0.5) {
                alpha = this.alpha * 0.4;
            }

            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.color;
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    /* ==========================================================================
       ROCKET CLASS
       ========================================================================== */
    class Rocket {
        constructor(startX, startY, targetX, targetY) {
            this.x = startX;
            this.y = startY;
            this.targetX = targetX;
            this.targetY = targetY;

            // Set up angle and speed to reach target
            const dx = targetX - startX;
            const dy = targetY - startY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            this.speed = random(12, 18);
            this.angle = Math.atan2(dy, dx);

            this.vx = Math.cos(this.angle) * this.speed;
            this.vy = Math.sin(this.angle) * this.speed;

            // Trail tracking
            this.trail = [];
            this.trailLength = 12;
            
            this.sparkleColor = getRandomColor();
        }

        update() {
            // Save current position for trail
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > this.trailLength) {
                this.trail.shift();
            }

            // Move
            this.x += this.vx;
            this.y += this.vy;

            // Check if it reached or surpassed target height
            // Since rockets travel upwards, vy is negative. If y is less than targetY, it reached target.
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Explode if we are close to the target or moving past it
            if (distance < 20 || this.vy > 0 || this.y <= this.targetY) {
                createExplosion(this.x, this.y);
                return true; // rocket reached target, remove it
            }

            // Spawn slight trail particles in the air
            if (Math.random() > 0.6) {
                particles.push(new Particle(this.x, this.y, this.sparkleColor));
            }

            return false;
        }

        draw() {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            
            // Draw trailing light line
            if (this.trail.length > 1) {
                ctx.beginPath();
                ctx.moveTo(this.trail[0].x, this.trail[0].y);
                for (let i = 1; i < this.trail.length; i++) {
                    ctx.lineTo(this.trail[i].x, this.trail[i].y);
                }
                
                // Gradient trail
                const grad = ctx.createLinearGradient(
                    this.trail[0].x, this.trail[0].y,
                    this.x, this.y
                );
                grad.addColorStop(0, 'transparent');
                grad.addColorStop(1, this.sparkleColor);

                ctx.strokeStyle = grad;
                ctx.lineWidth = 2.5;
                ctx.stroke();
            }

            // Draw rocket tip glow
            ctx.beginPath();
            ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.sparkleColor;
            ctx.fill();
            
            ctx.restore();
        }
    }

    /* ==========================================================================
       FIREWORKS CONTROLLER FUNCTIONS
       ========================================================================== */

    // Create an explosion burst of particles at (x, y)
    function createExplosion(x, y) {
        const count = Math.floor(random(60, 100));
        const colorPalette = [getRandomColor(), getRandomColor(), getRandomColor()];
        
        for (let i = 0; i < count; i++) {
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            particles.push(new Particle(x, y, color));
        }
    }

    // Launch a rocket from the bottom towards a target
    function launchRocket() {
        const startX = random(width * 0.1, width * 0.9);
        const startY = height + 10;
        
        const targetX = random(width * 0.2, width * 0.8);
        const targetY = random(height * 0.1, height * 0.45); // Explode in the top 45% of screen

        rockets.push(new Rocket(startX, startY, targetX, targetY));
    }

    // Spawn multiple simultaneous rockets and explosions
    function triggerShow() {
        // 1. Instantly spawn 2 elegant explosions behind/near the card
        const rect = giftBtn.getBoundingClientRect();
        const cardX = rect.left + rect.width / 2;
        const cardY = rect.top + window.scrollY;

        // One immediate explosion around the button
        createExplosion(cardX, cardY - 50);
        
        // Ambient background explosions to balance
        setTimeout(() => {
            createExplosion(cardX - random(150, 300), cardY - random(100, 300));
        }, 150);
        setTimeout(() => {
            createExplosion(cardX + random(150, 300), cardY - random(100, 300));
        }, 300);

        // 2. Launch sequence of rockets from the bottom
        const rocketCount = Math.floor(random(4, 7));
        for (let i = 0; i < rocketCount; i++) {
            setTimeout(() => {
                launchRocket();
            }, i * random(200, 450));
        }
    }

    /* ==========================================================================
       ANIMATION LOOP
       ========================================================================== */
    function loop() {
        // Use destination-out to fade previous drawings while keeping the background transparent
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'source-over';

        // Update & Draw Rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
            const finished = rockets[i].update();
            if (finished) {
                rockets.splice(i, 1);
            } else {
                rockets[i].draw();
            }
        }

        // Update & Draw Particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const dead = particles[i].update();
            if (dead) {
                particles.splice(i, 1);
            } else {
                particles[i].draw();
            }
        }

        requestAnimationFrame(loop);
    }

    /* ==========================================================================
       MESSAGE BOARD LOGIC
       ========================================================================== */
    const messageForm = document.getElementById('message-form');
    const senderNameInput = document.getElementById('sender-name');
    const senderMessageInput = document.getElementById('sender-message');
    const formStatus = document.getElementById('form-status');
    const historyList = document.getElementById('message-history-list');

    // Dynamic endpoint helper (local Express server vs. Netlify Serverless Functions)
    const getEndpoint = () => {
        return window.location.hostname.includes('netlify.app') 
            ? '/.netlify/functions/messages' 
            : '/api/messages';
    };

    // Load past messages
    async function loadMessages() {
        try {
            const res = await fetch(getEndpoint());
            const result = await res.json();
            
            if (result.success && result.data) {
                renderMessages(result.data);
            } else {
                showNoMessages('Failed to load messages.');
            }
        } catch (err) {
            console.log('Server offline or local loading, falling back to LocalStorage:', err.message);
            showNoMessages('Messages are running in offline/standalone mode.');
            loadLocalStorageMessages();
        }
    }

    // Render message list
    function renderMessages(messages) {
        if (!messages || messages.length === 0) {
            showNoMessages('No messages yet. Be the first to leave a note!');
            return;
        }

        // Clear loading or placeholder
        historyList.innerHTML = '';
        
        // Sort messages descending by timestamp (newest first)
        const sorted = [...messages].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        sorted.forEach(msg => {
            appendMessageDOM(msg);
        });
    }

    function showNoMessages(text) {
        historyList.innerHTML = `<p class="no-messages" id="no-messages-label">${text}</p>`;
    }

    // Append single message to DOM
    function appendMessageDOM(msg) {
        // Remove no-messages label if present
        const noMsg = document.getElementById('no-messages-label');
        if (noMsg) {
            noMsg.remove();
        }

        const dateStr = new Date(msg.timestamp).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const item = document.createElement('div');
        item.className = 'message-item';
        item.innerHTML = `
            <div class="message-header">
                <span class="message-sender">${escapeHTML(msg.name)}</span>
                <span class="message-time">${dateStr}</span>
            </div>
            <p class="message-text">${escapeHTML(msg.message)}</p>
        `;
        
        // Add to top of list
        historyList.insertBefore(item, historyList.firstChild);
    }

    // Fallback for offline mode using LocalStorage
    function loadLocalStorageMessages() {
        try {
            const localData = localStorage.getItem('profile_messages') || '[]';
            const messages = JSON.parse(localData);
            renderMessages(messages);
        } catch (e) {
            console.error(e);
        }
    }

    function saveLocalStorageMessage(msg) {
        try {
            const localData = localStorage.getItem('profile_messages') || '[]';
            const messages = JSON.parse(localData);
            messages.push(msg);
            localStorage.setItem('profile_messages', JSON.stringify(messages));
        } catch (e) {
            console.error(e);
        }
    }

    // Escape HTML to prevent XSS
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Form Submit Handler
    if (messageForm) {
        messageForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = senderNameInput.value.trim();
            const message = senderMessageInput.value.trim();
            
            if (!name || !message) return;

            // Visual feedback - disable button
            const submitBtn = document.getElementById('submit-message-btn');
            const submitBtnText = submitBtn.querySelector('.btn-text');
            submitBtn.disabled = true;
            submitBtnText.textContent = 'Sending...';
            
            formStatus.textContent = '';
            formStatus.className = 'form-status';

            const payload = { name, message };

            try {
                const response = await fetch(getEndpoint(), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (result.success) {
                    // Success!
                    formStatus.textContent = 'Message sent successfully!';
                    formStatus.className = 'form-status success';
                    
                    // Add to DOM history listing
                    appendMessageDOM(result.data);
                    
                    // Reset form
                    messageForm.reset();
                    
                    // Save local copy as backup
                    saveLocalStorageMessage(result.data);

                    // Add a mini fireworks display as celebration!
                    createExplosion(window.innerWidth / 2, window.innerHeight * 0.3);
                } else {
                    throw new Error(result.error || 'Server error.');
                }
            } catch (err) {
                console.warn('API error, falling back to LocalStorage:', err);
                
                // Fallback offline mode
                const localMsg = {
                    id: Date.now().toString(),
                    name,
                    message,
                    timestamp: new Date().toISOString()
                };
                
                saveLocalStorageMessage(localMsg);
                appendMessageDOM(localMsg);
                
                formStatus.textContent = 'Message saved locally (offline mode).';
                formStatus.className = 'form-status success';
                messageForm.reset();
            } finally {
                submitBtn.disabled = false;
                submitBtnText.textContent = 'Send Message';
            }
        });
    }

    // Initial load
    loadMessages();

    // Bind Button Click
    giftBtn.addEventListener('click', () => {
        triggerShow();
    });

    // Optional: Ambient single rocket every now and then to invite interaction
    // (Only if the page is active and not crowded)
    setInterval(() => {
        if (rockets.length === 0 && particles.length < 15 && Math.random() > 0.7) {
            launchRocket();
        }
    }, 4500);

    // Start the animation loop
    requestAnimationFrame(loop);
})();
