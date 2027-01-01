import { Brand } from "@/components/brand";

export default function Loading() {
  return (
    <div className="app" aria-busy="true">
      <aside className="nav">
        <Brand />
        <nav />
      </aside>
      <main className="content">
        <h1>Projects</h1>
        <p className="sr" role="status">Loading your projects</p>
        <div className="skeleton hero-size" />
        <div className="skeleton list-size" />
      </main>
    </div>
  );
}
