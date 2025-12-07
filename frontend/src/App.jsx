import React from "react";
import PostureMonitor from "./pages/PostureMonitor";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="p-4 border-b bg-white">
        <h1 className="text-2xl font-bold">Posture Detection — Prototype</h1>
      </header>
      <main className="p-6">
        <PostureMonitor />
      </main>
    </div>
  );
}
