// Sample a trefoil's tube in its local normal plane, then project the point cloud.
(() => {
  const canvas = document.getElementById('knot');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {cos, sin, PI, hypot} = Math;
  const points = [];
  const mobile = matchMedia('(max-width: 760px)').matches;
  for (let i = 0; i < 470; i += mobile ? 2 : 1) {
    const t = 2 * PI * i / 470;
    const x = sin(t) + 2*sin(2*t), y = cos(t) - 2*cos(2*t), z = -sin(3*t);
    const dx = cos(t) + 4*cos(2*t), dy = -sin(t) + 4*sin(2*t), dz = -3*cos(3*t);
    const a = hypot(dx,dy), b = hypot(a,dz);
    for(let j = 0; j < 64; j += mobile ? 2 : 1) {
      const phase = PI*j/32 + t*2;
      const u = .59*cos(phase), v = .59*sin(phase);
      points.push([x - u*dy/a - v*dx*dz/(a*b), y + u*dx/a - v*dy*dz/(a*b), z + v*a/b, j%8 === 0]);
    }
  }
  function draw(yaw = .34) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(w*ratio), height = Math.round(h*ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    } else {
      ctx.resetTransform();
      ctx.clearRect(0,0,width,height);
    }
    ctx.setTransform(ratio,0,0,ratio,w*.5,h*.47);
    const scale = Math.min(w/7.4,h/7.3);
    const radius = Math.max(.55,scale*.0135);
    const palette = Array.from({length:64},(_,i)=>`rgba(${35+i*2},${108+i*2.33},${151+i*1.05},${.17+i*.012})`);
    for(const [x,y,z,stripe] of points) {
      const X=x*cos(yaw)+z*sin(yaw), Z=z*cos(yaw)-x*sin(yaw);
      const Y=y*.89-Z*.456, depth=Z*.89+y*.456;
      const r=radius*(stripe ? 1.36 : 1);
      ctx.fillStyle = palette[Math.max(0,Math.min(63,Math.round(25+depth*13+(stripe?12:0))))];
      ctx.fillRect((X*.94+Y*.342)*scale-r,(X*.342-Y*.94)*scale-r,2*r,2*r);
    }
  }
  draw();
  let frame;
  function schedule(angle) {
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>draw(angle));
  }
  window.addEventListener('resize',()=>schedule());
  if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    canvas.addEventListener('pointermove',e=>schedule(.34+.38*(e.offsetX/canvas.clientWidth-.5)));
    canvas.addEventListener('pointerleave',()=>schedule());
  }
})();
