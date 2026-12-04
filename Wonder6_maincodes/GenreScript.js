// 1. Movie Catalog Data
const allMovies = [
  { id: "hungergames", title: "The Hunger Games: Sunrise on the Reaping", year: 2026, genre: "Sci-Fi", poster: "../Photos/TheHungerGames.jpg", defaultRating: 5 },
  { id: "parasite", title: "Parasite", year: 2019, genre: "Thriller", poster: "../Photos/Parasite.jpg", defaultRating: 5 },
  { id: "12angrymen", title: "12 Angry Men", year: 1957, genre: "Drama", poster: "../Photos/12angryman.jpg", defaultRating: 5 },
  { id: "spiderverse", title: "Spider-Man: Across the Spider-Verse", year: 2023, genre: "Animation", poster: "../Photos/Spiderman.jpg", defaultRating: 5 },
  { id: "godzilla", title: "Godzilla Minus One", year: 2023, genre: "Action", poster: "../Photos/godzilla.jpg", defaultRating: 4 },
  { id: "pastlives", title: "Past Lives", year: 2023, genre: "Drama", poster: "../Photos/PastLives.jpg", defaultRating: 4 }
];

// 2. Read saved rating & review count from localStorage
function getMovieStats(movie) {
  const saved = JSON.parse(localStorage.getItem(`wonder6_reviews_${movie.id}`));
  return {
    rating: saved ? saved.rating : movie.defaultRating,
    reviewCount: saved ? saved.reviews.length : 0
  };
}

// 3. Function to display a list of movies on the page
function displayGenreMovies(movieList) {
  const grid = document.getElementById("genre-movie-grid");
  if (!grid) return;

  grid.innerHTML = movieList.map((movie) => {
    const stats = getMovieStats(movie);
    return `
      <div class="movie-card" onclick="window.location.href='MovieRateandReview.html?movie=${movie.id}'" style="cursor: pointer;">
        <img src="${movie.poster}" alt="${movie.title}">
        <div class="movie-info">
          <div class="movie-title">${movie.title}</div>
          <small>${movie.year} &bull; <span style="color:#f5a623;">&#9733; ${stats.rating}/5</span> (${stats.reviewCount})</small><br>
          <span class="genre-badge">${movie.genre}</span>
          <a href="MovieRateandReview.html?movie=${movie.id}" class="rate-link" onclick="event.stopPropagation()">Rate &amp; Review</a>
        </div>
      </div>
    `;
  }).join("");
}

// 4. Function triggered when a user clicks a genre button
function filterByGenre(selectedGenre, clickedButton) {
  document.querySelectorAll(".genre-btn").forEach(btn => btn.classList.remove("active"));
  if (clickedButton) clickedButton.classList.add("active");

  const filtered = selectedGenre === "All"
    ? allMovies
    : allMovies.filter(movie => movie.genre === selectedGenre);

  const heading = document.getElementById("genre-heading");
  if (heading) {
    heading.textContent = `Showing: ${selectedGenre} Movies (${filtered.length})`;
  }

  displayGenreMovies(filtered);
}

// 5. Load all movies automatically when the page opens
document.addEventListener("DOMContentLoaded", () => {
  displayGenreMovies(allMovies);
});
