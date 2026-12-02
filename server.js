
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 1. MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json({
    limit: "8mb"
}));

app.use(express.static(path.join(__dirname, "public")));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: {
        error: "Too many requests. Please try again later."
    }
});

app.use("/api/", apiLimiter);

// ==========================================
// 2. OPENAI CONNECTION
// ==========================================

async function askAI(content) {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
        throw new Error("AI service is not configured. Add your API key to the server environment.");
    }

    const response = await fetch(
        "https://api.openai.com/v1/responses",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4.1-mini",
                input: [
                    {
                        role: "user",
                        content: content
                    }
                ]
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        console.error("AI API error:", result);
        throw new Error("The AI service could not process your request.");
    }

    const answer = result.output_text ||
        (result.output || [])
            .flatMap(item => item.content || [])
            .filter(item => item.type === "output_text")
            .map(item => item.text)
            .join("\n");

    if (!answer) {
        throw new Error("No answer was received from the AI service.");
    }

    return answer;
}

// ==========================================
// 3. HOME PAGE
// ==========================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ==========================================
// 4. FOOD ANALYZER
// ==========================================

app.post("/api/analyze", async (req, res) => {
    try {
        const { question, preference, image } = req.body;

        if (
            (!question || !question.trim()) &&
            !image
        ) {
            return res.status(400).json({
                error: "Please upload an image or enter a question."
            });
        }

        if (
            image &&
            (
                typeof image !== "string" ||
                !/^data:image\/(jpeg|png|webp);base64,/.test(image)
            )
        ) {
            return res.status(400).json({
                error: "Please upload a valid JPG, PNG or WEBP image."
            });
        }

        const instructions = `
You are FoodVerse AI, a helpful food intelligence assistant.

User dietary preference: ${preference || "No preference"}

Analyze the user's food image and/or question.

Organize your response using these headings:

1. FOOD IDENTIFICATION
2. VISIBLE INGREDIENTS
3. PREPARATION METHOD
4. APPROXIMATE NUTRITION
5. DIETARY INFORMATION
6. HELPFUL TIPS

When possible, estimate calories, protein, carbohydrates and fat.
Clearly state that nutrition values are approximate and depend on portion size.

Never claim that an image confirms hidden ingredients, allergens,
or whether food is safe to eat.
If something cannot be identified confidently, say so.
Do not invent exact nutrition values.
Use simple, friendly language.
`;

        const content = [
            {
                type: "input_text",
                text:
                    instructions +
                    "\n\nUser question: " +
                    (question || "Please analyze this food.")
            }
        ];

        if (image) {
            content.push({
                type: "input_image",
                image_url: image
            });
        }

        const answer = await askAI(content);

        res.json({ answer });

    } catch (error) {
        console.error("Analyzer error:", error);

        res.status(500).json({
            error: error.message
        });
    }
});

// ==========================================
// 5. AI RECIPE GENERATOR
// ==========================================

app.post("/api/recipe", async (req, res) => {
    try {
        const {
            ingredients,
            preference,
            mealType
        } = req.body;

        if (
            typeof ingredients !== "string" ||
            !ingredients.trim()
        ) {
            return res.status(400).json({
                error: "Please enter your available ingredients."
            });
        }

        const prompt = `
You are FoodVerse AI Recipe Studio.

Create a practical recipe using these ingredients:
${ingredients}

Dietary preference: ${preference || "No preference"}
Meal type: ${mealType || "Any"}

Provide the response in this format:

RECIPE NAME

SHORT DESCRIPTION

INGREDIENTS
List quantities where possible.

PREPARATION TIME

COOKING TIME

STEP-BY-STEP METHOD
Give clear numbered steps.

NUTRITION ESTIMATE
Give approximate calories, protein, carbohydrates and fat
per serving only when a reasonable estimate is possible.

CHEF'S TIP

Suggest reasonable substitutions when useful.
Respect the dietary preference.
Do not claim that the recipe is suitable for allergies
unless every ingredient has been checked.
Use simple language.
`;

        const answer = await askAI([
            {
                type: "input_text",
                text: prompt
            }
        ]);

        res.json({ answer });

    } catch (error) {
        console.error("Recipe error:", error);

        res.status(500).json({
            error: error.message
        });
    }
});

// ==========================================
// 6. FOOD CHAT ASSISTANT
// ==========================================

app.post("/api/chat", async (req, res) => {
    try {
        const { message } = req.body;

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        const prompt = `
You are FoodVerse AI, a friendly food assistant.

Help the user with:
- Food and ingredient questions
- Cooking techniques
- Recipes and meal ideas
- Food storage information
- General nutrition education
- Vegetarian and other dietary preferences

Answer clearly and practically.
Use simple language.
Do not diagnose medical conditions.
Do not guarantee food safety from an image or description.
For allergy questions, remind the user to check packaging
and confirm ingredients with the food provider.

User message:
${message}
`;

        const answer = await askAI([
            {
                type: "input_text",
                text: prompt
            }
        ]);

        res.json({ answer });

    } catch (error) {
        console.error("Chat error:", error);

        res.status(500).json({
            error: error.message
        });
    }
});

// ==========================================
// 7. SERVER START
// ==========================================

app.listen(PORT, () => {
    console.log(`FoodVerse AI running on port ${PORT}`);
});

