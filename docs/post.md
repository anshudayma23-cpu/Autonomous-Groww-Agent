# 🚀 Elevating Product Strategy with AI: The Autonomous Groww Agent

As a Product Manager, the most valuable (and often the most overwhelming) data source we have is **User Feedback**. Manually sifting through thousands of Play Store reviews to find actionable insights is a bottleneck that every growth-focused team faces.

I’m excited to share a project I’ve been working on to solve this: **The Autonomous Groww Agent**.

This isn't just a scraper; it’s a full-cycle feedback loop that turns raw user sentiment into a high-level product roadmap.

### 🧠 How it Works:
1. **Deep Ingestion**: The agent scrapes thousands of quality reviews from the Google Play Store, automatically scrubbing PII and filtering out noise (emojis, non-English scripts, etc.).
2. **AI Thematic Analysis**: Using **Groq (Llama 3)**, it clusters reviews into recurring themes (e.g., "Performance Issues," "Feature Requests," "UI Friction").
3. **Automated Reporting**: Every Monday, a **"Weekly Pulse"** report is generated. It doesn't just sit in a database—it is automatically appended to a **Google Doc** and emailed to stakeholders via **Gmail** using the Model Context Protocol (MCP).
4. **Live Dashboard**: A real-time, interactive dashboard hosted on **Render** that allows for manual refreshes and professional PDF exports.

### 🛠 The Tech Stack:
* **Runtime**: Node.js & TypeScript
* **Intelligence**: Groq SDK (Llama 3) for lightning-fast LLM processing.
* **Orchestration**: Model Context Protocol (MCP) for Google Docs & Gmail integration.
* **Automation**: GitHub Actions for scheduled weekly runs.
* **Infrastructure**: Dockerized & Deployed on Render.

📸 **(Check out the screenshots below to see the live dashboard and the automated email reports in action!)**

This agent saves hours of manual research and ensures that the "Voice of the Customer" is never ignored.

Check out the project here:
🔗 **Live Dashboard**: https://autonomous-groww-agent.onrender.com/
🔗 **GitHub**: https://github.com/anshudayma23-cpu/Autonomous-Groww-Agent

#ProductManagement #AIAgents #Groww #Fintech #Automation #Llama3 #DataScience #UserExperience
