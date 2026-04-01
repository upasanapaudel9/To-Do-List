import mainViewClass from "../../default/mainView.class";
import { checkLogin, getHeadingText, showAlert } from "./home.service";
import "./home.style.css";

export default class extends mainViewClass {
  constructor(params: any) {
    super(params);
    this.setTitle("My To-Do List");
  }

  async getHtml() {
    (window as any).showAlert = showAlert;
    const headingText = await getHeadingText();
    const isLoggedIn = await checkLogin();

    let navRight = "";
    let heroBtn = "";

    if (isLoggedIn) {
      navRight = `
        <router-link href="/todo" class="nav-btn nav-btn-primary">My Tasks</router-link>
        <router-link href="/logout" class="nav-btn nav-btn-ghost">Logout</router-link>`;
      heroBtn = `<router-link href="/todo" class="hero-btn">Open My Tasks →</router-link>`;
    } else {
      navRight = `
        <router-link href="/login" class="nav-btn nav-btn-ghost">Log in</router-link>
        <router-link href="/register" class="nav-btn nav-btn-primary">Sign up free</router-link>`;
      heroBtn = `
        <router-link href="/register" class="hero-btn">Get Started — it's free</router-link>
        <router-link href="/login" class="hero-btn hero-btn-outline">Log in</router-link>`;
    }

    return `
    <div class="page">

      <!-- NAV -->
      <nav class="nav">
        <div class="nav-inner">
          <div class="nav-brand">
            <img src="./images/todolist_logo.png" alt="Logo" class="nav-logo">
            <span class="nav-title">My To-Do List</span>
          </div>
          <div class="nav-actions">${navRight}</div>
        </div>
      </nav>

      <!-- HERO -->
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-tag">✨ Simple task management</div>
          <h1 class="hero-heading">
            Stay organized,<br>
            get things <em>done</em>
          </h1>
          <p class="hero-sub">${headingText}</p>
          <p class="hero-desc">
            Create, edit and manage your daily tasks in one place.
            Everything stays in sync — no clutter, no stress.
          </p>
          <div class="hero-cta">${heroBtn}</div>
        </div>
        <div class="hero-visual">
          <div class="preview-card">
            <div class="preview-header">
              <span>🌸</span>
              <span>My Tasks</span>
              <span class="preview-badge">4</span>
            </div>
            <div class="preview-item done">✓ Buy groceries</div>
            <div class="preview-item done">✓ Morning workout</div>
            <div class="preview-item active">📌 Finish project report</div>
            <div class="preview-item">Review emails</div>
          </div>
        </div>
      </section>

      <!-- FEATURES -->
      <section class="features">
        <div class="features-inner">
          <h2 class="features-title">Everything you need</h2>
          <div class="features-grid">
            <div class="feature-card">
              <div class="feature-icon">⚡</div>
              <h3>Instant sync</h3>
              <p>Tasks update live — create on one device, see it everywhere immediately.</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">✏️</div>
              <h3>Easy editing</h3>
              <p>Click edit on any task to update the name or description inline, instantly.</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">🔒</div>
              <h3>Your data only</h3>
              <p>Tasks are private to your account. Nobody else can see or touch them.</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">🌸</div>
              <h3>Calm & focused</h3>
              <p>A clean, distraction-free interface designed to help you focus on what matters.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- FOOTER -->
      <footer class="site-footer">
        <p>Made with 💜 · My To-Do List</p>
      </footer>

    </div>`;
  }
}