export default function VisitSection() {
  return (
    <section className="paper-section bs-visit" id="visit">
      <div className="bs-ph" role="img" aria-label="Placeholder for a storefront image">
        <div>
          <span className="serif">Placeholder</span>
          Storefront image goes here
        </div>
      </div>
      <div>
        <p className="eyebrow">Visit the shop</p>
        <h2 className="serif" style={{ fontSize: "clamp(34px,4.2vw,64px)", lineHeight: 1, letterSpacing: "-0.02em", marginTop: 14 }}>
          Come in, <em>stay a while.</em>
        </h2>
        <p style={{ maxWidth: 420, color: "var(--dim)", margin: "20px 0 28px" }}>
          Browse the books in person, ask which shelf suits your grade, and take home what you need for the next paper.
        </p>
        <div style={{ display: "flex", gap: 40 }}>
          <div><span className="eyebrow" style={{ color: "var(--dim)", display: "block", marginBottom: 6 }}>Address</span>Your address here<br />Karachi</div>
          <div><span className="eyebrow" style={{ color: "var(--dim)", display: "block", marginBottom: 6 }}>Hours</span>Your hours here</div>
        </div>
      </div>
    </section>
  );
}
