console.log("scripts.js loaded");

const demoIncidents = [
  {
    tickets: "Users report duplicate charges after checkout.",
    logs: "POST /charge retry triggered after timeout\npayment-service timeout to gateway\nduplicate transaction detected",
    alerts: "Payment API latency spike detected\nError rate above threshold",
    deploy: "Retry logic update deployed 20 minutes ago"
  },
  {
    tickets: "Users cannot log in to their accounts.",
    logs: "auth-service connection pool exhausted\nDB timeout errors",
    alerts: "Authentication failure rate above threshold",
    deploy: "No recent deployment"
  },
  {
    tickets: "Webhook deliveries delayed for customers.",
    logs: "worker queue backlog increasing\nretry attempts accumulating",
    alerts: "Queue depth critical",
    deploy: "Worker scaling config changed"
  },
  {
    tickets: "Checkout page extremely slow.",
    logs: "payment-service latency increased\nexternal gateway slow response",
    alerts: "Latency threshold exceeded",
    deploy: "Gateway timeout changed"
  },
  {
    tickets: "Search results not loading.",
    logs: "search-service 500 errors\ncache miss storm",
    alerts: "Search error rate spike",
    deploy: "Search index rebuild started"
  },
  {
    tickets: "Users report missing notifications.",
    logs: "notification-service queue stuck\nworker not consuming messages",
    alerts: "Notification queue depth high",
    deploy: "Worker image updated"
  },
  {
    tickets: "File uploads failing intermittently.",
    logs: "storage-service timeout\nretry attempt logged",
    alerts: "Upload failure rate increasing",
    deploy: "Storage SDK updated"
  },
  {
    tickets: "Dashboard not loading for some users.",
    logs: "frontend API 502 errors\nproxy timeout",
    alerts: "Gateway error spike",
    deploy: "API gateway config updated"
  },
  {
    tickets: "Reports page returning empty data.",
    logs: "analytics-service query timeout",
    alerts: "DB read latency high",
    deploy: "Analytics DB maintenance"
  },
  {
    tickets: "Email verification links not working.",
    logs: "email-service token validation failed",
    alerts: "Verification failure spike",
    deploy: "Token expiration config changed"
  }
];

document.getElementById("demoBtn").addEventListener("click", () => {
  const incident =
    demoIncidents[Math.floor(Math.random() * demoIncidents.length)];

  document.getElementById("tickets").value = incident.tickets;
  document.getElementById("logs").value = incident.logs;
  document.getElementById("alerts").value = incident.alerts;
  document.getElementById("deploy").value = incident.deploy;
});



document.getElementById("analyzeBtn").addEventListener("click", async () => {

  const btn = document.getElementById("analyzeBtn");
  btn.innerText = "Analyzing...";
  btn.disabled = true;


  console.log("button clicked");

  const tickets = document.getElementById("tickets").value;
  const logs = document.getElementById("logs").value;
  const alerts = document.getElementById("alerts").value;
  const deploy = document.getElementById("deploy").value;

  console.log("sending request to backend...");

  const response = await fetch("http://localhost:3000/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tickets,
      logs,
      alerts,
      deploy,
    }),
  });

  const now = new Date().toLocaleTimeString();
  document.querySelector(".text-xs.text-slate-500").innerText =
    "Generated at " + now;


  console.log("response received");

  const data = await response.json();
  console.log("AI response:", data);

  /* ---------- DYNAMIC UI BINDING ---------- */

  document.getElementById("classification").innerText = data.classification;
  document.getElementById("severity").innerText = data.severity;
  document.getElementById("reasoning").innerText = data.reasoning;
  document.getElementById("summaryText").innerText = data.summary;
  document.getElementById("rootCauseText").innerText = data.root_cause;

  const confidence = parseInt(data.confidence) || 70;

  document.getElementById("severityScore").innerText =
  data.severity_score + "/100";

  document.getElementById("confidenceValue").innerText = confidence + "%";
  document.getElementById("confidenceBar").style.width = confidence + "%";



  /* ---------- SIGNALS ---------- */

  const signalList = document.getElementById("signalsList");
  signalList.innerHTML = "";

  data.signals.forEach(signal => {
    const li = document.createElement("li");
    li.className = "text-sm text-slate-300";
    li.innerText = signal;
    signalList.appendChild(li);
  });

  /* ---------- RUNBOOK ---------- */

  const runbookList = document.getElementById("runbookList");
  runbookList.innerHTML = "";

  data.runbook.forEach((step, index) => {
    const li = document.createElement("li");
    li.className = "text-sm text-slate-300";
    li.innerText = `${index + 1}. ${step}`;
    runbookList.appendChild(li);
  });

  /* ---------- SIMILAR INCIDENT ---------- */

  if (data.similar_incident) {
    document.getElementById("similarIncident").innerText =
      data.similar_incident.title + " — " +
      data.similar_incident.resolution;
  }


  const timeline = document.getElementById("timelineList");
  timeline.innerHTML = "";

  if (data.timeline) {
    data.timeline.forEach(step => {
      const div = document.createElement("div");
      div.innerText = "• " + step;
      timeline.appendChild(div);
    });
  }

  btn.innerText = "Analyze Incident";
  btn.disabled = false;

});
