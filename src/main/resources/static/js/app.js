(() => {
  const demoJobs = [
    { id: 1, title: "Java Software Engineer", company: "Deloitte", location: "Pune, India", skills: "Java, Spring Boot, AWS, Microservices, REST APIs, DevOps", salary: 0, postedDate: new Date().toISOString().slice(0, 10), description: "Deloitte India is hiring Java + AWS developers for its Pune engineering team. You will create reliable backend services and grow with experienced technology professionals." },
    { id: 2, title: "Senior Software Engineer (Java)", company: "Mastercard", location: "Pune, India", skills: "Java, Spring Boot, Kubernetes, APIs", salary: 0, postedDate: "2026-07-26", description: "Build payment platform services for a global technology organization." },
    { id: 3, title: "Java & Cloud Software Engineer", company: "MSCI", location: "Pune, India", skills: "Java, AWS, Cloud, Microservices", salary: 0, postedDate: "2026-07-20", description: "Create cloud services and automation tooling for investment technology products." },
    { id: 4, title: "Backend Engineer", company: "Turing", location: "Bengaluru, India", skills: "Java, Distributed Systems, REST APIs", salary: 0, postedDate: "2026-07-17", description: "Contribute to scalable systems and well-crafted developer experiences." }
  ];
  let jobs = [...demoJobs];
  let activeJob = jobs[0];
  let savedJobs = new Set(JSON.parse(localStorage.getItem("hiring4u-saved-jobs") || "[]"));
  const $ = (selector) => document.querySelector(selector);
  const initials = (name) => (name || "H").trim().charAt(0).toUpperCase();

  function text(id, value) { $(id).textContent = value; }
  function dateLabel(value) {
    if (!value) return "Posted recently";
    const days = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 86400000));
    return days === 0 ? "Posted today" : `Posted ${days} day${days === 1 ? "" : "s"} ago`;
  }
  function companyFor(job) { return job.recruiter?.companyName || job.company || "Hiring4U partner"; }
  function skillsFor(job) { return (job.requireskills || job.skills || "Java, Spring Boot, AWS, Microservices").split(/[,|]/).map(skill => skill.trim()).filter(Boolean).slice(0, 9); }
  function formatSalary(job) { return Number(job.salary) > 0 ? `₹${Number(job.salary).toLocaleString("en-IN")} per year` : "Competitive"; }
  function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("show"); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 3200); }

  function renderSimilar() {
    const related = jobs.filter(job => String(job.id) !== String(activeJob.id)).slice(0, 4);
    $("#similar-jobs").innerHTML = related.map(job => `<button class="similar-job" data-job-id="${job.id}" aria-current="false"><h3>${job.title}</h3><p>${companyFor(job)}</p><span>⌖ ${job.location || "India"}</span></button>`).join("") || "<p class='muted'>More matching jobs are on their way.</p>";
  }
  function selectJob(job) {
    activeJob = job;
    const company = companyFor(job);
    text("#job-title", job.title || "Software Engineer"); text("#company-name", company); text("#job-location", job.location || "India"); text("#posted-date", dateLabel(job.postedDate)); text("#salary-label", formatSalary(job)); text("#job-intro", job.description || "Explore a great opportunity from one of our trusted hiring partners.");
    text("#hero-mark", initials(company)); text("#about-mark", initials(company)); text("#about-company", company);
    const skills = skillsFor(job); $("#skill-list").innerHTML = skills.map(skill => `<span class="skill">${skill}</span>`).join("");
    $("#description-content").innerHTML = `<p>${job.description || "This team is looking for a thoughtful engineer who enjoys solving practical, customer-facing problems."}</p><h3>What you’ll do</h3><ul><li>Develop and maintain reliable software services with your team.</li><li>Build well-designed APIs and integrate cloud capabilities where needed.</li><li>Improve quality, performance and security through continuous delivery.</li><li>Collaborate in an inclusive, agile environment.</li></ul><h3>What you’ll bring</h3><p>Experience or a strong interest in ${skills.slice(0, 4).join(", ")}, paired with clear communication and a learning mindset.</p>`;
    const isSaved = savedJobs.has(String(job.id)); $("#save-job").innerHTML = `${isSaved ? "♥" : "♡"} <span>${isSaved ? "Saved" : "Save job"}</span>`; $("#save-job").setAttribute("aria-pressed", isSaved);
    document.title = `${job.title} | Hiring4U`; renderSimilar(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function filterJobs(keyword, location) {
    const query = keyword.trim().toLowerCase(); const place = location.trim().toLowerCase();
    const matches = jobs.filter(job => `${job.title} ${companyFor(job)} ${skillsFor(job).join(" ")}`.toLowerCase().includes(query) && (job.location || "").toLowerCase().includes(place));
    if (!matches.length) { showToast("No exact matches yet — showing featured roles."); return; }
    selectJob(matches[0]); showToast(`${matches.length} matching role${matches.length === 1 ? "" : "s"} found.`);
  }
  async function fetchJobs() {
    try {
      const response = await fetch("/candidate/jobs", { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Jobs endpoint unavailable");
      const apiJobs = await response.json();
      if (Array.isArray(apiJobs) && apiJobs.length) { jobs = apiJobs.map(job => ({ ...job, company: companyFor(job) })); selectJob(jobs[0]); }
    } catch (_) { renderSimilar(); }
  }
  $("#similar-jobs").addEventListener("click", event => { const item = event.target.closest("[data-job-id]"); if (!item) return; const job = jobs.find(candidate => String(candidate.id) === item.dataset.jobId); if (job) selectJob(job); });
  $("#search-form").addEventListener("submit", event => { event.preventDefault(); filterJobs($("#keyword").value, $("#location").value); });
  $("#save-job").addEventListener("click", () => { const id = String(activeJob.id); savedJobs.has(id) ? savedJobs.delete(id) : savedJobs.add(id); localStorage.setItem("hiring4u-saved-jobs", JSON.stringify([...savedJobs])); selectJob(activeJob); showToast(savedJobs.has(id) ? "Job saved to your profile." : "Job removed from saved roles."); });
  $("#quick-apply").addEventListener("click", () => { text("#apply-copy", `Apply to ${activeJob.title} at ${companyFor(activeJob)}.`); $("#form-status").textContent = ""; $("#apply-dialog").showModal(); });
  $("#application-form").addEventListener("submit", async event => { event.preventDefault(); const status = $("#form-status"); status.textContent = "Sending your application…"; try { const response = await fetch("/candidate/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jobId: activeJob.id }) }); const message = await response.text(); if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? "Please sign in as a candidate before applying." : message || "We could not send your application."); $("#apply-dialog").close(); showToast(message || "Application sent successfully."); } catch (error) { status.textContent = error.message; } });
  renderSimilar(); fetchJobs();
})();
