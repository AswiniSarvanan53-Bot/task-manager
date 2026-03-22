const OpenAI = require("openai");

require('dotenv').config(); // Make sure this is at the top of the file

const apiKey = process.env.OPENAI_API_KEY;

async function getTaskAI(task) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `For this task: "${task}", give:
1. Subtasks
2. Priority (High/Medium/Low)
3. Suggested deadline

Please respond exactly in this format:
Subtasks:
- ...
Priority:
- ...
Deadline:
- ...`
        }
      ],
    });

    return response.choices[0].message.content;
  } catch (err) {
    console.error("OpenAI error:", err);
    return "Subtasks:\n- Plan the task\nPriority: Medium\nDeadline: 3 days"; // fallback
  }
}

module.exports = getTaskAI;