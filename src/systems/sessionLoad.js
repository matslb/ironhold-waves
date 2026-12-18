// Advance from the existing frame loop. The menu gets a paint before the
// synchronous world build, then the cover stays up through the first draw.
export function createSessionLoad(panel, menu) {
  const title = panel.querySelector("strong");
  const status = panel.querySelector("span");
  let job;
  function close() {
    job = null;
    panel.hidden = true;
    menu.inert = false;
  }
  return {
    get active() { return !!job; },
    start({ destination, message, quiet, build, failed }) {
      if (job) return;
      job = { stage: "paint", build, failed };
      title.textContent = destination;
      status.textContent = message;
      panel.classList.toggle("quiet", quiet);
      menu.inert = true;
      panel.hidden = false;
    },
    advance(draw) {
      if (job.stage === "paint") {
        job.stage = "build";
        return;
      }
      try {
        if (job.stage === "build") {
          if (!job.build()) return close();
          status.textContent = "Entering the world…";
          job.stage = "draw";
          return;
        }
        draw();
        close();
        return true;
      } catch (error) {
        const { failed } = job;
        close();
        failed(error);
      }
    }
  };
}
