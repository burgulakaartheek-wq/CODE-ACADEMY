import { Link } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ChatWidget } from "./components/ChatWidget";

const stats = [
  { number: "01", label: "Learn the basics" },
  { number: "02", label: "Practice by building" },
  { number: "03", label: "Share your progress" },
];

const features = [
  {
    iconClass: "card-icon purple",
    icon: "01",
    tag: "LEARN",
    title: "Guided lessons",
    body: "Follow beginner lessons in HTML, CSS, JavaScript, and Python, with a quick quiz at the end of each one.",
    link: { to: "/lessons", label: "Browse lessons ↗" },
  },
  {
    iconClass: "card-icon cyan",
    icon: "</>",
    tag: "PRACTICE",
    title: "Code playground",
    body: "Write HTML, CSS, and JavaScript and preview your work instantly in a safe sandbox.",
    link: { to: "/playground", label: "Open playground ↗" },
  },
  {
    iconClass: "card-icon blue",
    icon: "AI",
    tag: "ASK",
    title: "AI learning guide",
    body: "Ask questions about concepts and get beginner-friendly explanations as you learn.",
    link: null as null | { to: string; label: string },
  },
];

export function HomePage() {
  return (
    <Layout>
      <main>
        <section className="hero wrap">
          <div>
            <div className="eyebrow">
              <span className="pulse" /> YOUR NEXT CHAPTER STARTS HERE
            </div>
            <h1>
              Turn curiosity
              <br />
              into <span className="gradient-text">code.</span>
            </h1>
            <p className="hero-lead">
              Learn programming through short lessons, hands-on challenges, and projects you can
              make your own.
            </p>
            <div className="hero-actions">
              <Link className="button primary" to="/lessons">
                Start learning →
              </Link>
              <Link className="button ghost" to="/playground">
                Open coding lab
              </Link>
            </div>
            <p className="hero-note">Beginner-friendly · Project-led · Built for curious minds</p>
          </div>
          <div className="code-window">
            <div className="window-top">
              <span>● ● ●</span>
              <span>first_program.py</span>
              <span className="window-live">● READY</span>
            </div>
            <pre>
              <span className="code-purple">def</span>{" "}
              <span className="code-blue">build_future</span>():
              {"\n    "}curiosity = <span className="code-green">"always_on"</span>
              {"\n    "}skills = [<span className="code-green">"Python"</span>,{" "}
              <span className="code-green">"Web"</span>]
              {"\n    "}
              <span className="code-purple">for</span> skill{" "}
              <span className="code-purple">in</span> skills:
              {"\n        "}practice(skill)
              {"\n    "}
              <span className="code-purple">return</span>{" "}
              <span className="code-green">"You did it!"</span>
              {"\n\n"}
              <span className="code-blue">print</span>(build_future())
              <span className="cursor">▍</span>
            </pre>
            <div className="window-footer">
              ✓ Ready to learn <span>CODE / CREATE / REPEAT</span>
            </div>
          </div>
        </section>

        <section className="stats wrap">
          {stats.map((stat) => (
            <div key={stat.number}>
              <strong>{stat.number}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </section>

        <section className="section wrap">
          <div className="section-heading">
            <div>
              <div className="eyebrow">EXPLORE THE ACADEMY</div>
              <h2>
                Your learning hub<span className="accent">.</span>
              </h2>
            </div>
            <p>Everything you need to take your first steps into programming.</p>
          </div>
          <div className="path-grid">
            {features.map((feature) => (
              <article className="path-card" key={feature.title}>
                <div className={feature.iconClass}>{feature.icon}</div>
                <div className="card-tag">{feature.tag}</div>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
                {feature.link ? (
                  <Link to={feature.link.to}>{feature.link.label}</Link>
                ) : (
                  <span className="muted">Open the chat from any page ↗</span>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="cta wrap">
          <div>
            <div className="eyebrow">START SMALL. BUILD BIG.</div>
            <h2>
              Your ideas deserve
              <br />
              to exist.
            </h2>
            <p>Sign in to view your learning dashboard and track your progress.</p>
          </div>
          <Link className="button primary" to="/register">
            Create a free account →
          </Link>
        </section>
      </main>
      <ChatWidget />
    </Layout>
  );
}
