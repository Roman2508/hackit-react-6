/* local storage */
const WATCHLIST_KEY = "watchlist-films"

function getWatchlist() {
  const list = JSON.parse(localStorage.getItem(WATCHLIST_KEY))
  return list ? list : []
}

function saveWatchlist(list) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list))
}

function isSaved(id) {
  return getWatchlist().includes(id)
}

function toggleWatchlist(id) {
  const list = getWatchlist()

  if (list.includes(id)) {
    const updated = list.filter((filmId) => filmId !== id)
    saveWatchlist(updated)
  } else {
    list.push(id)
    saveWatchlist(list)
  }
}

/* film card */
function createFilmCard(film) {
  const article = document.createElement("article")
  article.className = "film-card"
  article.id = film.id

  let saved = isSaved(film.id) ? "#c9a84c" : "none"

  article.innerHTML = `
    <a href="film.html?id=${film.id}">
        <div class="card-image-wrap">
          <img src="${film.poster}" />
        </div>
    </a>    

    <div class="card-body">
        <div class="card-meta">
            <span class="genre-tag">${film.genre}</span>
            <span class="year-tag">${film.year}</span>
        </div>

        <h2 class="film-title">
            <a href="film.html?id=${film.id}">${film.title}</a>
        </h2>
        <p class="film-director">${film.director}</p>

        <p class="film-desc">${film.sections[0]}</p>
        <p class="film-desc">${film.sections[1]}</p>

        <div class="film-actions">
          <a class="film-link" href="${film.wikiUrl}" target="_blank">
            <span>Читати у Wikipedia</span>
          </a>


          <button id="save-btn" data-id="${film.id}">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="${saved}" stroke="currentColor" stroke-width="1">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>
    </div>
  `

  const saveButton = article.querySelector("#save-btn")

  saveButton.addEventListener("click", () => {
    toggleWatchlist(film.id)
    let saved = isSaved(film.id) ? "#c9a84c" : "none"
    saveButton.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="${saved}" stroke="currentColor" stroke-width="1">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
      </svg>
    `
  })

  return article
}

/* Фільтри */
const state = {
  query: "",
  genre: "all",
  sort: "default",
  watchlist: false,
}

function buildConfrols() {
  const container = document.getElementById("controls")
  if (!container) return

  const genres = ["all", ...new Set(FILMS.map((f) => f.genre))]
  const modifiedGenres = genres.map((g) => g.replaceAll(" ", ""))
  const genreOptions = modifiedGenres.map((g) => `<option value=${g}>${g === "all" ? "Усі жанри" : g}</option>`)

  container.innerHTML = `
    <div class="ctrl-bar">
      <div class="ctrl-search-wrap">
        <svg class="ctrl-search-icon" width="16" height="16" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
        <input 
          class="ctrl-input ctrl-search" 
          id="search-input" 
          type="search"
          placeholder="Пошук за назвою, режисером..."
          autocomplete="off"
        >
      </div>

      <select class="ctrl-input ctrl-select" id="genre-select">
        ${genreOptions}
      </select>
      
      <select class="ctrl-input ctrl-select" id="sort-select">
        <option value="default">За замовчуванням</option>
        <option value="year-desc">Рік (новіші)</option>
        <option value="year-asc">Рік (старіші)</option>
        <option value="rating">Рейтинг</option>
        <option value="title-asc">Назва А-Я</option>
      </select>

      <button class="ctrl-btn" id="watchlist-btn" title="Показати список перегляду">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
        </svg>
        Хочу переглянути
      </button>
    </div>

    <div class="ctrl-results" id="results-count"></div>
  `

  document.getElementById("search-input").addEventListener("input", (e) => {
    state.query = e.target.value.trim().toLowerCase()
    renderFilmsGrid()
  })

  document.getElementById("genre-select").addEventListener("change", (e) => {
    state.genre = e.target.value
    console.log(e.target.value)
    renderFilmsGrid()
  })

  document.getElementById("sort-select").addEventListener("change", (e) => {
    state.sort = e.target.value
    renderFilmsGrid()
  })

  document.getElementById("watchlist-btn").addEventListener("click", (e) => {
    state.watchlist = !state.watchlist
    document.getElementById("watchlist-btn").classList.toggle("ctrl-btn--active", state.watchlist)
    renderFilmsGrid()
  })
}

function getFiltredFilms() {
  let list = [...FILMS]

  if (state.query) {
    list = list.filter((f) => {
      return f.title.toLowerCase().includes(state.query) || f.director.toLowerCase().includes(state.query)
    })
  }

  if (state.genre !== "all") {
    list = list.filter((f) => f.genre.replaceAll(" ", "") === state.genre)
  }

  if (state.watchlist) {
    const savedIds = getWatchlist()
    list = list.filter((film) => savedIds.includes(film.id))
  }

  switch (state.sort) {
    case "year-desc":
      list.sort((a, b) => b.year - a.year)
      break
    case "year-asc":
      list.sort((a, b) => a.year - b.year)
      break
    case "rating":
      break
    case "title-asc":
      list.sort((a, b) => a.title.localeCompare(b.title, "uk"))
      break
  }

  return list
}

function renderFilmsGrid() {
  const grid = document.querySelector(".films-grid")
  if (!grid) return
  grid.innerHTML = ""
  const films = getFiltredFilms()
  films.forEach((film) => {
    const filmCard = createFilmCard(film)
    grid.appendChild(filmCard)
  })
}

renderFilmsGrid()
buildConfrols()
