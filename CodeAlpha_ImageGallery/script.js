// Image data: title, category and a stable image URL (picsum.photos)
const images = [
  { title: "Misty Mountains", category: "nature",  seed: "mountain" },
  { title: "Forest Trail",    category: "nature",  seed: "forest" },
  { title: "Ocean Waves",     category: "nature",  seed: "ocean" },
  { title: "City Lights",     category: "city",    seed: "citylights" },
  { title: "Old Streets",     category: "city",    seed: "street" },
  { title: "Skyline",         category: "city",    seed: "skyline" },
  { title: "Curious Fox",     category: "animals", seed: "fox" },
  { title: "Wild Horse",      category: "animals", seed: "horse" },
  { title: "Sleepy Cat",      category: "animals", seed: "kitten" },
  { title: "Workspace",       category: "tech",    seed: "laptop" },
  { title: "Circuit Board",   category: "tech",    seed: "circuit" },
  { title: "Code at Night",   category: "tech",    seed: "coding" },
].map(img => ({
  ...img,
  thumb: `https://picsum.photos/seed/${img.seed}/600/450`,
  full:  `https://picsum.photos/seed/${img.seed}/1400/1050`,
}));

const gallery   = document.getElementById("gallery");
const lightbox  = document.getElementById("lightbox");
const lbImage   = document.getElementById("lbImage");
const lbCaption = document.getElementById("lbCaption");
const lbCounter = document.getElementById("lbCounter");

let visible = [...images];   // images shown under the current filter
let current = 0;             // index inside `visible`

// Build the gallery
function render() {
  gallery.innerHTML = "";
  images.forEach((img, i) => {
    const item = document.createElement("div");
    item.className = "gallery-item";
    item.dataset.category = img.category;
    item.dataset.index = i;
    item.innerHTML = `
      <img src="${img.thumb}" alt="${img.title}" loading="lazy" />
      <div class="overlay"><span>${img.category}</span><h3>${img.title}</h3></div>`;
    item.addEventListener("click", () => openLightbox(img));
    gallery.appendChild(item);
  });
}

// Filters
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".filter-btn.active").classList.remove("active");
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    visible = images.filter(img => filter === "all" || img.category === filter);

    document.querySelectorAll(".gallery-item").forEach(item => {
      const show = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("hide", !show);
      if (show) { item.style.animation = "none"; item.offsetHeight; item.style.animation = ""; }
    });
  });
});

// Lightbox
function openLightbox(img) {
  current = visible.indexOf(img);
  showImage();
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function showImage() {
  const img = visible[current];
  lbImage.classList.add("fading");
  setTimeout(() => {
    lbImage.src = img.full;
    lbImage.alt = img.title;
    lbCaption.textContent = img.title;
    lbCounter.textContent = `${current + 1} / ${visible.length}`;
    lbImage.onload = () => lbImage.classList.remove("fading");
  }, 200);
}

function next() { current = (current + 1) % visible.length; showImage(); }
function prev() { current = (current - 1 + visible.length) % visible.length; showImage(); }

document.getElementById("lbNext").addEventListener("click", next);
document.getElementById("lbPrev").addEventListener("click", prev);
document.getElementById("lbClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });

// Keyboard navigation
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft")  prev();
  if (e.key === "Escape")     closeLightbox();
});

// Swipe support on phones
let touchX = 0;
lightbox.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; });
lightbox.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
});

render();
