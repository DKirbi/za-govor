(() => {
  const stage = document.querySelector('.title-stage');
  const painting = stage.querySelector('.painting');
  const canvas = painting.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const image = new Image();
  const pointer = { x: 0, target: 0 };
  const ripples = [];
  // Match the CSS loops. Integer harmonics keep both position and velocity continuous.
  const loopSeconds = 24;
  let animation = 0;
  let lastFrame = 0;

  // The paths sit inside the painted banks and behind the three silhouettes.
  const water = new Path2D([
    'M 0 .650 L .058 .651 L .057 .725 L 0 .724 Z',
    'M .118 .651 L .299 .653 L .312 .659 L .441 .660 L .432 .710',
    'L .430 .753 L .321 .753 L .221 .736 L .119 .733 Z',
    'M .437 .638 L .576 .639 L .575 .661 L .574 .718 L .558 .722',
    'L .553 .707 L .443 .707 L .435 .730 Z',
    'M .578 .644 L .766 .646 L .765 .735 L .697 .738 L .58 .732 Z',
    'M .968 .654 L 1 .654 L 1 .711 L .968 .720 Z'
  ].join(' '));

  const clouds = [
    { x: .145, y: .337, width: .206, height: .068, drift: .016, phase: 0 },
    { x: .641, y: .297, width: .16, height: .057, drift: .012, phase: 1.2 },
    { x: .741, y: .209, width: .226, height: .078, drift: .018, phase: 2 },
    { x: .862, y: .318, width: .135, height: .06, drift: .009, phase: .7 }
  ].map(cloud => {
    const surface = document.createElement('canvas');
    surface.width = Math.round(cloud.width * 1200);
    surface.height = Math.round(cloud.height * 440);
    const brush = surface.getContext('2d');
    const { width, height } = surface;
    const mask = document.createElement('canvas');
    mask.width = width;
    mask.height = height;
    const maskBrush = mask.getContext('2d');

    // Feather the edges of each patch so the moving brushwork blends into the still sky.
    const feather = (right, bottom, margin) => {
      const gradient = maskBrush.createLinearGradient(0, 0, right, bottom);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(margin, 'black');
      gradient.addColorStop(1 - margin, 'black');
      gradient.addColorStop(1, 'transparent');
      maskBrush.fillStyle = gradient;
      maskBrush.fillRect(0, 0, width, height);
    };
    feather(width, 0, .13);
    maskBrush.globalCompositeOperation = 'destination-in';
    feather(0, height, .24);
    return { ...cloud, surface, brush, mask };
  });

  // Broad painted reflections move independently, with the brightest marks below the sunset.
  const glints = [
    [.164, .665, .078], [.225, .688, .049], [.245, .657, .075],
    [.388, .699, .024], [.390, .715, .024], [.448, .650, .061],
    [.482, .665, .095], [.512, .685, .071], [.543, .699, .045],
    [.609, .671, .068], [.645, .693, .081], [.686, .662, .053], [.73, .708, .051]
  ];

  function drawClouds(angle, width, height) {
    for (const { x, y, width: span, height: depth, drift, phase, surface, brush, mask } of clouds) {
      const shift = Math.sin(angle + phase) * drift + pointer.x * .006;
      const sourceY = y + Math.sin(angle + phase + .6) * .0016;
      brush.globalCompositeOperation = 'copy';
      brush.drawImage(image, (x + shift) * image.width, sourceY * image.height,
        span * image.width, depth * image.height, 0, 0, surface.width, surface.height);
      brush.globalCompositeOperation = 'destination-in';
      brush.drawImage(mask, 0, 0);
      context.drawImage(surface, x * width, y * height, span * width, depth * height);
    }
  }

  function drawWater(angle, time, width, height) {
    context.save();
    context.scale(width, height);
    context.clip(water);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = .78;
    const rowHeight = Math.max(2, Math.round(height / 160));
    for (let row = Math.ceil(height * .63); row < height * .755; row += rowHeight) {
      const depth = row / height;
      const wave = Math.sin(angle * 8 + depth * 160) * 2.6 + Math.sin(angle * 5 - depth * 240) * 1.5;
      const shift = wave + pointer.x * 2;
      const lift = Math.sin(angle * 7 + depth * 115) * 1.1;
      context.drawImage(image, 0, (row + lift) * image.height / height,
        image.width, rowHeight * image.height / height, shift, row, width, rowHeight);
    }

    context.globalAlpha = 1;
    for (const [x, y, span] of glints) {
      const pulse = .07 + .24 * (.5 + .5 * Math.sin(angle * 9 + x * 41 + y * 82)) ** 2;
      const center = (x + Math.sin(angle * 5 + y * 70) * .004 + pointer.x * .004) * width;
      const half = span * width / 2;
      const light = context.createLinearGradient(center - half, 0, center + half, 0);
      light.addColorStop(0, 'transparent');
      light.addColorStop(.47, `rgba(255, 195, 137, ${pulse})`);
      light.addColorStop(1, 'transparent');
      context.fillStyle = light;
      context.fillRect(center - half, y * height, 2 * half, Math.max(1, height / 390));
    }

    // The clipping path also keeps a tap ripple off the bank, island and travellers.
    for (const ripple of ripples) {
      const age = time - ripple.start;
      for (const delay of [0, .28]) {
        const progress = (age - delay) / 1.5;
        if (progress < 0 || progress >= 1) continue;
        const radius = (3 + 41 * progress) * width / 1050;
        context.beginPath();
        context.ellipse(ripple.x * width, ripple.y * height, radius, radius * .21, 0, 0, 2 * Math.PI);
        context.strokeStyle = `rgba(251, 198, 155, ${.48 * (1 - progress)})`;
        context.lineWidth = Math.max(1, height / 360);
        context.stroke();
      }
    }
    context.restore();
  }

  function paint(now) {
    animation = requestAnimationFrame(paint);
    if (now - lastFrame < 32) return;
    lastFrame = now;
    const time = now / 1000;
    const angle = 2 * Math.PI * time / loopSeconds;
    const { width, height } = canvas;
    pointer.x += (pointer.target - pointer.x) * .09;
    while (ripples.length && ripples[0].start + 1.8 < time) ripples.shift();
    context.clearRect(0, 0, width, height);
    drawClouds(angle, width, height);
    drawWater(angle, time, width, height);
  }

  function resize() {
    const scale = Math.min(devicePixelRatio, 1600 / painting.clientWidth);
    canvas.width = Math.round(painting.clientWidth * scale);
    canvas.height = Math.round(painting.clientHeight * scale);
  }

  function updateMotion() {
    cancelAnimationFrame(animation);
    canvas.hidden = reducedMotion.matches;
    ripples.length = 0;
    if (!reducedMotion.matches) animation = requestAnimationFrame(paint);
  }

  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const bounds = stage.getBoundingClientRect();
    pointer.target = 2 * (event.clientX - bounds.left) / bounds.width - 1;
  });
  stage.addEventListener('pointerleave', () => { pointer.target = 0; });
  stage.addEventListener('click', event => {
    if (canvas.hidden || event.detail === 0) return;
    const bounds = painting.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    if (!context.isPointInPath(water, x, y)) return;
    ripples.push({ x, y, start: performance.now() / 1000 });
    if (ripples.length > 4) ripples.shift();
  });

  image.onload = () => {
    new ResizeObserver(resize).observe(painting);
    reducedMotion.addEventListener('change', updateMotion);
    resize();
    updateMotion();
  };
  image.src = 'landscape.webp';
})();
