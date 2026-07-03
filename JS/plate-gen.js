
function mulberry32(a) {
    return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = a;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

window.makePlateCanvas = function (p, seed, size) {
    size = size || 512;
    const w = size, h = size;
    const cvs = document.createElement('canvas');
    cvs.width = w; cvs.height = h;
    const ctx = cvs.getContext('2d');
    const rng = mulberry32(seed * 9999);

    ctx.clearRect(0, 0, w, h);
    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.48);
    bgGrad.addColorStop(0, `hsla(${p.hue}, 90%, 35%, 0.7)`);
    bgGrad.addColorStop(0.5, `hsla(${p.hue}, 85%, 22%, 0.4)`);
    bgGrad.addColorStop(0.85, `hsla(${p.hue}, 80%, 15%, 0.05)`);
    bgGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const c1 = `hsl(${p.hue}, 90%, 60%)`;
    const c2 = `hsl(${(p.hue + 10) % 360}, 85%, 70%)`;
    const c3 = `hsl(${(p.hue + 20) % 360}, 80%, 85%)`;
    const cx = w / 2, cy = h / 2;

    if (p.pattern === 'heart') {
        const heartPath = (scale) => {
            ctx.beginPath();
            for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.04) {
                const x = 16 * Math.pow(Math.sin(t), 3);
                const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                const px = cx + x * scale, py = cy + y * scale;
                if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
        };
        for (let g = 8; g > 0; g--) { ctx.globalAlpha = 0.08; ctx.fillStyle = c2; heartPath(11 + g); ctx.fill(); }
        ctx.globalAlpha = 0.95;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.4);
        grad.addColorStop(0, c3); grad.addColorStop(0.6, c1); grad.addColorStop(1, `hsl(${p.hue}, 90%, 35%)`);
        ctx.fillStyle = grad; heartPath(13); ctx.fill();
        ctx.globalAlpha = 0.4; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(cx - 50, cy - 40, 36, 20, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
    }

    for (let i = 0; i < 800; i++) {
        const x = rng() * w, y = rng() * h, r = rng() * 2 + 0.3;
        ctx.globalAlpha = rng() * 0.8 + 0.2; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-in';
    const alphaMask = ctx.createRadialGradient(cx, cy, w * 0.06, cx, cy, w * 0.47);
    alphaMask.addColorStop(0, 'rgba(255,255,255,1)');
    alphaMask.addColorStop(0.75, 'rgba(255,255,255,0.95)');
    alphaMask.addColorStop(0.9, 'rgba(255,255,255,0.25)');
    alphaMask.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = alphaMask; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    return cvs;
};


let player;

function onYouTubeIframeAPIReady() {
    player = new YT.Player('yt-player', {
        height: '0',
        width: '0',
        videoId: 'A46PGfMCeWU',
        playerVars: {
            autoplay: 0,
            loop: 1,
            controls: 0,
            listType: 'playlist',
            list: 'RDA46PGfMCeWU'
        },
        events: {
            onReady: () => console.log("YouTube listo")
        }
    });
}