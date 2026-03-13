// Background 3D network canvas
(function(){
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpi = window.devicePixelRatio || 1;
  const particles = [];
  const NUM = 70;
  const DEPTH = 1200;
  const FOV = 800;
  let mouseX = 0, mouseY = 0;

  function resize(){
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpi);
    canvas.height = Math.floor(h * dpi);
    ctx.setTransform(dpi,0,0,dpi,0,0);
  }

  function rand(min, max){ return Math.random()*(max-min)+min; }

  function init(){
    for(let i=0;i<NUM;i++){
      particles[i] = {
        x: rand(-w/2, w/2),
        y: rand(-h/2, h/2),
        z: rand(0, DEPTH),
        vx: rand(-0.2,0.2),
        vy: rand(-0.2,0.2),
        vz: rand(-0.5, -0.1)
      };
    }
  }

  function project(p){
    const scale = FOV / (FOV + p.z);
    return {
      x: (p.x * scale) + w/2 + (mouseX * 0.15),
      y: (p.y * scale) + h/2 + (mouseY * 0.15),
      s: scale
    };
  }

  function step(){
    ctx.clearRect(0,0,w,h);

    // draw lines
    for(let i=0;i<NUM;i++){
      const a = particles[i];
      a.x += a.vx * (1 + a.z/DEPTH);
      a.y += a.vy * (1 + a.z/DEPTH);
      a.z += a.vz;
      if (a.z < -FOV/2) a.z = DEPTH;
      if (a.z > DEPTH) a.z = 0;
    }

    // draw connections
    for(let i=0;i<NUM;i++){
      const pa = project(particles[i]);
      for(let j=i+1;j<NUM;j++){
        const pb = project(particles[j]);
        const dx = pa.x - pb.x;
        const dy = pa.y - pb.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 140) {
          const alpha = 1 - (dist / 140);
          ctx.strokeStyle = `rgba(140,200,255,${0.08 * alpha})`;
          ctx.lineWidth = 1 * (pa.s + pb.s) * 0.6;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
      }
    }

    // draw nodes on top
    for(let i=0;i<NUM;i++){
      const p = particles[i];
      const pr = project(p);
      const r = Math.max(0.6, pr.s * 4);
      const grad = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, r*3);
      grad.addColorStop(0, 'rgba(180,230,255,0.95)');
      grad.addColorStop(0.4, 'rgba(100,180,255,0.6)');
      grad.addColorStop(1, 'rgba(30,60,120,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, r, 0, Math.PI*2);
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  function onMove(e){
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) - w/2;
    mouseY = (e.clientY - rect.top) - h/2;
  }

  window.addEventListener('resize', () => { resize(); init(); });
  window.addEventListener('mousemove', onMove);
  // touch
  window.addEventListener('touchmove', (ev)=>{
    if (ev.touches && ev.touches[0]) onMove(ev.touches[0]);
  }, {passive:true});

  resize(); init(); step();
})();
