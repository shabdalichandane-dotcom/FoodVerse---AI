
// ==========================================
// FOODVERSE AI - VERSION 2.0
// Interactive Demo Mode
// ==========================================

let selectedImage = null;
let latestRecipe = "";

// Get HTML elements
const foodImage = document.getElementById("foodImage");
const imagePreview = document.getElementById("imagePreview");
const removeImage = document.getElementById("removeImage");
const uploadText = document.getElementById("uploadText");

const analyzeBtn = document.getElementById("analyzeBtn");
const question = document.getElementById("question");
const answerText = document.getElementById("answerText");

const generateRecipe = document.getElementById("generateRecipe");
const ingredients = document.getElementById("ingredients");
const recipeResult = document.getElementById("recipeResult");

const sendChat = document.getElementById("sendChat");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

// ==========================================
// IMAGE UPLOAD AND PREVIEW
// ==========================================

if (foodImage) {
    foodImage.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            alert("Please upload JPG, PNG or WEBP image.");
            this.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image size should be less than 5 MB.");
            this.value = "";
            return;
        }

        selectedImage = file;

        const reader = new FileReader();

        reader.onload = function (event) {
            if (imagePreview) {
                imagePreview.src = event.target.result;
                imagePreview.classList.remove("hidden");
            }

            if (uploadText) {
                uploadText.textContent = file.name;
            }
        };

        reader.readAsDataURL(file);
    });
}

if (removeImage) {
    removeImage.addEventListener("click", function () {
        selectedImage = null;

        if (foodImage) foodImage.value = "";

        if (imagePreview) {
            imagePreview.src = "";
            imagePreview.classList.add("hidden");
        }

        if (uploadText) {
            uploadText.textContent = "Upload an image";
        }
    });
}

// ==========================================
// ANALYZE FOOD - DEMO MODE
// ==========================================

if (analyzeBtn) {
    analyzeBtn.addEventListener("click", function () {
        const userQuestion = question ? question.value.trim() : "";

        if (!selectedImage && !userQuestion) {
            alert("Please upload a food image or enter a question.");
            return;
        }

        const emptyState = document.getElementById("emptyState");
        const loadingState = document.getElementById("loadingState");
        const errorState = document.getElementById("errorState");
        const resultContent = document.getElementById("resultContent");

        if (emptyState) emptyState.classList.add("hidden");
        if (errorState) errorState.classList.add("hidden");
        if (loadingState) loadingState.classList.remove("hidden");

        setTimeout(function () {
            if (loadingState) loadingState.classList.add("hidden");
            if (resultContent) resultContent.classList.remove("hidden");

            if (answerText) {
                answerText.textContent =
                    "Welcome to FoodVerse AI Demo!\n\n" +
                    (selectedImage
                        ? "Your food image has been uploaded successfully.\n\n"
                        : "") +
                    (userQuestion
                        ? "Your question: " + userQuestion + "\n\n"
                        : "") +
                    "This is a demonstration of the food analysis interface. " +
                    "Real AI food identification and nutrition analysis are not connected yet.";
            }

            setNutrition("--", "--", "--", "--");

        }, 1200);
    });
}

function setNutrition(calories, protein, carbs, fat) {
    const fields = {
        caloriesValue: calories,
        proteinValue: protein,
        carbsValue: carbs,
        fatValue: fat
    };

    Object.keys(fields).forEach(function (id) {
        const element = document.getElementById(id);
        if (element) element.textContent = fields[id];
    });
}

// ==========================================
// COPY ANALYSIS RESULT
// ==========================================

const copyResult = document.getElementById("copyResult");

if (copyResult) {
    copyResult.addEventListener("click", function () {
        const text = answerText ? answerText.textContent : "";

        if (!text) return;

        if (navigator.clipboard) {
            navigator.clipboard.writeText(text)
                .then(() => alert("Result copied!"))
                .catch(() => alert("Unable to copy result."));
        } else {
            alert("Copy is not supported in this browser.");
        }
    });
}

// ==========================================
// RECIPE GENERATOR - DEMO MODE
// ==========================================

if (generateRecipe) {
    generateRecipe.addEventListener("click", function () {
        const items = ingredients ? ingredients.value.trim() : "";

        if (!items) {
            alert("Please enter your ingredients first.");
            return;
        }

        const dietElement = document.getElementById("recipeDiet");
        const typeElement = document.getElementById("recipeType");

        const diet = dietElement ? dietElement.value : "Any";
        const meal = typeElement ? typeElement.value : "Any meal";

        const recipe = `
FOODVERSE AI - DEMO RECIPE

Ingredients:
${items}

Meal Type: ${meal}
Food Preference: ${diet}

Preparation:
1. Wash and prepare your ingredients.
2. Chop the vegetables or other ingredients.
3. Heat a pan and add a little oil if needed.
4. Add the ingredients and cook appropriately.
5. Add suitable spices and seasonings.
6. Mix well and serve fresh.

Serving Suggestion:
Serve warm with your preferred side dish.

Note:
This is a sample recipe template, not an AI-generated recipe.
Adjust ingredients and cooking steps according to your needs.
`;

        latestRecipe = recipe;

        if (recipeResult) {
            recipeResult.textContent = recipe;
            recipeResult.classList.remove("hidden");

            let saveButton = document.getElementById("saveRecipe");

            if (!saveButton) {
                saveButton = document.createElement("button");
                saveButton.id = "saveRecipe";
                saveButton.className = "btn";
                saveButton.textContent = "Save Recipe";
                recipeResult.appendChild(saveButton);
            }

            saveButton.onclick = saveCurrentRecipe;
        }
    });
}

// ==========================================
// SAVE RECIPES
// ==========================================

function getSavedRecipes() {
    try {
        return JSON.parse(localStorage.getItem("foodverseRecipes")) || [];
    } catch (error) {
        return [];
    }
}

function saveCurrentRecipe() {
    if (!latestRecipe) return;

    const recipes = getSavedRecipes();

    recipes.push({
        id: Date.now(),
        name: "My FoodVerse Recipe",
        content: latestRecipe
    });

    localStorage.setItem("foodverseRecipes", JSON.stringify(recipes));

    alert("Recipe saved successfully!");
    displaySavedRecipes();
}

function displaySavedRecipes() {
    const savedItems = document.getElementById("savedItems");

    if (!savedItems) return;

    const recipes = getSavedRecipes();
    savedItems.replaceChildren();

    if (recipes.length === 0) {
        savedItems.textContent = "No saved recipes yet. Generate a recipe to get started!";
        return;
    }

    recipes.forEach(function (recipe) {
        const card = document.createElement("div");
        card.className = "saved-card";

        const heading = document.createElement("h3");
        heading.textContent = recipe.name;

        const content = document.createElement("pre");
        content.textContent = recipe.content;

        const deleteButton = document.createElement("button");
        deleteButton.className = "btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            const updated = getSavedRecipes().filter(
                item => item.id !== recipe.id
            );

            localStorage.setItem("foodverseRecipes", JSON.stringify(updated));
            displaySavedRecipes();
        });

        card.appendChild(heading);
        card.appendChild(content);
        card.appendChild(deleteButton);

        savedItems.appendChild(card);
    });
}

// ==========================================
// FOOD AI CHAT - DEMO MODE
// ==========================================

function addChatMessage(message, sender) {
    if (!chatMessages) return;

    const bubble = document.createElement("div");
    bubble.className = sender === "user" ? "user-message" : "bot-message";
    bubble.textContent = message;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function replyToMessage(message) {
    const lower = message.toLowerCase();

    if (lower.includes("protein")) {
        return "Protein is found in foods such as lentils, beans, paneer, milk, tofu and nuts.";
    }

    if (lower.includes("breakfast")) {
        return "Some breakfast ideas include poha, upma, oats, idli and vegetable sandwiches.";
    }

    if (lower.includes("healthy")) {
        return "A balanced diet can include vegetables, fruits, whole grains, protein sources and enough water.";
    }

    if (lower.includes("recipe")) {
        return "You can visit Recipe Generator and enter your available ingredients to see a sample recipe.";
    }

    if (lower.includes("calorie")) {
        return "Calorie requirements vary from person to person. FoodVerse's real nutrition analysis is not connected yet.";
    }

    return "Thanks for your question! I am FoodVerse AI Demo Assistant. This demo can show sample food-related responses, but it is not connected to a real AI model yet.";
}

function handleChat() {
    if (!chatInput) return;

    const message = chatInput.value.trim();

    if (!message) return;

    addChatMessage(message, "user");
    chatInput.value = "";

    setTimeout(function () {
        addChatMessage(replyToMessage(message), "bot");
    }, 600);
}

if (sendChat) {
    sendChat.addEventListener("click", handleChat);
}

if (chatInput) {
    chatInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            handleChat();
        }
    });
}

// ==========================================
// FOOTER YEAR
// ==========================================

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// ==========================================
// INITIALIZE WEBSITE
// ==========================================

displaySavedRecipes();

console.log("FoodVerse AI Demo Mode Ready!");
