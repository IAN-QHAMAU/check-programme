"use client";

export default function ErrorPage() {
  return (
    <main className="login">
      <h1>The dashboard did not load.</h1>
      <p>Your projects are not affected. The daily checks run separately.</p>
      <button className="primary" onClick={() => window.location.reload()}>
        Reload the page
      </button>
    </main>
  );
}
