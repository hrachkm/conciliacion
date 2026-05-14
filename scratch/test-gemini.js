const { GoogleGenerativeAI } = require("@google/generative-ai");
const { config } = require("dotenv");
const path = require("path");

config({ path: path.join(__dirname, "../.env") });

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
    // There is no direct listModels in the SDK easily accessible this way, 
    // but we can try to generate a simple content to check connection.
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Test");
    console.log("Success with gemini-1.5-flash:", result.response.text());
  } catch (error) {
    console.error("Error with gemini-1.5-flash:", error.message);
    
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("Test");
        console.log("Success with gemini-pro:", result.response.text());
    } catch (err) {
        console.error("Error with gemini-pro:", err.message);
    }
  }
}

listModels();
