
const STORAGE_KEY = 'reellog-watchlist-v1';

const tabs = [...document.querySelectorAll('.tab')];
const viewport = document.getElementById('panelsViewport');
const dialog = document.getElementById('movieDialog');
const form = document.getElementById('movieForm');
const searchInput = document.getElementById('searchInput');

let searchTerm = '';
let filterFinishedFirst = false;

function loadMovies() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

let movies = loadMovies();

function saveMovies() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function filteredMovies(list) {
  const matching = list.filter(movie =>
    movie.title.toLowerCase().includes(searchTerm)
  );

  if (filterFinishedFirst) {
    matching.sort((a, b) =>
      (a.status === 'finished' ? -1 : 1)
    );
  }

  return matching;
}

function cardHTML(movie) {
  const title = escapeHTML(movie.title);

  const poster = movie.poster
    ? `<img src="${escapeHTML(movie.poster)}"
        alt="Poster for ${title}" loading="lazy"
        onerror="this.style.display='none'">`
    : `<div class="poster-placeholder">${title}</div>`;

  return `
    <article class="movie-card" data-id="${movie.id}">
      <div class="poster">
        ${poster}
        <div class="card-actions">
          <button class="icon-button toggle-status" type="button">
            ${movie.status === 'finished' ? '↶' : '✓'}
          </button>
          <button class="icon-button delete-movie" type="button">
            ×
          </button>
        </div>
      </div>

        <h3 class="movie-title" title="${title}">
        ${title}</h3>

        <div class="movie-meta">
        ${movie.year || 'Year not specified'}
        </div>

        <div class="movie-meta">
         ${movie.status === 'finished' ? 'Watched' : 'In your queue'}
        </div>
      <span class="status-pill">
        ${movie.status === 'finished' ? 'Finished' : 'Up next'}
      </span>
    </article>
  `;
}

function renderGrid(id, list, emptyTitle, emptyText) {
  const grid = document.getElementById(id);
  const items = filteredMovies(list);

  grid.innerHTML = items.length
    ? items.map(cardHTML).join('')
    : `<div class="empty-state">
        <strong>${emptyTitle}</strong>
        <p>${searchTerm ? 'Try another search term.' : emptyText}</p>
      </div>`;
}

function render() {
  const upNext = movies.filter(m => m.status === 'up-next');
  const finished = movies.filter(m => m.status === 'finished');

  document.getElementById('totalCount').textContent =
    `${movies.length} films`;

  document.getElementById('allCount').textContent = movies.length;
  document.getElementById('upNextCount').textContent = upNext.length;
  document.getElementById('finishedCount').textContent = finished.length;

  renderGrid(
    'allGrid', movies,
    'Your watchlist is waiting',
    'Add a film to start your collection.'
  );

  renderGrid(
    'upNextGrid', upNext,
    'Nothing queued up yet',
    'Films waiting to be watched appear here.'
  );

  renderGrid(
    'finishedGrid', finished,
    'No finished films yet',
    'Mark a film as finished to save it here.'
  );
}

function selectTab(tabName, shouldScroll = true) {
  tabs.forEach(tab => {
    const selected = tab.dataset.tab === tabName;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
  });

  if (shouldScroll) {
    const target = document.getElementById(`panel-${tabName}`);

    viewport.scrollTo({
      left: target.offsetLeft - viewport.offsetLeft,
      behavior: 'smooth'
    });
  }
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    selectTab(tab.dataset.tab);
  });
});

let scrollTimer;

viewport.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);

  scrollTimer = setTimeout(() => {
    const index = Math.round(
      viewport.scrollLeft / viewport.clientWidth
    );

    const tab = ['all', 'up-next', 'finished'][
      Math.max(0, Math.min(2, index))
    ];

    selectTab(tab, false);
  }, 70);
});

function openDialog() {
  form.reset();
  dialog.showModal();
  document.getElementById('movieTitle').focus();
}

document.getElementById('openAddButton')
  .addEventListener('click', openDialog);

document.getElementById('mobileAddButton')
  .addEventListener('click', openDialog);

document.getElementById('closeDialogButton')
  .addEventListener('click', () => dialog.close());

form.addEventListener('submit', event => {
  event.preventDefault();

  const title = document.getElementById('movieTitle').value.trim();
  const poster = document.getElementById('posterUrl').value.trim();
  const year = document.getElementById('movieYear').value;
  const status = document.getElementById('movieStatus').value;

  if (!title) return;

  movies.unshift({
    id: crypto.randomUUID
      ? crypto.randomUUID()
      : String(Date.now()),
    title,
    poster,
    year,
    status,
    createdAt: Date.now()
  });

  saveMovies();
  render();
  dialog.close();

  selectTab(status === 'finished' ? 'finished' : 'up-next');
});

document.addEventListener('click', event => {
  const card = event.target.closest('.movie-card');
  if (!card) return;

  const id = card.dataset.id;

  if (event.target.closest('.toggle-status')) {
    const movie = movies.find(item => item.id === id);

    if (movie) {
      movie.status =
        movie.status === 'finished' ? 'up-next' : 'finished';
    }

    saveMovies();
    render();
  }

  if (event.target.closest('.delete-movie')) {
    movies = movies.filter(item => item.id !== id);
    saveMovies();
    render();
  }
});

searchInput.addEventListener('input', event => {
  searchTerm = event.target.value.trim().toLowerCase();
  render();
});

document.getElementById('filterButton')
  .addEventListener('click', event => {
    filterFinishedFirst = !filterFinishedFirst;

    event.currentTarget.setAttribute(
      'aria-pressed',
      String(filterFinishedFirst)
    );

    render();
  });

render();