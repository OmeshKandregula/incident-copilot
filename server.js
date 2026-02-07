const fs = require("fs");
const incidents = JSON.parse(fs.readFileSync("past_incidents.json"));
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));


const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});


function computeSeverityScore(text) {
  let score = 0;
  if (text.includes("duplicate")) score += 30;
  if (text.includes("payment")) score += 30;
  if (text.includes("timeout")) score += 20;
  if (text.includes("error")) score += 20;
  return Math.min(score, 100);
}


app.post("/analyze", async (req, res) => {
  const { tickets, logs, alerts, deploy } = req.body;

  const incidentText = tickets + " " + logs + " " + alerts + " " + deploy;
  const severityScore = computeSeverityScore(incidentText.toLowerCase());

  const similarIncidents = incidents.filter(i =>
    incidentText.toLowerCase().includes(i.title.toLowerCase().split(" ")[0])
  );

  const completion = await client.chat.completions.create({
  model: "gpt-4o-mini",
  messages: [
    {
      role: "system",
      content: `
You are an incident triage assistant.

Return ONLY valid JSON in this format:

{
  "classification": "",
  "severity": "",
  "confidence": "",
  "signals": [],
  "root_cause": "",
  "action": "",
  "runbook": [],
  "reasoning": ""
}
`
    },
    {
      role: "user",
      content: `
Support tickets:
${tickets}

System logs:
${logs}

Monitoring alerts:
${alerts}

Deployment notes:
${deploy}

Similar incidents:
${JSON.stringify(similarIncidents, null, 2)}
`
    }
  ],
  temperature: 0.2
});

const aiText = completion.choices[0].message.content;

let result;

try {
  result = JSON.parse(aiText);
} catch (err) {
  console.log("JSON parse failed. Raw output:", aiText);

  result = {
    classification: "Unknown",
    severity: "Unknown",
    confidence: "Low",
    signals: [],
    root_cause: "Could not parse AI output",
    action: "Retry analysis",
    runbook: [],
    reasoning: aiText
  };
}

result.similar_incident = similarIncidents[0] || null;
result.summary = `${result.severity} severity ${result.classification.toLowerCase()} detected. 
Likely cause: ${result.root_cause}. 
Immediate action: ${result.action}.`;


result.timeline = [

  "Deployment completed",
  "Monitoring alerts triggered",
  "System errors detected",
  "Customer tickets received",
  "AI triage initiated"
];

result.severity_score = severityScore;

res.json(result);
;
});

app.listen(3000, () => console.log("Server running on port 3000"));
