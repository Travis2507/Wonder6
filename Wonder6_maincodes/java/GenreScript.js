// 1. Movie Catalog Data (replace poster paths with your files in ../Photos/)
const allMovies = [
  { title: "The Hunger Games: Sunrise on the Reaping", year: 2026, genre: "Sci-Fi", poster: "../Photos/TheHungergames.jpg" },
  { title: "Parasite", year: 2019, genre: "Thriller", poster: "../Photos/Parasite.jpg" },
  { title: "12 Angry Men", year: 1957, genre: "Drama", poster: "../Photos/12angrymen.jpg" },
  { title: "Spider-Man: Across the Spider-Verse", year: 2023, genre: "Animation", poster: "../Photos/spiderverse.jpg" },
  { title: "Godzilla Minus One", year: 2023, genre: "Action", poster: "../Photos/godzilla.jpg" },
  { title: "Past Lives", year: 2023, genre: "Drama", poster: "../Photos/pastlives.jpg" }
];

// 2. Function to display a list of movies on the page
function displayGenreMovies(movieList) {
  const grid = document.getElementById("genre-movie-grid");
  if (!grid) return;

  grid.innerHTML = movieList.map(movie => `
    <div class="movie-card">
      <img src="${movie.poster}" alt="${movie.title}">
      <div class="movie-info">
        <div class="movie-title">${movie.title}</div>
        <small>${movie.year}</small><br>
        <span class="genre-badge">${movie.genre}</span>
      </div>
    </div>
  `).join("");
}

// 3. Function triggered when a user clicks a genre button
function filterByGenre(selectedGenre, clickedButton) {
  // Highlight the clicked button
  document.querySelectorAll(".genre-btn").forEach(btn => btn.classList.remove("active"));
  if (clickedButton) clickedButton.classList.add("active");

  // Filter the array: show all movies if 'All' is picked, otherwise match the genre
  const filtered = selectedGenre === "All"
    ? allMovies
    : allMovies.filter(movie => movie.genre === selectedGenre);

  // Update the heading counter and re-render the movie cards
  document.getElementById("genre-heading").textContent =
  `Showing: ${selectedGenre} Movies (${filtered.length})`;

  displayGenreMovies(filtered);
}

// 4. Load all movies automatically when the page opens
displayGenreMovies(allMovies);
