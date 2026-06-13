const API_URL = 'https://raw.githubusercontent.com/lomsadze123/movie-api/refs/heads/main/data.json';

let allMovies = [];
let currentFilter = 'all';

const searchInput      = document.getElementById('searchInput');
const searchResults    = document.getElementById('searchResults');
const searchTitle      = document.getElementById('searchTitle');
const searchGrid       = document.getElementById('searchGrid');
const mainContent      = document.getElementById('mainContent');
const trendingSection  = document.getElementById('trendingSection');
const trendingTrack    = document.getElementById('trendingTrack');
const recommendedGrid  = document.getElementById('recommendedGrid');
const recommendedTitle = document.getElementById('recommendedTitle');
const navBtns          = document.querySelectorAll('.nav-btn');

async function fetchMovies() {
  try {
    const res  = await fetch(API_URL);
    const data = await res.json();
    allMovies  = data.map(m => ({ ...m, isBookmarked: getBookmarkState(m.title) }));
    render();
  } catch (err) {
    console.error('Failed to fetch:', err);
  }
}

function getBookmarkState(title) {
  const saved = localStorage.getItem('bookmarks');
  if (!saved) return false;
  return JSON.parse(saved).includes(title);
}

function saveBookmarks() {
  const bookmarked = allMovies.filter(m => m.isBookmarked).map(m => m.title);
  localStorage.setItem('bookmarks', JSON.stringify(bookmarked));
}

function toggleBookmark(title) {
  const movie = allMovies.find(m => m.title === title);
  if (!movie) return;
  movie.isBookmarked = !movie.isBookmarked;
  saveBookmarks();
  render();
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  if (query.length > 0) {
    renderSearch(query);
  } else {
    renderMain();
  }
}

function renderMain() {
  searchResults.hidden = true;
  mainContent.hidden   = false;

  let trending    = allMovies.filter(m => m.isTrending);
  let recommended = allMovies.filter(m => !m.isTrending);

  if (currentFilter === 'Movie') {
    trending    = trending.filter(m => m.category === 'Movie');
    recommended = recommended.filter(m => m.category === 'Movie');
    recommendedTitle.textContent = 'Movies';
    trendingSection.hidden = trending.length === 0;
  } else if (currentFilter === 'TV Series') {
    trending    = trending.filter(m => m.category === 'TV Series');
    recommended = recommended.filter(m => m.category === 'TV Series');
    recommendedTitle.textContent = 'TV Series';
    trendingSection.hidden = trending.length === 0;
  } else if (currentFilter === 'bookmarks') {
    recommended = allMovies.filter(m => m.isBookmarked);
    trending    = [];
    recommendedTitle.textContent = 'Bookmarked';
    trendingSection.hidden = true;
  } else {
    recommendedTitle.textContent = 'Recommended for you';
    trendingSection.hidden = false;
  }

  trendingTrack.innerHTML   = trending.map(m => trendingCardHTML(m)).join('');
  recommendedGrid.innerHTML = recommended.length
    ? recommended.map(m => cardHTML(m)).join('')
    : `<div class="empty-state">Nothing here yet.</div>`;

  attachCardEvents();
}

function renderSearch(query) {
  searchResults.hidden = false;
  trendingSection.hidden = true;
  document.getElementById('recommendedSection').hidden = true;

  let results = allMovies.filter(m => m.title.toLowerCase().includes(query));
  if (currentFilter === 'Movie')     results = results.filter(m => m.category === 'Movie');
  if (currentFilter === 'TV Series') results = results.filter(m => m.category === 'TV Series');
  if (currentFilter === 'bookmarks') results = results.filter(m => m.isBookmarked);

  searchTitle.textContent = `Found ${results.length} result${results.length !== 1 ? 's' : ''} for '${searchInput.value.trim()}'`;
  searchGrid.innerHTML = results.length
    ? results.map(m => cardHTML(m)).join('')
    : `<div class="empty-state">No matches found.</div>`;

  attachCardEvents();
}

function escHtml(str) {
  return String(str).replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])
  );
}

function categoryIcon(cat) {
  if (cat === 'Movie') {
    return `<svg width="12" height="12" viewBox="0 0 20 20" fill="none"><path d="M19.498 3h-18.996C.224 3 0 3.246 0 3.55v12.9c0 .304.224.55.502.55h18.996c.278 0 .502-.246.502-.55V3.55C20 3.246 19.776 3 19.498 3zM3 7.5v-1h2v1H3zm0 3v-1h2v1H3zm0 3v-1h2v1H3zm14-3v1h-2v-1h2zm0-3v1h-2v-1h2zm-7 6c-2.209 0-4-1.791-4-4s1.791-4 4-4 4 1.791 4 4-1.791 4-4 4zm5 3v-1h2v1h-2zm0-9v1h-2v-1h2z" fill="currentColor"/></svg>`;
  }
  return `<svg width="12" height="12" viewBox="0 0 20 20" fill="none"><path d="M20 4.481H9.08l2.7-3.278L10.22 0 7 3.909 3.78.029 2.22 1.203l2.7 3.278H0V20h20V4.481zm-8 13.58H4V6.42h8v11.64zm5 0h-2v-9.64h2v9.64z" fill="currentColor"/></svg>`;
}

function bookmarkIcon(isBookmarked) {
  return `<svg width="11" height="14" viewBox="0 0 17 20" fill="none"><path d="M15.387 0H1.613C.722 0 0 .747 0 1.667v18.333l8.5-3.333 8.5 3.333V1.667C17 .747 16.278 0 15.387 0z" ${isBookmarked ? 'fill="white"' : 'stroke="white" stroke-width="1.5"'}/></svg>`;
}

function playBtnHTML() {
  return `<div class="play-overlay">
    <div class="play-btn">
      <svg width="22" height="22" viewBox="0 0 30 30" fill="none">
        <circle cx="15" cy="15" r="15" fill="rgba(255,255,255,0.2)"/>
        <path d="M11 9l12 6-12 6V9z" fill="white"/>
      </svg>
      Play
    </div>
  </div>`;
}

function trendingCardHTML(movie) {
  const img = movie.thumbnail?.regular?.large || movie.thumbnail?.regular?.medium;
  return `<div class="trending-card" data-title="${escHtml(movie.title)}">
    <img src="${img}" alt="${escHtml(movie.title)}" loading="lazy" />
    ${playBtnHTML()}
    <button class="bookmark-btn ${movie.isBookmarked ? 'bookmarked' : ''}" data-bookmark="${escHtml(movie.title)}">
      ${bookmarkIcon(movie.isBookmarked)}
    </button>
    <div class="trending-meta">
      <div class="meta-row">
        <span>${movie.year}</span>
        <span class="dot"></span>
        <span class="cat-icon">${categoryIcon(movie.category)} ${movie.category}</span>
        <span class="dot"></span>
        <span>${movie.rating}</span>
      </div>
      <div class="title">${escHtml(movie.title)}</div>
    </div>
  </div>`;
}

function cardHTML(movie) {
  const img = movie.thumbnail?.regular?.medium || movie.thumbnail?.regular?.small;
  return `<div class="card" data-title="${escHtml(movie.title)}">
    <div class="card-thumb">
      <img src="${img}" alt="${escHtml(movie.title)}" loading="lazy" />
      ${playBtnHTML()}
      <button class="bookmark-btn ${movie.isBookmarked ? 'bookmarked' : ''}" data-bookmark="${escHtml(movie.title)}">
        ${bookmarkIcon(movie.isBookmarked)}
      </button>
    </div>
    <div class="card-info">
      <div class="card-meta">
        <span>${movie.year}</span>
        <span class="dot"></span>
        <span class="cat-icon">${categoryIcon(movie.category)} ${movie.category}</span>
        <span class="dot"></span>
        <span>${movie.rating}</span>
      </div>
      <div class="card-title">${escHtml(movie.title)}</div>
    </div>
  </div>`;
}

function attachCardEvents() {
  document.querySelectorAll('.bookmark-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      toggleBookmark(btn.dataset.bookmark);
    });
  });
}

searchInput.addEventListener('input', () => {
  if (searchInput.value.trim() === '') {
    searchResults.hidden = true;
    document.getElementById('recommendedSection').hidden = false;
  }
  render();
});

navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    navBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    searchInput.value = '';
    searchResults.hidden = true;
    document.getElementById('recommendedSection').hidden = false;
    render();
  });
});

fetchMovies();