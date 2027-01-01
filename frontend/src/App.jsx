
import { useState, useRef, useEffect } from "react";
import "./App.css";

const API_URL = "https://portai-backend-xdtn.onrender.com";
const templates = ["purple", "blue", "dark", "minimal"];

function safeURL(url = "") {
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[c]);
}

function getPortfolioHTML(profile, projects, certificates, template) {
  const name = escapeHTML(profile.name || "Your Name");
  const role = escapeHTML(profile.role || "Professional");
  const about = escapeHTML(profile.about);
  const education = escapeHTML(profile.education);
  const email = escapeHTML(profile.email);
  const photo = profile.profileImage || "";
  const photoShape = profile.profileImageShape || "circle";

  const skills = profile.skills.split(",").map(s => s.trim()).filter(Boolean);

  const photoHTML = photo
    ? `<img class="profile-photo ${photoShape}" src="${photo}" alt="${name}">`
    : `<div class="profile-letter ${photoShape}">${name.charAt(0)}</div>`;

  const projectHTML = projects.filter(p => p.name.trim()).map(p => {
    const link = safeURL(p.link);
    return `<article class="project">
      <h3>${escapeHTML(p.name)}</h3>
      <p>${escapeHTML(p.description)}</p>
      ${link ? `<a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer">View Project ↗</a>` : ""}
    </article>`;
  }).join("");

  const certificateHTML = certificates.filter(c => c.name.trim()).map(c => `
    <article class="certificate">
      ${c.image ? `<img src="${c.image}" alt="${escapeHTML(c.name)}">` : ""}
      <h3>${escapeHTML(c.name)}</h3>
    </article>
  `).join("");

  const sections = `
    ${education ? `<section id="education"><h2>Education</h2><p>${education}</p></section>` : ""}
    ${skills.length ? `<section id="skills"><h2>Technical Skills</h2><div class="skills">${skills.map(s => `<span>${escapeHTML(s)}</span>`).join("")}</div></section>` : ""}
    ${projectHTML ? `<section id="projects"><h2>My Projects</h2><div class="grid">${projectHTML}</div></section>` : ""}
    ${certificateHTML ? `<section id="certificates"><h2>Certificates</h2><div class="grid">${certificateHTML}</div></section>` : ""}
  `;

  let content = "";

  if (template === "purple") {
    content = `
      <header class="purple-hero">
        <div>
          <small>WELCOME TO MY PORTFOLIO</small>
          <h1>Hello, I'm <span>${name}</span></h1>
          <h3>${role}</h3>
          <p>${about || "Welcome to my portfolio."}</p>
          ${email ? `<p class="email-display">Email: ${email}</p><a class="contact" href="mailto:${email}">Contact Me ↗</a>` : ""}
        </div>
        ${photoHTML}
      </header>
      <main class="purple-main">${sections}</main>
    `;
  } else if (template === "blue") {
    content = `
      <nav class="blue-nav">
        <strong>${name}</strong>
        <div><a href="#education">Education</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#certificates">Certificates</a></div>
      </nav>
      <header class="blue-hero">
        <div>
          <small>PROFILE / INTRODUCTION</small>
          <h1>${name}</h1>
          <h3>${role}</h3>
          <p>${about || "Welcome to my professional portfolio."}</p>
          ${email ? `<p class="email-display">Email: ${email}</p><a class="contact" href="mailto:${email}">Get in Touch ↗</a>` : ""}
        </div>
        ${photoHTML}
      </header>
      <main class="blue-main">${sections}</main>
    `;
  } else if (template === "dark") {
    content = `
      <div class="dark-layout">
        <aside class="dark-sidebar">
          ${photoHTML}
          <h2>${name}</h2><p>${role}</p><hr>
          <a href="#education">Education</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#certificates">Certificates</a>
          ${email ? `<p class="email-display">Email: ${email}</p><a href="mailto:${email}">Contact Me ↗</a>` : ""}
        </aside>
        <main class="dark-main">
          <header class="dark-hero">
            <small>● SYSTEM ONLINE</small>
            <h1>Building<br><span>Something Great.</span></h1>
            <h3>${role}</h3><p>${about || "Welcome to my developer portfolio."}</p>
          </header>
          ${sections}
        </main>
      </div>
    `;
  } else {
    content = `
      <nav class="minimal-nav"><strong>${name}</strong><span>${role}</span></nav>
      <header class="minimal-hero">
        ${photoHTML}
        <small>PERSONAL PORTFOLIO</small>
        <h1>Thoughtful work.<br>Meaningful ideas.</h1>
        <h3>${name}</h3><p>${about || "Welcome to my portfolio."}</p>
        ${email ? `<p class="email-display">Email: ${email}</p><a class="contact" href="mailto:${email}">Get in touch ↗</a>` : ""}
      </header>
      <main class="minimal-main">${sections}</main>
    `;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${name} | Portfolio</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;line-height:1.7}
a{text-decoration:none}.profile-photo,.profile-letter{width:150px;height:150px;object-fit:cover;border-radius:50%;flex-shrink:0}.profile-photo.square,.profile-letter.square{border-radius:12px}.profile-photo.circle,.profile-letter.circle{border-radius:50%}
.profile-letter{display:grid;place-items:center;font-size:65px;font-weight:bold;background:#a78bfa;color:white}
section{padding:25px;margin:20px 0;border-radius:12px}section h2{margin-top:0}
.skills{display:flex;flex-wrap:wrap;gap:10px}.skills span{padding:8px 14px;border-radius:20px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}
.project,.certificate{padding:18px;border-radius:10px;min-width:0}
.project a{font-weight:bold}.certificate img{width:100%;max-height:220px;object-fit:contain}
.contact{display:inline-block;padding:10px 18px;border-radius:7px;margin-top:12px}.email-display{margin:10px 0 4px;overflow-wrap:anywhere;font-size:14px}
.purple-hero{padding:65px 9%;display:flex;align-items:center;justify-content:space-between;gap:30px;background:linear-gradient(135deg,#26133f,#7548d8);color:white}
.purple-hero h1{font-size:45px}.purple-hero h1 span{color:#d8b9ff}.purple-hero .contact{background:white;color:#6335b6}
.purple-main{max-width:1100px;margin:auto;padding:30px 7%}.purple-main section{background:white;box-shadow:0 5px 20px #0001}.purple-main h2{color:#7548d8}
body.purple{background:#f7f3ff;color:#29213c}.purple .skills span{background:#eee7ff;color:#6335b6}.purple .project,.purple .certificate{background:#f7f3ff}.purple .project a{color:#7548d8}
.blue-nav{padding:20px 7%;display:flex;justify-content:space-between;gap:15px;background:white}.blue-nav div{display:flex;gap:18px;flex-wrap:wrap}
.blue-hero{padding:60px 9%;display:flex;justify-content:space-between;align-items:center;gap:30px;background:#e6f0ff}.blue-hero h1{font-size:45px;color:#12376c}.blue-hero h3{color:#2563eb}.blue-hero .contact{background:#2563eb;color:white}
.blue-main{max-width:1100px;margin:auto;padding:30px 7%}.blue-main section{background:white;border:1px solid #dce5ef}.blue-main h2{color:#1d4ed8}
body.blue{background:#f3f7fc;color:#19304c}.blue .skills span{background:#e8f1ff;color:#1d4ed8}.blue .project,.blue .certificate{background:#f3f7fc}
.dark-layout{display:grid;grid-template-columns:250px minmax(0,1fr);min-height:100vh}.dark-sidebar{padding:30px;background:#171d2a;position:sticky;top:0;height:100vh;color:#e5e7eb}.dark-sidebar .profile-photo,.dark-sidebar .profile-letter{width:100px;height:100px}.dark-sidebar h2{font-size:20px}.dark-sidebar a{display:block;color:#cbd5e1;padding:10px 0}
.dark-main{padding:40px 7%;min-width:0}.dark-hero{padding:25px 0 55px}.dark-hero h1{font-size:55px;line-height:1.15}.dark-hero h1 span{color:#a78bfa}.dark-hero p{max-width:650px}
body.dark{background:#10141e;color:#e5e7eb}.dark-main section{border-top:1px solid #374151}.dark-main section h2{color:#c4b5fd}.dark .skills span{background:#29253b;color:#ddd6fe}.dark .project,.dark .certificate{background:#1b2332;border:1px solid #374151}.dark .project a{color:#c4b5fd}
.minimal-nav{padding:25px 9%;display:flex;justify-content:space-between;border-bottom:1px solid #eee}.minimal-hero{padding:65px 12%;border-bottom:1px solid #eee}.minimal-hero .profile-photo,.minimal-hero .profile-letter{display:block;margin-bottom:25px}.minimal-hero h1{font:normal 55px Georgia,serif;line-height:1.2}.minimal-hero p{max-width:650px;color:#666}.minimal-hero .contact{border:1px solid #222;color:#222}
.minimal-main{max-width:950px;margin:auto;padding:30px 8%}.minimal-main section{border-bottom:1px solid #eee}.minimal-main h2{font:normal 30px Georgia,serif}
body.minimal{background:white;color:#252525}.minimal .skills span{background:#f1f1f1;color:#333}.minimal .project,.minimal .certificate{background:#fafafa;border:1px solid #eee}.minimal .project a{color:#222}
footer{text-align:center;padding:25px}
@media(max-width:700px){.purple-hero,.blue-hero{flex-direction:column;align-items:flex-start}.dark-layout{grid-template-columns:1fr}.dark-sidebar{position:static;height:auto}.grid{grid-template-columns:1fr}.profile-photo,.profile-letter{width:110px;height:110px}.minimal-hero h1,.dark-hero h1{font-size:38px}.blue-nav{flex-direction:column}}
</style>
</head>
<body class="${template}">
${content}
<footer>Designed with PortAI · ${name}</footer>
</body></html>`;
}

function PublicPortfolio({ portfolioId }) {
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchPortfolio() {
      try {
        if (!/^\d+$/.test(portfolioId || "")) {
          throw new Error("This portfolio link is invalid.");
        }

        const response = await fetch(`${API_URL}/portfolio/${portfolioId}`);
        if (!response.ok) {
          throw new Error(response.status === 404
            ? "This portfolio could not be found."
            : "Unable to load this portfolio. Please try again.");
        }

        const data = await response.json();
        if (!cancelled) setPortfolio(data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Unable to load portfolio.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchPortfolio();
    return () => { cancelled = true; };
  }, [portfolioId]);

  if (loading) {
    return <div style={{ padding: 40, textAlign: "center" }}>Loading portfolio...</div>;
  }

  if (error || !portfolio) {
    return (
      <div style={{ padding: 40, textAlign: "center", fontFamily: "Arial, sans-serif" }}>
        <h2>{error || "Portfolio not found."}</h2>
        <a href="/">Open PortAI</a>
      </div>
    );
  }

  const profile = {
    name: "", role: "", email: "", education: "", about: "", skills: "",
    profileImage: "", profileImageShape: "circle", ...(portfolio.profile || {})
  };
  const html = getPortfolioHTML(
    profile,
    Array.isArray(portfolio.projects) ? portfolio.projects : [],
    Array.isArray(portfolio.certificates) ? portfolio.certificates : [],
    templates.includes(portfolio.template) ? portfolio.template : "purple"
  );

  return (
    <iframe
      title="Public portfolio"
      srcDoc={html}
      sandbox="allow-same-origin"
      style={{ display: "block", width: "100%", height: "100vh", border: 0 }}
    />
  );
}

function BuilderApp() {
  const [started, setStarted] = useState(false);
  const [profile, setProfile] = useState({
    name: "", role: "", email: "", education: "",
    about: "", skills: "", profileImage: "", profileImageShape: "circle"
  });
  const [projects, setProjects] = useState([]);
  const [editingProjectIndex, setEditingProjectIndex] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [template, setTemplate] = useState("purple");
  const [portfolioId, setPortfolioId] = useState(localStorage.getItem("portfolioId") || "");
  const [loadId, setLoadId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [cropSource, setCropSource] = useState("");
  const [cropZoom, setCropZoom] = useState(1);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropShape, setCropShape] = useState("circle");
  const cropStageRef = useRef(null);
  const dragRef = useRef(null);

  function updateProfile(e) {
    setProfile(old => ({ ...old, [e.target.name]: e.target.value }));
  }

  function uploadProfilePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please upload a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Profile photo must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCropSource(reader.result);
      setCropZoom(1);
      setCropX(0);
      setCropY(0);
      setCropShape(profile.profileImageShape || "circle");
      setMessage("");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function saveCroppedPhoto() {
    if (!cropSource) return;
    const image = new Image();
    image.onload = () => {
      const outputSize = 500;
      const stageSize = 300;
      const baseScale = Math.max(outputSize / image.naturalWidth, outputSize / image.naturalHeight);
      const drawWidth = image.naturalWidth * baseScale * cropZoom;
      const drawHeight = image.naturalHeight * baseScale * cropZoom;
      const x = (outputSize - drawWidth) / 2 + cropX * (outputSize / stageSize);
      const y = (outputSize - drawHeight) / 2 + cropY * (outputSize / stageSize);
      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;
      const context = canvas.getContext("2d");
      context.drawImage(image, x, y, drawWidth, drawHeight);
      const adjustedPhoto = canvas.toDataURL("image/jpeg", 0.88);
      setProfile(old => ({
        ...old,
        profileImage: adjustedPhoto,
        profileImageShape: cropShape
      }));
      setCropSource("");
      setMessage("Profile photo saved successfully!");
    };
    image.src = cropSource;
  }

  function startPhotoDrag(event) {
    event.preventDefault();
    dragRef.current = { startX: event.clientX, startY: event.clientY, x: cropX, y: cropY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePhoto(event) {
    if (!dragRef.current) return;
    setCropX(dragRef.current.x + event.clientX - dragRef.current.startX);
    setCropY(dragRef.current.y + event.clientY - dragRef.current.startY);
  }

  function stopPhotoDrag() {
    dragRef.current = null;
  }

  function addProject() {
    const newIndex = projects.length;
    setProjects(old => [...old, { name: "", description: "", link: "" }]);
    setEditingProjectIndex(newIndex);
    setMessage("Enter the new project details, then save.");
  }

  function updateProject(index, field, value) {
    setProjects(old => old.map((p, i) => i === index ? { ...p, [field]: value } : p));
  }

  function saveProjectEdit(index) {
    if (!projects[index]?.name.trim()) {
      setMessage("Please enter a project name before saving.");
      return;
    }
    setEditingProjectIndex(null);
    setMessage("Project saved successfully!");
  }

  function cancelProjectEdit(index) {
    const project = projects[index];
    if (project && !project.name.trim() && !project.description.trim() && !project.link.trim()) {
      setProjects(old => old.filter((_, i) => i !== index));
    }
    setEditingProjectIndex(null);
    setMessage("Project editing cancelled.");
  }

  function removeProject(index) {
    setProjects(old => old.filter((_, i) => i !== index));
    setEditingProjectIndex(current => {
      if (current === null) return null;
      if (current === index) return null;
      return current > index ? current - 1 : current;
    });
    setMessage("Project removed.");
  }

  function addCertificate() {
    setCertificates(old => [...old, { name: "", image: "" }]);
  }

  function uploadCertificate(index, event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Upload JPG, PNG or WebP certificate images only.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setMessage("Certificate image must be smaller than 1 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCertificates(old => old.map((c, i) =>
        i === index ? { ...c, image: reader.result } : c
      ));
      setMessage("");
    };
    reader.readAsDataURL(file);
  }

  async function generateAbout() {
    if (!profile.role.trim()) {
      setMessage("Enter your professional role first.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/generate-about`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          role: profile.role,
          education: profile.education,
          skills: profile.skills,
          projects: projects.map(p => p.name).filter(Boolean).join(", ")
        })
      });
      if (!response.ok) throw new Error("Could not generate About Me.");
      const data = await response.json();
      setProfile(old => ({ ...old, about: data.about }));
      setMessage("About Me generated successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function savePortfolio() {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/portfolio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, projects, certificates, template })
      });
      if (!response.ok) throw new Error("Could not save portfolio.");
      const data = await response.json();
      setPortfolioId(String(data.id));
      localStorage.setItem("portfolioId", String(data.id));
      setMessage(`Portfolio saved successfully! Your ID is ${data.id}`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function copyShareLink() {
    if (!portfolioId) {
      setMessage("Please save your portfolio first.");
      return;
    }

    const shareLink = `${window.location.origin}/?portfolio=${encodeURIComponent(portfolioId)}`;
    try {
      await navigator.clipboard.writeText(shareLink);
      setMessage("Public portfolio link copied successfully!");
    } catch {
      setMessage(`Copy this link: ${shareLink}`);
    }
  }

  async function loadPortfolio() {
    const id = loadId.trim() || portfolioId;
    if (!/^\d+$/.test(id)) {
      setMessage("Enter a valid Portfolio ID.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/portfolio/${id}`);
      if (!response.ok) throw new Error("Portfolio not found.");
      const data = await response.json();
      const p = data.profile || data;

      setProfile({
        name: p.name || "",
        role: p.role || "",
        email: p.email || "",
        education: p.education || "",
        about: p.about || "",
        skills: p.skills || "",
        profileImage: p.profileImage || "",
        profileImageShape: p.profileImageShape || "circle"
      });

      setEditingProjectIndex(null);

      setProjects((data.projects || []).map(item => ({
        name: item.name || "",
        description: item.description || "",
        link: item.link || ""
      })));

      setCertificates((data.certificates || []).map(item =>
        typeof item === "string"
          ? { name: item, image: "" }
          : { name: item.name || "", image: item.image || "" }
      ));

      setTemplate(templates.includes(data.template) ? data.template : "purple");
      setPortfolioId(String(id));
      localStorage.setItem("portfolioId", String(id));
      setStarted(true);
      setMessage("Portfolio loaded successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadPortfolio() {
    const html = getPortfolioHTML(profile, projects, certificates, template);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "My-Portfolio.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Portfolio downloaded successfully!");
  }

  const skills = profile.skills.split(",").map(s => s.trim()).filter(Boolean);
  const visibleProjects = projects.filter(p => p.name.trim());
  const visibleCertificates = certificates.filter(c => c.name.trim());

  const photoElement = profile.profileImage
    ? <img className={`pv-profile-photo ${profile.profileImageShape === "square" ? "square" : "circle"}`} src={profile.profileImage} alt="Profile" />
    : <div className={`pv-profile-letter ${profile.profileImageShape === "square" ? "square" : "circle"}`}>{(profile.name || "P").charAt(0).toUpperCase()}</div>;
  function openPortfolioPreview() {
  const html = getPortfolioHTML(
    profile,
    projects,
    certificates,
    template
  );

  const previewWindow = window.open("", "_blank");

  if (!previewWindow) {
    setMessage("Please allow pop-ups in your browser to preview.");
    return;
  }

  previewWindow.document.open();
  previewWindow.document.write(html);
  previewWindow.document.close();

  setMessage("Portfolio preview opened in a new tab!");
}
  function renderSections() {
    return (
      <>
        {profile.education && <section className="pv-section"><h2>Education</h2><p>{profile.education}</p></section>}

        {skills.length > 0 && (
          <section className="pv-section">
            <h2>Technical Skills</h2>
            <div className="pv-skills">{skills.map((s, i) => <span key={i}>{s}</span>)}</div>
          </section>
        )}

        {visibleProjects.length > 0 && (
          <section className="pv-section">
            <h2>My Projects</h2>
            <div className="pv-grid">
              {visibleProjects.map((p, i) => (
                <article className="pv-card" key={i}>
                  <h3>{p.name}</h3><p>{p.description}</p>
                  {safeURL(p.link) && <a href={safeURL(p.link)} target="_blank" rel="noreferrer">View Project ↗</a>}
                </article>
              ))}
            </div>
          </section>
        )}

        {visibleCertificates.length > 0 && (
          <section className="pv-section">
            <h2>Certificates</h2>
            <div className="pv-grid">
              {visibleCertificates.map((c, i) => (
                <article className="pv-card" key={i}>
                  {c.image && <img src={c.image} alt={c.name} />}
                  <h3>{c.name}</h3>
                </article>
              ))}
            </div>
          </section>
        )}
      </>
    );
  }

  function renderPreview() {
    if (template === "purple") {
      return (
        <div className="pv-purple">
          <header className="pv-purple-hero">
            <div>
              <small>WELCOME TO MY PORTFOLIO</small>
              <h1>Hello, I'm <span>{profile.name || "Your Name"}</span></h1>
              <h3>{profile.role || "Your Professional Role"}</h3>
              <p>{profile.about || "Write something about yourself."}</p>
              {profile.email && <div className="contact-details"><p>Email: {profile.email}</p><a href={`mailto:${profile.email}`}>Contact Me ↗</a></div>}
            </div>
            {photoElement}
          </header>
          <main className="pv-purple-main">{renderSections()}</main>
        </div>
      );
    }

    if (template === "blue") {
      return (
        <div className="pv-blue">
          <nav className="pv-blue-nav"><strong>{profile.name || "Your Name"}</strong><span>PORTFOLIO</span></nav>
          <header className="pv-blue-hero">
            <div>
              <small>PROFILE / INTRODUCTION</small>
              <h1>{profile.name || "Your Name"}</h1>
              <h3>{profile.role || "Your Professional Role"}</h3>
              <p>{profile.about || "Welcome to my professional portfolio."}</p>
              {profile.email && <div className="contact-details"><p>Email: {profile.email}</p><a href={`mailto:${profile.email}`}>Get in Touch ↗</a></div>}
            </div>
            {photoElement}
          </header>
          <main className="pv-blue-main">{renderSections()}</main>
        </div>
      );
    }

    if (template === "dark") {
      return (
        <div className="pv-dark">
          <aside className="pv-dark-side">
            {photoElement}
            <h3>{profile.name || "Your Name"}</h3>
            <p>{profile.role || "Developer"}</p>
            <hr />
            <span>01 / EDUCATION</span><span>02 / SKILLS</span>
            <span>03 / PROJECTS</span><span>04 / CERTIFICATES</span>
            {profile.email && <div className="contact-details"><p>Email: {profile.email}</p><a href={`mailto:${profile.email}`}>Contact ↗</a></div>}
          </aside>
          <main className="pv-dark-main">
            <header className="pv-dark-hero">
              <small>● SYSTEM ONLINE</small>
              <h1>Building<br /><span>Something Great.</span></h1>
              <h3>{profile.role || "Your Professional Role"}</h3>
              <p>{profile.about || "Welcome to my developer portfolio."}</p>
            </header>
            {renderSections()}
          </main>
        </div>
      );
    }

    return (
      <div className="pv-minimal">
        <nav className="pv-minimal-nav"><strong>{profile.name || "Your Name"}</strong><span>{profile.role || "Professional"}</span></nav>
        <header className="pv-minimal-hero">
          {photoElement}
          <small>PERSONAL PORTFOLIO</small>
          <h1>Thoughtful work.<br />Meaningful ideas.</h1>
          <h3>{profile.name || "Your Name"}</h3>
          <p>{profile.about || "Welcome to my portfolio."}</p>
          {profile.email && <div className="contact-details"><p>Email: {profile.email}</p><a href={`mailto:${profile.email}`}>Get in touch ↗</a></div>}
        </header>
        <main className="pv-minimal-main">{renderSections()}</main>
      </div>
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo"><span className="logo-icon">P</span>PortAI</div>
        {started && <button className="back-home" onClick={() => setStarted(false)}>Home</button>}
      </nav>

      {!started ? (
        <main className="hero">
          <div className="hero-content">
            <span className="tag">AI POWERED PORTFOLIO BUILDER</span>
            <h1>Build Your Professional <span>Portfolio Website</span></h1>
            <p>Create your own portfolio with AI. Showcase your skills, projects and certificates using professional designs.</p>
            <button className="primary" onClick={() => setStarted(true)}>Get Started →</button>
          </div>
          <div className="preview landing-preview">
            <div className="browser-bar"><span></span><span></span><span></span><p>My Portfolio Preview</p></div>
            <div className="preview-body">
              <div className="avatar">P</div>
              <h2>Your Name</h2><p>AI & ML Student</p>
              <div className="chips"><span>Python</span><span>AI & ML</span><span>React</span></div>
              <div className="project-card"><h4>My Projects</h4><p>Your projects will appear here.</p></div>
            </div>
          </div>
        </main>
      ) : (
        <main className="dashboard">
          <div className="dashboard-heading">
            <span className="tag">PORTAI BUILDER</span>
            <h1>Create Your Portfolio</h1>
            <p>Enter your details and customize your portfolio design.</p>
          </div>

          <div className="dashboard-grid">
            <div className="form-panel">
              <h2>Personal Information</h2>

              <label>Profile Photo (One photo only)</label>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadProfilePhoto} />
              <p className="hint">Choose one JPG, PNG or WebP photo (maximum 5 MB). Adjust it before saving.</p>

              {profile.profileImage && (
                <div className="profile-upload-preview">
                  <img className={profile.profileImageShape === "square" ? "square" : "circle"} src={profile.profileImage} alt="Your profile" />
                  <div className="profile-photo-actions">
                    <span className="hint">Your current profile photo</span>
                    <button type="button" className="remove-btn" onClick={() => setProfile(old => ({ ...old, profileImage: "" }))}>Remove Photo</button>
                  </div>
                </div>
              )}

              {cropSource && (
                <div className="crop-editor">
                  <h3>Adjust Your Profile Photo</h3>
                  <p className="hint">Drag the photo to move it. Use the zoom slider to adjust it.</p>
                  <div
                    className={`crop-stage ${cropShape}`}
                    ref={cropStageRef}
                    onPointerDown={startPhotoDrag}
                    onPointerMove={movePhoto}
                    onPointerUp={stopPhotoDrag}
                    onPointerCancel={stopPhotoDrag}
                  >
                   <img
  src={cropSource}
  alt="Adjustable crop"
  draggable="false"
  onLoad={(e) => {
    const img = e.currentTarget;
    const scale = Math.max(
      300 / img.naturalWidth,
      300 / img.naturalHeight
    );

    img.style.width = `${img.naturalWidth * scale}px`;
    img.style.height = `${img.naturalHeight * scale}px`;
  }}
  style={{
    transform: `translate(calc(-50% + ${cropX}px), calc(-50% + ${cropY}px)) scale(${cropZoom})`
  }}
/>
                  </div>

                  <label>Photo Shape</label>
                  <div className="crop-shape-options">
                    <button type="button" className={cropShape === "circle" ? "shape-btn active" : "shape-btn"} onClick={() => setCropShape("circle")}>Circular</button>
                    <button type="button" className={cropShape === "square" ? "shape-btn active" : "shape-btn"} onClick={() => setCropShape("square")}>Square</button>
                  </div>

                  <label>Zoom: {cropZoom.toFixed(1)}x</label>
                  <input
                    className="crop-zoom"
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={cropZoom}
                    onChange={e => setCropZoom(Number(e.target.value))}
                  />

                  <div className="crop-actions">
                    <button type="button" className="secondary" onClick={() => { setCropSource(""); setMessage("Photo adjustment cancelled."); }}>Cancel</button>
                    <button type="button" className="primary" onClick={saveCroppedPhoto}>Save Photo</button>
                  </div>
                </div>
              )}

              {[
                ["name", "Full Name", "Enter your full name"],
                ["role", "Professional Role", "Example: AI & ML Student"],
                ["email", "Email Address", "Enter your email"],
                ["education", "Education", "Enter your education details"]
              ].map(([field, label, placeholder]) => (
                <div key={field}>
                  <label>{label}</label>
                  <input name={field} value={profile[field]} onChange={updateProfile} placeholder={placeholder} type={field === "email" ? "email" : "text"} />
                </div>
              ))}

              <div className="form-divider"></div>
              <h2>About Me</h2>
              <textarea name="about" rows="5" value={profile.about} onChange={updateProfile} placeholder="Write something about yourself..." />
              <button className="secondary" onClick={generateAbout} disabled={loading}>✨ Generate About Me with AI</button>

              <div className="form-divider"></div>
              <h2>Technical Skills</h2>
              <input name="skills" value={profile.skills} onChange={updateProfile} placeholder="Python, Java, HTML, CSS, React" />
              <p className="hint">Separate skills using commas.</p>

              <div className="form-divider"></div>
              <h2>My Projects</h2>
              {projects.map((project, index) => (
                <div className="item-form" key={index}>
                  <div className="item-heading">
                    <h3>Project {index + 1}</h3>
                    {editingProjectIndex !== index && (
                      <div className="project-actions">
                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => setEditingProjectIndex(index)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => removeProject(index)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {editingProjectIndex === index ? (
                    <>
                      <label>Project Name</label>
                      <input
                        value={project.name}
                        onChange={e => updateProject(index, "name", e.target.value)}
                        placeholder="Project name"
                      />

                      <label>Description</label>
                      <textarea
                        rows="3"
                        value={project.description}
                        onChange={e => updateProject(index, "description", e.target.value)}
                        placeholder="Project description"
                      />

                      <label>GitHub / Live Demo Link</label>
                      <input
                        value={project.link}
                        onChange={e => updateProject(index, "link", e.target.value)}
                        placeholder="https://github.com/username/project"
                      />

                      <div className="project-edit-actions">
                        <button
                          type="button"
                          className="save-edit-btn"
                          onClick={() => saveProjectEdit(index)}
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          className="cancel-edit-btn"
                          onClick={() => cancelProjectEdit(index)}
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="project-display">
                      <h4>{project.name || "Untitled project"}</h4>
                      <p>{project.description || "No description added."}</p>
                      {safeURL(project.link) ? (
                        <a href={safeURL(project.link)} target="_blank" rel="noreferrer">
                          Open Project Link ↗
                        </a>
                      ) : (
                        <span className="hint">No valid project link added.</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
              <button className="add-btn" onClick={addProject}>+ Add Project</button>

              <div className="form-divider"></div>
              <h2>Certificates</h2>
              {certificates.map((certificate, index) => (
                <div className="item-form" key={index}>
                  <div className="item-heading">
                    <h3>Certificate {index + 1}</h3>
                    <button className="remove-btn" onClick={() => setCertificates(old => old.filter((_, i) => i !== index))}>Remove</button>
                  </div>
                  <label>Certificate Name</label>
                  <input value={certificate.name} onChange={e => setCertificates(old => old.map((c, i) => i === index ? { ...c, name: e.target.value } : c))} placeholder="Certificate name" />
                  <label>Upload Certificate Image</label>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => uploadCertificate(index, e)} />
                  <p className="hint">JPG, PNG or WebP. Maximum 1 MB.</p>
                  {certificate.image && <img className="certificate-upload-preview" src={certificate.image} alt="Certificate" />}
                </div>
              ))}
              <button className="add-btn" onClick={addCertificate}>+ Add Certificate</button>

              <div className="form-divider"></div>
              <h2>Choose Your Design</h2>
              <div className="template-options">
                {[
                  ["purple", "Modern Purple", "Creative layout"],
                  ["blue", "Professional Blue", "Corporate layout"],
                  ["dark", "Dark Developer", "Developer layout"],
                  ["minimal", "Minimal White", "Elegant layout"]
                ].map(([value, title, description]) => (
                  <button key={value} className={`template-btn ${template === value ? "active" : ""}`} onClick={() => setTemplate(value)}>
                    <span className={`template-swatch ${value}-swatch`}></span>
                    {title}<small>{description}</small>
                  </button>
                ))}
              </div>

              <div className="save-actions">
  <button
    className="primary"
    onClick={savePortfolio}
    disabled={loading}
  >
    {loading ? "Please wait..." : "Save Portfolio"}
  </button>

  {portfolioId && (
    <button type="button" className="preview-btn" onClick={copyShareLink}>
      🔗 Copy Share Link
    </button>
  )}

  <button
    className="preview-btn"
    onClick={openPortfolioPreview}
  >
    Preview in New Tab ↗
  </button>

  <button
    className="download-btn"
    onClick={downloadPortfolio}
  >
    Download Portfolio
  </button>
</div>

              <div className="load-section">
                <h3>Load Saved Portfolio</h3>
                <input value={loadId} onChange={e => setLoadId(e.target.value)} placeholder="Enter Portfolio ID" />
                <button className="load-btn" onClick={loadPortfolio} disabled={loading}>Load Portfolio</button>
                {portfolioId && <p className="hint">Last saved Portfolio ID: {portfolioId}</p>}
              </div>

              {message && <p className="save-message">{message}</p>}
            </div>

            <div className="preview-panel">
              <div className="preview-title">
                <div><h2>Live Portfolio Preview</h2><p>Selected: {template}</p></div>
                <span className="live-badge">LIVE</span>
              </div>
              <div className={`live-preview preview-${template}`}>{renderPreview()}</div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

function App() {
  const params = new URLSearchParams(window.location.search);
  const publicPortfolioId = params.get("portfolio");

  if (publicPortfolioId) {
    return <PublicPortfolio portfolioId={publicPortfolioId} />;
  }

  return <BuilderApp />;
}

export default App;
