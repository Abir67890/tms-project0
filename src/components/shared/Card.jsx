import React from "react";

export default function Card({ title, subtitle, children, right, className = "" }) {
  return (
    <section className={`ea-card ${className}`}>
      <div className="ea-card-head">
        <div>
          <div className="ea-card-title">{title}</div>
          {subtitle ? <div className="ea-card-subtitle">{subtitle}</div> : null}
        </div>
        {right ? <div>{right}</div> : null}
      </div>
      <div className="ea-card-body">{children}</div>
    </section>
  );
}