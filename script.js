
// ==========================================
// FOODVERSE AI 2.0 - MAIN JAVASCRIPT
// ==========================================

// We will add your live backend URL here after deployment.
const API_BASE = "";

const $ = (id) => document.getElementById(id);

const foodImage = $("foodImage");
const uploadText = $("uploadText");
const imagePreview = $("imagePreview");
const removeImage = $("removeImage");

let selectedImage = null;
let latestRecipe = "";

// ==========================================
// 1. IMAGE UPLOAD AND PREVIEW
// ==========================================

if (foodImage) {
    foodImage.addEventListener("change", (event) => {
        const file = event.target.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WEBP image.");
            foodImage.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Please select an image smaller than 5 MB.");
            foodImage.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            selectedImage = reader.result;

            if (imagePreview) {
                imagePreview.src = selectedImage;
                imagePreview.classList.remove("hidden");
            }

            if (uploadText) {
                uploadText.classList.add("hidden");
            }
        };

        reader.readAsDataURL(file);
    });
}

if (removeImage) {
    removeImage.addEventListener("click", () => {
        selectedImage = null;

        if (foodImage) foodImage.value = "";

        if (imagePreview) {
            imagePreview.src = "";
            imagePreview.classList.add("hidden");
        }

        if (uploadText) {
            uploadText.classList.remove("hidden");
        }
    });
}

// ==========================================
// 2. COMMON AI API FUNCTION
// ==========================================

async function callAI(endpoint, data) {
    const response = await fetch(`${API_BASE}/api/${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "AI request failed.");
    }

    return result;
}

// ==========================================
// 3. FOOD ANALYZER
// ==========================================

const analyzeBtn = $("analyzeBtn");

if (analyzeBtn) {
    analyzeBtn.addEventListener("click", analyzeFood);
}

async function analyzeFood() {
    const question = $("question")?.value.trim() || "";
    const preference = $("diet")?.value || "No preference";

    if (!question && !selectedImage) {
        alert("Please upload a food image or enter a question.");
        return;
    }

    showAnalyzerState("loading");

    try {
        const result = await callAI("analyze", {
            question,
            preference,
            image: selectedImage
        });

        const answer = result.answer || "No analysis received.";

        if ($("answerText")) {
            $("answerText").textContent = answer;
        }

        updateNutrition(answer);
        showAnalyzerState("result");

    } catch (error) {
        showAnalyzerState("error");

        if ($("errorState")) {
            $("errorState").textContent =
                error.message +
                " Check your backend connection and try again.";
        }

        console.error("Food analysis error:", error);
    }
}

function showAnalyzerState(state) {
    const states = [
        "emptyState",
        "loadingState",
        "errorState",
        "resultContent"
    ];

    states.forEach((id) => {
        const element = $(id);
        if (element) element.classList.add("hidden");
    });

    const selected = {
        empty: "emptyState",
        loading: "loadingState",
        error: "errorState",
        result: "resultContent"
    }[state];

    if ($(selected)) {
        $(selected).classList.remove("hidden");
    }

    if (analyzeBtn) {
        analyzeBtn.disabled = state === "loading";
        analyzeBtn.textContent =
            state === "loading" ? "Analyzing..." : "Analyze Food";
    }
}

// ==========================================
// 4. NUTRITION INFORMATION
// ==========================================

function updateNutrition(answer) {
    const patterns = {
        calories: /calories?\s*[:\-]\s*([0-9,]+(?:\.[0-9]+)?)/i,
        protein: /protein\s*[:\-]\s*([0-9.]+)\s*g/i,
        carbs: /(?:carbohydrates|carbs)\s*[:\-]\s*([0-9.]+)\s*g/i,
        fat: /fat\s*[:\-]\s*([0-9.]+)\s*g/i
    };

    const ids = {
        calories: "caloriesValue",
        protein: "proteinValue",
        carbs: "carbsValue",
        fat: "fatValue"
    };

    Object.keys(patterns).forEach((key) => {
        const match = answer.match(patterns[key]);
        const element = $(ids[key]);

        if (element && match) {
            element.textContent = match[1];
        }
    });
}

// ==========================================
// 5. COPY ANALYSIS
// ==========================================

if ($("copyResult")) {
    $("copyResult").addEventListener("click", async () => {
        const text = $("answerText")?.textContent || "";

        if (!text.trim()) {
            alert("There is no result to copy yet.");
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            $("copyResult").textContent = "Copied!";
            setTimeout(() => {
                $("copyResult").textContent = "Copy Result";
            }, 1800);
        } catch (error) {
            alert("Copy was not available. Please select and copy the text manually.");
        }
    });
}

// ==========================================
// 6. RECIPE GENERATOR
// ==========================================

if ($("generateRecipe")) {
    $("generateRecipe").addEventListener("click", generateRecipe);
}

async function generateRecipe() {
    const ingredients = $("ingredients")?.value.trim() || "";
    const preference = $("recipeDiet")?.value || "No preference";
    const mealType = $("recipeType")?.value || "Any";

    if (!ingredients) {
        alert("Please enter some ingredients first.");
        return;
    }

    const button = $("generateRecipe");
    button.disabled = true;
    button.textContent = "Creating recipe...";

    const output = $("recipeResult");

    if (output) {
        output.classList.remove("hidden");
        output.textContent = "FoodVerse AI is preparing your recipe...";
    }

    try {
        const result = await callAI("recipe", {
            ingredients,
            preference,
            mealType
        });

        latestRecipe = result.answer || "No recipe received.";

        if (output) {
            output.textContent = latestRecipe;
        }

        addSaveRecipeButton();

    } catch (error) {
        if (output) {
            output.textContent =
                error.message +
                " The recipe feature will work once the backend route is ready.";
        }

        console.error("Recipe error:", error);

    } finally {
        button.disabled = false;
        button.textContent = "Generate Recipe";
    }
}

function addSaveRecipeButton() {
    const output = $("recipeResult");
    if (!output) return;

    let saveButton = $("saveRecipe");

    if (!saveButton) {
        saveButton = document.createElement("button");
        saveButton.id = "saveRecipe";
        saveButton.textContent = "Save Recipe";
        saveButton.className = "btn btn-secondary";
        output.insertAdjacentElement("afterend", saveButton);

        saveButton.addEventListener("click", saveRecipe);
    }
}

function saveRecipe() {
    if (!latestRecipe) return;

    let saved = [];

    try {
        saved = JSON.parse(localStorage.getItem("foodverseSaved") || "[]");
    } catch (error) {
        saved = [];
    }

    saved.unshift({
        text: latestRecipe,
        date: new Date().toLocaleString()
    });

    saved = saved.slice(0, 20);

    localStorage.setItem("foodverseSaved", JSON.stringify(saved));

    displaySavedRecipes();
    alert("Recipe saved successfully!");
}

// ==========================================
// 7. SAVED RECIPES
// ==========================================

function displaySavedRecipes() {
    const container = $("savedItems");
    if (!container) return;

    let saved = [];

    try {
        saved = JSON.parse(localStorage.getItem("foodverseSaved") || "[]");
    } catch (error) {
        saved = [];
    }

    container.textContent = "";

    if (saved.length === 0) {
        container.textContent = "Your saved recipes will appear here.";
        return;
    }

    saved.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "saved-card";

        const title = document.createElement("h4");
        title.textContent = `Saved Recipe ${index + 1}`;

        const date = document.createElement("small");
        date.textContent = item.date;

        const description = document.createElement("p");
        description.textContent = item.text;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "btn btn-secondary";

        deleteButton.addEventListener("click", () => {
            saved.splice(index, 1);
            localStorage.setItem("foodverseSaved", JSON.stringify(saved));
            displaySavedRecipes();
        });

        card.append(title, date, description, deleteButton);
        container.appendChild(card);
    });
}

displaySavedRecipes();

// ==========================================
// 8. FOODVERSE AI CHAT ASSISTANT
// ==========================================

const chatMessages = $("chatMessages");

function addChatMessage(message, sender) {
    if (!chatMessages) return;

    const bubble = document.createElement("div");
    bubble.className = `chat-message ${sender}`;
    bubble.textContent = message;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendChatMessage() {
    const input = $("chatInput");
    const button = $("sendChat");

    const message = input?.value.trim();

    if (!message) return;

    addChatMessage(message, "user");
    input.value = "";

    if (button) {
        button.disabled = true;
        button.textContent = "Thinking...";
    }

    try {
        const result = await callAI("chat", {
            message
        });

        addChatMessage(
            result.answer || "I couldn't prepare an answer.",
            "assistant"
        );

    } catch (error) {
        addChatMessage(
            error.message +
            " The chat feature will work after its backend route is added.",
            "assistant"
        );

        console.error("Chat error:", error);

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Send";
        }
    }
}

if ($("sendChat")) {
    $("sendChat").addEventListener("click", sendChatMessage);
}

if ($("chatInput")) {
    $("chatInput").addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            sendChatMessage();
        }
    });
}

// ==========================================
// 9. FOOTER YEAR
// ==========================================

const yearElement = $("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

console.log("FoodVerse AI 2.0 JavaScript loaded successfully!");
