const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const visibleVideos = new Set();
const viewer = document.querySelector(".media-viewer");
const player = viewer.querySelector("video");
const image = viewer.querySelector("img");
const stage = viewer.querySelector(".viewer-stage");
const zoom = viewer.querySelector(".viewer-zoom");
const download = viewer.querySelector(".viewer-download");
let sourceVideo;

function updatePlayback(video) {
  if (visibleVideos.has(video) && !viewer.open && !reducedMotion.matches && !document.hidden) {
    video.play().catch(() => {
      // The enlarged player provides manual controls when autoplay is blocked.
    });
  } else {
    video.pause();
  }
}

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) visibleVideos.add(target);
    else visibleVideos.delete(target);
    updatePlayback(target);
  }
});

document.querySelectorAll(".video-grid video").forEach(video => observer.observe(video));
document.addEventListener("visibilitychange", () => visibleVideos.forEach(updatePlayback));
reducedMotion.addEventListener("change", () => visibleVideos.forEach(updatePlayback));

document.querySelectorAll(".media-preview").forEach(link => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    sourceVideo = link.querySelector("video");
    const title = link.closest(".task-group")?.querySelector("h4")
      || link.closest("figure")?.querySelector("figcaption")
      || document.getElementById("framework-title");
    document.getElementById("viewer-title").textContent = title.textContent;
    download.href = link.href;
    player.hidden = !sourceVideo;
    image.hidden = Boolean(sourceVideo);
    zoom.hidden = Boolean(sourceVideo);
    viewer.showModal();
    visibleVideos.forEach(updatePlayback);
    if (sourceVideo) {
      player.src = link.href;
      player.currentTime = sourceVideo.currentTime;
      player.setAttribute("aria-label", title.textContent);
      player.play().catch(() => {}); // Native play controls remain available.
    } else {
      image.alt = link.querySelector("img").alt;
      image.src = link.href;
    }
  });
});

function toggleZoom() {
  const enlarged = stage.classList.toggle("is-zoomed");
  zoom.textContent = enlarged ? "Fit image" : "Zoom in";
}
zoom.addEventListener("click", toggleZoom);
image.addEventListener("click", toggleZoom);
viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => {
  if (sourceVideo) {
    player.pause();
    if (player.readyState >= HTMLMediaElement.HAVE_METADATA) sourceVideo.currentTime = player.currentTime;
    player.removeAttribute("src");
    player.load();
    sourceVideo = null;
  } else {
    image.removeAttribute("src");
    stage.classList.remove("is-zoomed");
    zoom.textContent = "Zoom in";
    stage.scrollTo(0, 0);
  }
  visibleVideos.forEach(updatePlayback);
});
