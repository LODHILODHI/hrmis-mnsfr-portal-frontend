import axios from "./axios";

const chatbotAPI = {
  // Send a message to the chatbot
  sendMessage: async (message, conversationHistory = []) => {
    // Use a longer timeout for chatbot requests (60 seconds)
    const response = await axios.post("/chatbot/chat", {
      message,
      conversationHistory
    }, {
      timeout: 60000 // 60 seconds timeout for AI responses
    });
    return response.data;
  },

  // Get chatbot suggestions
  getSuggestions: async () => {
    const response = await axios.get("/chatbot/suggestions");
    return response.data;
  },
};

export default chatbotAPI;

