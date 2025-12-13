import React from 'react';
import type { DBJob } from '../db';

export default function JobCard({ job }: { job: DBJob }) {
  return (
    <article className="bg-gradient-to-r from-slate-900/60 to-slate-900/20 border border-slate-800 p-4 rounded-md shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold">{job.title}</h3>
          <div className="text-sm text-slate-400">{job.company} — {job.location}</div>
        </div>
        <div className="text-right">
          {job.isPremium && <span className="px-2 py-1 text-xs bg-amber-500 text-black rounded">Premium</span>}
          <div className="text-sm text-slate-400 mt-2">{job.postedDate}</div>
        </div>
      </div>

      <p className="mt-3 text-slate-300 text-sm line-clamp-3">{job.description}</p>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-slate-400">
          <div>Qualification: <span className="text-slate-200 ml-1">{job.qualification}</span></div>
          {job.salary && <div>Salary: <span className="text-slate-200 ml-1">{job.salary}</span></div>}
        </div>
        <div className="flex items-center gap-2">
          {job.applyLink ? (
            <a href={job.applyLink} target="_blank" rel="noreferrer" className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded text-white text-sm">Apply</a>
          ) : (
            <button className="px-3 py-2 bg-slate-700 rounded text-sm text-slate-200">Details</button>
          )}
        </div>
      </div>
    </article>
  );
}
