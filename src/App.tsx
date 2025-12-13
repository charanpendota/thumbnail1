import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-md bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center font-bold">JN</div>
          <div>
            <h1 className="text-xl font-semibold">JobNet AI</h1>
            <p className="text-sm text-slate-400">Premium Internet Center Hub</p>
          </div>
        </Link>
        <nav className="space-x-4 text-slate-300">
          <Link to="/">Home</Link>
          <a href="https://ai.studio/apps/drive/1QOPEobHVh7T_clMEI5FKa7etqfmfcf5n" target="_blank" rel="noreferrer" className="text-sm text-slate-400">AI Studio</a>
        </nav>
      </header>

      <main className="p-6">
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-800 px-6 py-4 text-sm text-slate-500">
        © {new Date().getFullYear()} JobNet AI — Premium Job Hub
      </footer>
    </div>
  );
}
