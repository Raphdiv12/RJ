document.addEventListener('DOMContentLoaded', () => {
    // Custom Cursor Logic
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');

    // Check if device has fine pointer (mouse) before enabling custom cursor logic
    if (window.matchMedia("(pointer: fine)").matches) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            // Dot follows immediately
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // Outline follows with slight delay (handled via CSS transition, just update pos)
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });

        // Add hover effects for clickable elements
        const clickables = document.querySelectorAll('a, button, .music-toggle');
        clickables.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });

        // Magnetic Buttons
        const magnets = document.querySelectorAll('.btn-gold, .music-toggle, .btn-reveal');
        magnets.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0, 0)';
            });
        });
    }

    // Scroll Reveal
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal, .fade-in-up').forEach(el => {
        observer.observe(el);
    });

    // Smooth Scroll for Hero Button
    document.getElementById('scroll-cta').addEventListener('click', () => {
        document.getElementById('message').scrollIntoView({ behavior: 'smooth' });
    });

    // Audio Toggle
    const musicToggle = document.getElementById('music-toggle');
    const audio = document.getElementById('bg-music');
    let isPlaying = false;

    musicToggle.addEventListener('click', () => {
        if (isPlaying) {
            audio.pause();
            musicToggle.style.opacity = '0.5';
        } else {
            audio.play().catch(e => {
                console.log("Audio play failed (interaction needed first)", e);
                // Prompt user or handle gracefully
            });
            musicToggle.style.opacity = '1';
        }
        isPlaying = !isPlaying;
    });

    // Proposal Interaction Flow
    const revealBtn = document.getElementById('reveal-btn');
    const proposalContent = document.getElementById('proposal-content');
    const proposalText = document.getElementById('proposal-text');
    const proposalActions = document.getElementById('proposal-actions');
    const yesBtn = document.getElementById('yes-btn');

    if (revealBtn) {
        revealBtn.addEventListener('click', () => {
            revealBtn.style.display = 'none';
            proposalContent.classList.remove('hidden');

            // Step 2: The Question (after delay)
            setTimeout(() => {
                proposalText.style.opacity = '0'; // Fade out
                setTimeout(() => {
                    proposalText.textContent = "Will you be my Valentine, Princess?";
                    proposalText.style.opacity = '1'; // Fade in

                    // Show actions after text update
                    setTimeout(() => {
                        proposalActions.classList.remove('hidden');
                        proposalActions.classList.add('fade-in-up');
                    }, 1000);
                }, 500);
            }, 3000); // 3 seconds reading time
        });

        yesBtn.addEventListener('click', () => {
            // Success State
            proposalText.innerHTML = "Expected,<br>I love you so much bae ❤️";
            proposalActions.style.display = 'none';
            startParticles();

            // Expand glow or some effect
            document.querySelector('.proposal-container').style.boxShadow = "0 0 80px var(--color-secondary)";
            document.querySelector('.proposal-container').style.borderColor = "var(--color-primary)";
        });
    }
});

// Particle System
function startParticles() {
    const canvas = document.createElement('canvas');
    canvas.id = 'particle-canvas';
    const container = document.getElementById('particles');
    // Clear previous if any
    container.innerHTML = '';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 100;

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + Math.random() * 100; // Start below screen
            this.vx = (Math.random() - 0.5) * 1;
            this.vy = -Math.random() * 2 - 1; // Move up
            this.size = Math.random() * 3;
            // Gold and Pink mix
            this.color = Math.random() > 0.5
                ? `rgba(241, 229, 172, ${Math.random() * 0.8})`
                : `rgba(250, 218, 221, ${Math.random() * 0.8})`;
            this.life = 200;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.life--;
            this.size *= 0.99; // Shrink
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function init() {
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Add new particles occasionally
        if (particles.length < 200 && Math.random() < 0.2) {
            particles.push(new Particle());
        }

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            // Remove dead particles
            if (particles[i].life <= 0 || particles[i].size <= 0.1) {
                particles.splice(i, 1);
                i--;
            }
        }

        if (particles.length > 0) {
            requestAnimationFrame(animate);
        }
    }

    init();
    animate();

    // Resize handler
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}
