const surface = document.querySelector("#sketch-surface");
const hint = document.querySelector("#sketch-hint");
const addButton = document.querySelector("#add-color");
const clearButton = document.querySelector("#clear-colors");

if (typeof window.p5 !== "function") {
  hint.textContent = "描画ライブラリを読み込めませんでした。";
} else {
  new window.p5((p) => {
    const palette = ["#b8f7c4", "#6bdabc", "#f4df9a", "#ffae82", "#f68b86"];
    const maxCircles = 480;
    const circles = [];
    let previousPoint;

    function addCircles(x, y, speed) {
      const spread = p.map(speed, 0, 1, 5, 21);
      const colorIndex = Math.round(speed * (palette.length - 1));

      for (let index = 0; index < 4; index += 1) {
        const offset = index % 2;
        const color = p.color(palette[(colorIndex + offset) % palette.length]);
        color.setAlpha(p.random(85, 175));
        circles.push({
          x: (x + p.random(-spread, spread)) / p.width,
          y: (y + p.random(-spread, spread)) / p.height,
          size: p.random(4, 10 + speed * 23),
          color,
        });
      }

      if (circles.length > maxCircles) {
        circles.splice(0, circles.length - maxCircles);
      }
    }

    function drawFromPointer(event) {
      const bounds = surface.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      let speed = 0;

      if (previousPoint?.pointerId === event.pointerId) {
        const distance = Math.hypot(x - previousPoint.x, y - previousPoint.y);
        if (distance < 2) return;
        const elapsed = Math.max(8, event.timeStamp - previousPoint.time);
        speed = p.constrain(distance / elapsed / 1.5, 0, 1);
      }

      previousPoint = { x, y, time: event.timeStamp, pointerId: event.pointerId };
      addCircles(x, y, speed);
      p.redraw();
    }

    function seedDrawing() {
      for (let index = 0; index < 80; index += 1) {
        const progress = index / 79;
        const phase = progress * Math.PI * 2.2;
        const x = p.width * (0.12 + progress * 0.76);
        const y = p.height * (0.50 + Math.sin(phase) * 0.23);
        addCircles(x, y, progress * 0.85);
      }
    }

    p.setup = () => {
      const canvas = p.createCanvas(surface.clientWidth, surface.clientHeight);
      canvas.parent(surface);
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.noLoop();
      p.noStroke();
      seedDrawing();

      canvas.elt.addEventListener("pointerdown", drawFromPointer);
      canvas.elt.addEventListener("pointermove", drawFromPointer);
      for (const event of ["pointerleave", "pointerup", "pointercancel"]) {
        canvas.elt.addEventListener(event, () => { previousPoint = undefined; });
      }

      addButton.disabled = false;
      clearButton.disabled = false;
      addButton.addEventListener("click", () => {
        const x = p.random(p.width * 0.15, p.width * 0.85);
        const y = p.random(p.height * 0.15, p.height * 0.85);
        const speed = p.random();
        for (let index = 0; index < 6; index += 1) addCircles(x, y, speed);
        p.redraw();
      });
      clearButton.addEventListener("click", () => {
        circles.length = 0;
        previousPoint = undefined;
        p.redraw();
      });
    };

    p.draw = () => {
      p.background("#102b25");
      p.fill("#29483e");
      for (let y = 13; y < p.height; y += 24) {
        for (let x = 13; x < p.width; x += 24) p.circle(x, y, 2);
      }

      for (const mark of circles) {
        p.fill(mark.color);
        p.circle(mark.x * p.width, mark.y * p.height, mark.size);
      }
    };

    p.windowResized = () => {
      previousPoint = undefined;
      p.resizeCanvas(surface.clientWidth, surface.clientHeight);
    };
  }, surface);
}
