const API_URL = "https://api.opendota.com/api/herostats";
let heroes = [];
let selectedRoles = [];
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");

const heroList = document.getElementById("hero-list");
const filterRoles = document.getElementById("filter-roles");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const resetBtn = document.getElementById("reset");

const modal = document.getElementById("modal");
const closeModal = document.getElementById("close-modal");
const modalBody = document.getElementById("modal-body");

async function fetchHeroes() {
  const res = await fetch(API_URL);
  heroes = await res.json();
  displayRoles();
  displayHeroes(heroes);
}

function displayRoles() {
  const roles = [...new Set(heroes.flatMap(h => h.roles))].sort();
  filterRoles.innerHTML = roles.map(role =>
    `<button>${role}</button>`
  ).join("");
  document.querySelectorAll("#filter-roles button").forEach(btn => {
    btn.addEventListener("click", () => toggleRole(btn));
  });
}

function toggleRole(btn) {
  const role = btn.textContent;
  if (selectedRoles.includes(role)) {
    selectedRoles = selectedRoles.filter(r => r !== role);
    btn.classList.remove("active");
  } else {
    selectedRoles.push(role);
    btn.classList.add("active");
  }
  filterAndSort();
}

function filterAndSort() {
  let list = [...heroes];
  const query = searchInput.value.toLowerCase();
  if (query) list = list.filter(h => h.localized_name.toLowerCase().includes(query));
  if (selectedRoles.length) {
    list = list.filter(h => selectedRoles.every(r => h.roles.includes(r)));
  }
  const sortKey = sortSelect.value;
  if (sortKey !== "none") {
    list.sort((a, b) => a[sortKey] - b[sortKey]);
  }
  displayHeroes(list);
}

function displayHeroes(list) {
  heroList.innerHTML = list.map(hero => {
    const img = `https://api.opendota.com${hero.img}`;
    const isFav = favorites.includes(hero.id);
    return `
      <div class="card">
        <img src="${img}" alt="${hero.localized_name}">
        <h3>${hero.localized_name}</h3>
        <p>${hero.primary_attr.toUpperCase()} • ${hero.attack_type}</p>
        <button class="btn-detail" onclick="showDetail(${hero.id})">Details</button>
        <button class="btn-fav" onclick="toggleFavorite(${hero.id})">
          ${isFav ? "Unfavorite" : "Favorite"}
        </button>
      </div>`;
  }).join("");
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(f => f !== id);
  } else {
    favorites.push(id);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  filterAndSort();
}

function showDetail(id) {
  const h = heroes.find(x => x.id === id);
  const img = `https://api.opendota.com${h.img}`;
  modalBody.innerHTML = `
    <h2>${h.localized_name}</h2>
    <img src="${img}" style="width:100%; border-radius:8px;">
    <ul>
      <li><b>Roles:</b> ${h.roles.join(", ")}</li>
      <li><b>Attack Type:</b> ${h.attack_type}</li>
      <li><b>Primary Attr:</b> ${h.primary_attr}</li>
      <li><b>Base Health:</b> ${h.base_health}</li>
      <li><b>Base Attack:</b> ${h.base_attack_min}</li>
      <li><b>Base Mana:</b> ${h.base_mana}</li>
      <li><b>Base Speed:</b> ${h.move_speed}</li>
    </ul>`;
  modal.classList.remove("hidden");
}

closeModal.onclick = () => modal.classList.add("hidden");
resetBtn.onclick = () => {
  selectedRoles = [];
  document.querySelectorAll("#filter-roles button").forEach(b => b.classList.remove("active"));
  searchInput.value = "";
  sortSelect.value = "none";
  filterAndSort();
};

searchInput.addEventListener("input", filterAndSort);
sortSelect.addEventListener("change", filterAndSort);

fetchHeroes();
