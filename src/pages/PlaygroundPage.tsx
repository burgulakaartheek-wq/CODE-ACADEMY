import { useState } from "react";
import type { FormEvent } from "react";
import { Layout } from "../components/Layout";

const defaultHtml = `<h1>Hello, world!</h1>
<p>I made this page with Code Academy.</p>
<button onclick="document.querySelector('p').textContent='You clicked the button!'">Click me</button>`;

const defaultCss = `body { font-family: Arial; padding: 24px; background: #eef5ff; color: #10213b; }
h1 { color: #245edb; }
button { padding: 10px 14px; border: 0; border-radius: 8px; background: #245edb; color: white; }`;

const defaultJs = `console.log("Hello from the playground!");`;

function sanitize(code: string, closingTag: RegExp): string {
  return code.replace(closingTag, (match) => match.replace("<", "<\\"));
}

export function PlaygroundPage() {
  const [html, setHtml] = useState(defaultHtml);
  const [css, setCss] = useState(defaultCss);
  const [js, setJs] = useState(defaultJs);
  const [srcDoc, setSrcDoc] = useState("");
  const [statusText, setStatusText] = useState(
    "Press Run preview to see your page. Scripts run inside a sandboxed frame."
  );

  function runPreview() {
    const safeJs = sanitize(js, /<\/script/gi);
    const safeCss = css.replace(/<\/style/gi, "<\\/style");
    const safeHtml = html.replace(/<\/body/gi, "<\\/body");
    setSrcDoc(
      `<!doctype html><html><head><meta charset="utf-8"><style>${safeCss}</style></head><body>${safeHtml}<script>${safeJs}<\/script></body></html>`
    );
    setStatusText("Preview refreshed. Scripts run inside a sandboxed frame.");
  }

  return (
    <Layout>
      <main className="wrap inner-page">
        <div className="eyebrow">EXPERIMENT SAFELY</div>
        <h1>
          Your coding <span className="gradient-text">playground.</span>
        </h1>
        <p className="page-lead">
          Edit HTML, CSS, and JavaScript, then preview your page. Code runs in a sandboxed preview
          frame.
        </p>
        <div className="playground">
          <div className="editor">
            <label>
              HTML
              <textarea
                value={html}
                spellCheck={false}
                onChange={(event) => setHtml(event.target.value)}
              />
            </label>
            <label>
              CSS
              <textarea
                value={css}
                spellCheck={false}
                onChange={(event) => setCss(event.target.value)}
              />
            </label>
            <label>
              JavaScript
              <textarea
                value={js}
                spellCheck={false}
                onChange={(event) => setJs(event.target.value)}
              />
            </label>
            <button className="button primary" onClick={runPreview}>
              Run preview ▶
            </button>
            <p id="playground-status" className="form-hint">
              {statusText}
            </p>
          </div>
          <div className="preview">
            <div className="preview-head">
              LIVE PREVIEW <span>OUTPUT</span>
            </div>
            <iframe
              title="Your code preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
            />
          </div>
        </div>
      </main>
    </Layout>
  );
}

export function AboutPage() {
  return (
    <Layout>
      <main className="wrap inner-page">
        <div className="eyebrow">WHY WE EXIST</div>
        <h1>
          Technology is built
          <br />
          by <span className="gradient-text">curious people.</span>
        </h1>
        <p className="page-lead">
          Code Academy is a beginner-friendly place to understand technology by making things
          yourself.
        </p>
        <div className="about-grid">
          <article className="info-panel">
            <span className="panel-number">01 / OUR MISSION</span>
            <h2>Make learning feel possible.</h2>
            <p>
              We break big ideas into smaller steps and encourage experimentation, questions, and
              learning through projects.
            </p>
          </article>
          <article className="info-panel">
            <span className="panel-number">02 / OUR VALUES</span>
            <h2>Curiosity over perfection.</h2>
            <p>
              Try things. Make mistakes. Read, revise, and try again. Great developers keep learning
              and consider how their work affects others.
            </p>
          </article>
        </div>
        <div className="note-panel">
          <b>Our promise</b>
          <p>
            This is an independent learning project, not an accredited school or certification
            provider.
          </p>
        </div>
      </main>
    </Layout>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent("Code Academy message");
    const body = encodeURIComponent(
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`
    );
    window.location.href = `mailto:hello@codeacademy.example?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <Layout>
      <main className="wrap inner-page contact-layout">
        <div>
          <div className="eyebrow">LET'S CONNECT</div>
          <h1>
            Have a question?
            <br />
            <span className="gradient-text">Send a signal.</span>
          </h1>
          <p className="page-lead">
            Share feedback, suggest a lesson, or tell us what you're building.
          </p>
          <div className="contact-detail">
            <span>✉</span>
            <div>
              <b>Email</b>
              <p>hello@codeacademy.example</p>
            </div>
          </div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <label>
            Your name
            <input name="name" required maxLength={80} />
          </label>
          <label>
            Email address
            <input name="email" type="email" required maxLength={120} />
          </label>
          <label>
            Message
            <textarea name="message" rows={5} required maxLength={1000} />
          </label>
          <button className="button primary">Prepare email →</button>
          <p className="form-hint" aria-live="polite">
            {sent
              ? "Your email app should have opened with the message ready to send."
              : "This opens your email app; messages are not stored by this site."}
          </p>
        </form>
      </main>
    </Layout>
  );
}
