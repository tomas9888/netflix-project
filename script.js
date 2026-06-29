const API_URL = "https://api.tvmaze.com/search/shows?q=";

const pages = document.querySelectorAll(".view");
const header = document.querySelector(".header");
const footer = document.querySelector(".footer");
const buttons = document.querySelectorAll("[data-view]");
const emailForm = document.querySelector("#emailForm");
const heroEmail = document.querySelector("#heroEmail");
const registerEmail = document.querySelector("#registerEmail");
const registerForm = document.querySelector("#registerForm");
const password = document.querySelector("#password");
const passwordAgain = document.querySelector("#passwordAgain");
const formMessage = document.querySelector("#formMessage");
const movieSelect = document.querySelector("#movieSelect");
const moviesGrid = document.querySelector("#moviesGrid");
const statusText = document.querySelector("#status");
const detailCard = document.querySelector("#detailCard");
const scrollTopButton = document.querySelector("#scrollTop");
const backToMovies = document.querySelector("#backToMovies");
const loadMoreBtn = document.querySelector("#loadMoreBtn");

let currentMovies = [];
let visibleCount = 10;

const localMovies = {
  avengers: {
    name: "Avengers: Infinity War",
    image: "assets/images/avengers.jpg",
    genres: ["Action", "Adventure", "Sci-Fi"],
    rating: "8.4",
    summary: "Avengers a jejich spojenci musí riskovat všechno, aby zastavili Thanose dřív, než zničí polovinu vesmíru.",
  },
  bugs: {
    name: "A Bug's Life",
    image: "assets/images/bugs-life.jpeg",
    genres: ["Animation", "Adventure", "Family"],
    rating: "7.2",
    summary: "Malý mravenec Flik hledá pomoc pro svou kolonii a omylem přivede partu cirkusových brouků.",
  },
  batman: {
    name: "The Dark Knight",
    image: "assets/images/batman.webp",
    genres: ["Action", "Crime", "Drama"],
    rating: "9.0",
    summary: "Batman čelí Jokerovi, který chce Gotham uvrhnout do chaosu a otestovat hranice hrdinství.",
  },
};

const fallbackMovies = [
  {
    show: {
      name: "New Girl",
      genres: ["Comedy", "Romance"],
      rating: { average: 7.3 },
      image: { original: "assets/images/flash.jpeg" },
      summary: "Comedy series about Jess and her roommates.",
    },
  },
  {
    show: {
      name: "Lost Girl",
      genres: ["Drama", "Fantasy"],
      rating: { average: 7.9 },
      image: { original: "assets/images/extraction.jpeg" },
      summary: "Supernatural drama about Bo and the Fae.",
    },
  },
  {
    show: {
      name: "Coco",
      genres: ["Animation", "Family"],
      rating: { average: 8.4 },
      image: { original: "assets/images/coco.jpeg" },
      summary: "A story about family, music and memories.",
    },
  },
];

function showPage(pageName) {
  pages.forEach((page) => {
    if (pageName === "home") {
      page.classList.toggle("is-active", page.classList.contains("home-view"));
    } else {
      page.classList.toggle("is-active", page.dataset.page === pageName);
    }
  });

  header.style.display = pageName === "movies" || pageName === "detail" ? "none" : "flex";
  footer.classList.toggle("is-active", pageName === "home");

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (pageName === "movies" && currentMovies.length === 0) {
    loadMovies(movieSelect.value);
  }
}

function cleanSummary(summary) {
  if (!summary) return "Popis není dostupný.";
  return summary.replace(/<[^>]*>/g, "");
}

function createMovieCard(item, index) {
  const show = item.show;
  const card = document.createElement("button");
  card.className = "api-card";
  card.type = "button";
  card.setAttribute("aria-label", `Detail filmu ${show.name}`);

  if (show.image?.medium || show.image?.original) {
    const image = document.createElement("img");
    image.src = show.image.original || show.image.medium;
    image.alt = show.name;
    card.append(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "movie-placeholder";
    placeholder.textContent = show.name;
    card.append(placeholder);
  }

  card.addEventListener("click", () => renderApiDetail(index));
  return card;
}

function renderMovies() {
  moviesGrid.innerHTML = "";

  currentMovies.slice(0, visibleCount).forEach((movie, index) => {
    moviesGrid.append(createMovieCard(movie, index));
  });

  loadMoreBtn.style.display = visibleCount < currentMovies.length ? "inline-flex" : "none";
}

async function loadMovies(searchTerm) {
  statusText.textContent = "Načítám filmy...";
  moviesGrid.innerHTML = "";
  visibleCount = 10;

  try {
    const response = await fetch(`${API_URL}${encodeURIComponent(searchTerm)}`);

    if (!response.ok) {
      throw new Error("API error");
    }

    const data = await response.json();
    currentMovies = data;
  } catch (error) {
    currentMovies = fallbackMovies;
    statusText.textContent = "API se nenačetlo, zobrazují se náhradní filmy.";
  }

  if (currentMovies.length === 0) {
    statusText.textContent = "Žádné filmy nebyly nalezeny.";
    loadMoreBtn.style.display = "none";
    return;
  }

  if (!statusText.textContent.includes("náhradní")) {
    statusText.textContent = "";
  }

  renderMovies();
}

function renderApiDetail(index) {
  const show = currentMovies[index].show;

  renderDetail({
    name: show.name,
    image: show.image?.original || show.image?.medium || "",
    genres: show.genres || [],
    rating: show.rating?.average || "N/A",
    summary: cleanSummary(show.summary),
    url: show.url,
  });
}

function renderLocalDetail(key) {
  renderDetail(localMovies[key]);
}

function renderDetail(movie) {
  const imageMarkup = movie.image
    ? `<img src="${movie.image}" alt="${movie.name}" />`
    : `<div class="movie-placeholder">${movie.name}</div>`;

  detailCard.innerHTML = `
    ${imageMarkup}
    <div>
      <h2>${movie.name}</h2>
      <p><strong>Žánr:</strong> ${movie.genres?.join(", ") || "Není dostupné"}</p>
      <p><strong>Hodnocení:</strong> ${movie.rating || "N/A"}</p>
      <p>${movie.summary}</p>
      ${movie.url ? `<p><a href="${movie.url}" target="_blank" rel="noreferrer">Více informací</a></p>` : ""}
    </div>
  `;

  showPage("detail");
}

function validatePasswords() {
  const hasValues = password.value.length > 0 && passwordAgain.value.length > 0;
  const isSame = password.value === passwordAgain.value;

  password.classList.remove("password-error", "password-success");
  passwordAgain.classList.remove("password-error", "password-success");

  if (!hasValues) return false;

  if (isSame) {
    password.classList.add("password-success");
    passwordAgain.classList.add("password-success");
    return true;
  }

  password.classList.add("password-error");
  passwordAgain.classList.add("password-error");
  return false;
}

buttons.forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.view));
});

document.querySelectorAll("[data-local]").forEach((poster) => {
  poster.addEventListener("click", () => renderLocalDetail(poster.dataset.local));
});

emailForm.addEventListener("submit", (event) => {
  event.preventDefault();
  registerEmail.value = heroEmail.value;
  showPage("register");
});

movieSelect.addEventListener("change", () => {
  const selectedValue = movieSelect.value;
  history.replaceState(null, "", `?q=${encodeURIComponent(selectedValue)}#movies`);
  loadMovies(selectedValue);
});

loadMoreBtn.addEventListener("click", () => {
  visibleCount += 10;
  renderMovies();
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const passwordsMatch = validatePasswords();

  if (!registerForm.checkValidity()) {
    formMessage.textContent = "Vyplň prosím všechna pole správně.";
    formMessage.className = "form-message error";
    return;
  }

  if (!passwordsMatch) {
    formMessage.textContent = "Hesla se neshodují.";
    formMessage.className = "form-message error";
    return;
  }

  formMessage.textContent = "Registrace proběhla úspěšně.";
  formMessage.className = "form-message success";
});

password.addEventListener("input", validatePasswords);
passwordAgain.addEventListener("input", validatePasswords);
backToMovies.addEventListener("click", () => showPage("movies"));

window.addEventListener("scroll", () => {
  scrollTopButton.classList.toggle("is-visible", window.scrollY > 380);
});

scrollTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const params = new URLSearchParams(window.location.search);
const query = params.get("q");

if (query) {
  movieSelect.value = query.toLowerCase();
  showPage("movies");
  loadMovies(query);
} else {
  showPage("home");
}
