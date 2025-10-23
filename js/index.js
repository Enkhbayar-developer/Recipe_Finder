const elements = {
  searchInput: document.getElementById("search-input"),
  searchBtn: document.getElementById("search-btn"),
  mealsContainer: document.getElementById("meals"),
  resultHeading: document.getElementById("result-heading"),
  errorContainer: document.getElementById("error-container"),
  mealDetails: document.getElementById("meal-details"),
  mealDetailsContent: document.querySelector(".meal-details-content"),
  backBtn: document.getElementById("back-btn"),
};

const Base_url = "https://www.themealdb.com/api/json/v1/1/";
const Search_url = `${Base_url}search.php?s=`;
const Lookup_url = `${Base_url}lookup.php?i=`;

elements.searchBtn.addEventListener("click", searchMeals);

elements.mealsContainer.addEventListener("click", handleMealClick);

elements.backBtn.addEventListener("click", () =>
  elements.mealDetails.classList.add("hidden")
);

elements.searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchMeals();
});

async function searchMeals() {
  const searchTerm = elements.searchInput.value.trim();

  if (!searchTerm) {
    elements.errorContainer.textContent = "Please enter a search term";
    elements.errorContainer.classList.remove("hidden");
    return;
  }

  try {
    elements.resultHeading.textContent = `Searching for "${searchTerm}"...`;
    elements.mealsContainer.innerHTML = "";
    elements.errorContainer.classList.add("hidden");

    //fetch meals from API
    const response = await fetch(`${Search_url}${searchTerm}`);
    const data = await response.json();

    console.log("data is here: ", data);

    if (data.meals === null) {
      elements.resultHeading.textContent = "";
      elements.mealDetails.innerHTML = "";
      elements.errorContainer.textContent = `No recipes found for "${searchTerm}". Try another search term!`;
      elements.errorContainer.classList.remove("hidden");
    } else {
      elements.resultHeading.textContent = `Search results for "${searchTerm}":`;
      displayMeals(data.meals);
      elements.searchInput.value = "";
    }
  } catch (error) {
    elements.errorContainer.textContent =
      "Something went wrong. Please try again later.";
    elements.errorContainer.classList.remove("hidden");
  }
}

async function displayMeals(meals) {
  elements.mealsContainer.innerHTML = "";

  meals.forEach((meal) => {
    elements.mealsContainer.innerHTML += `
      <div class="meal" data-meal-id="${meal.idMeal}">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <div class="meal-info">
          <h3 class="meal-title">${meal.strMeal}</h3>
          ${
            meal.strCategory
              ? `<div class="meal-category">${meal.strCategory}</div>`
              : ""
          }
        </div>
      </div>
    `;
  });
}

async function handleMealClick(e) {
  const mealEl = e.target.closest(".meal");
  if (!mealEl) return;

  const mealId = mealEl.getAttribute("data-meal-id");

  try {
    const response = await fetch(`${Lookup_url}${mealId}`);
    const data = await response.json();

    if (data.meals && data.meals[0]) {
      const meal = data.meals[0];

      const ingredients = [];

      for (let i = 1; i <= 20; i++) {
        if (
          meal[`strIngredient${i}`] &&
          meal[`strIngredient${i}`].trim() !== ""
        ) {
          ingredients.push({
            ingredient: meal[`strIngredient${i}`],
            measure: meal[`strMeasure${i}`],
          });
        }
      }

      elements.mealDetailsContent.innerHTML = `
        <img src="${meal.strMealThumb}" alt="${
        meal.strMeal
      }" class="meal-details-img">
        <h2 class="meal-details-title">${meal.strMeal}</h2>
        <div class="meal-details-category">
          <span>${meal.strCategory || "Uncategorized"}</span>
        </div>
        <div class="meal-details-instructions">
          <h3>Instructions</h3>
          <p>${meal.strInstructions}</p>
        </div>
        <div class="meal-details-ingredients">
          <h3>Ingredients</h3>
          <ul class="ingredients-list">
            ${ingredients
              .map(
                (item) => `
              <li><i class="fas fa-check-circle"></i> ${item.measure} ${item.ingredient}</li>
            `
              )
              .join("")}
          </ul>
        </div>
        ${
          meal.strYoutube
            ? `
          <a href="${meal.strYoutube}" target="_blank" class="youtube-link">
            <i class="fab fa-youtube"></i> Watch Video
          </a>
        `
            : ""
        }
      `;
      elements.mealDetails.classList.remove("hidden");
      elements.mealDetails.scrollIntoView({ behavior: "smooth" });
    }
  } catch (error) {
    elements.errorContainer.textContent =
      "Could not load recipe details. Please try again later.";
    elements.errorContainer.classList.remove("hidden");
  }
}
