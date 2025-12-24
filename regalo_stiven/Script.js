const canvas = document.getElementById('canvasAnimacion');
const ctx = canvas.getContext('2d');
const btn = document.getElementById('btn-iniciar');
const texto = document.getElementById('texto-felicitacion');
const felicitacionH1 = document.getElementById('felicitacion-text');

let fireworks = [];
let particles = [];
let flowers = [];
let animationRunning = false;

// Ajustar tamaño del canvas al contenedor
function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
}

window.addEventListener('resize', resize);
resize();

// Clase para las partículas de los fuegos artificiales
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.velocity = {
            x: (Math.random() - 0.5) * 8,
            y: (Math.random() - 0.5) * 8
        };
        this.alpha = 1;
        this.friction = 0.95;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= 0.01;
    }
}

// Dibujar Girasoles en la base
function drawSunflower(f) {
    // f: {x, y, size, scale}
    const x = f.x;
    const y = f.y;
    const scale = f.scale || 1;
    const size = f.size * scale;

    // Tallo
    ctx.save();
    ctx.strokeStyle = "green";
    ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.beginPath();
    ctx.moveTo(x, canvas.height);
    ctx.lineTo(x, y + size * 0.5);
    ctx.stroke();
    ctx.restore();

    // Pétalos - dibujados radialmente usando transformaciones
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#FFD700"; // Oro/Amarillo
    const petals = 16;
    for (let i = 0; i < petals; i++) {
        ctx.rotate((2 * Math.PI) / petals);
        ctx.beginPath();
        ctx.ellipse(size * 0.6, 0, size * 0.6, size * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // Centro (sin alterar globalAlpha)
    ctx.save();
    ctx.fillStyle = "#3B2F2F"; // Café
    ctx.beginPath();
    ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function createFirework() {
    // Priorizar azules (tonos: celeste, azul rey, marino)
    const colors = ['#00BFFF', '#1E90FF', '#0000FF', '#ADD8E6', '#FFFFFF'];
    const x = Math.random() < 0.5 ? Math.random() * canvas.width * 0.3 : Math.random() * canvas.width * 0.3 + canvas.width * 0.7;
    const y = Math.random() * canvas.height * 0.5;
    const color = colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < 40; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function animate() {
    if (!animationRunning) return;
    requestAnimationFrame(animate);
    
    // Efecto estela
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Actualizar y dibujar girasoles (crecimiento gradual)
    flowers.forEach(f => {
        if (!('scale' in f)) f.scale = 0;
        if (f.scale < 1) f.scale = Math.min(1, f.scale + 0.02);
        drawSunflower(f);
    });

    particles.forEach((p, index) => {
        if (p.alpha <= 0) {
            particles.splice(index, 1);
        } else {
            p.update();
            p.draw();
        }
    });

    if (Math.random() < 0.05) createFirework();
}

btn.addEventListener('click', () => {
    btn.classList.add('d-none');
    texto.classList.remove('d-none');
    animationRunning = true;
    // Iniciar animación
    animate();

    // Efecto máquina de escribir en el texto de felicitación
    const message = '¡Feliz vuelta al sol, Steven!';
    typeWriter(felicitacionH1, message, 60);

    // Crear girasoles poco a poco en la base
    const total = 22;
    let created = 0;
    const interval = setInterval(() => {
        const margin = 30;
        const x = margin + Math.random() * (canvas.width - margin * 2);
        const y = canvas.height - (20 + Math.random() * 40);
        const size = 14 + Math.random() * 12; // más grandes
        flowers.push({ x, y, size, scale: 0 });
        created++;
        if (created >= total) clearInterval(interval);
    }, 180);
});

// Máquina de escribir simple
function typeWriter(element, text, speed = 50, callback) {
    element.textContent = '';
    let i = 0;
    const t = setInterval(() => {
        element.textContent += text.charAt(i);
        i++;
        if (i >= text.length) {
            clearInterval(t);
            if (callback) callback();
        }
    }, speed);
}