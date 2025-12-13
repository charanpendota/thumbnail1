import React, { useEffect, useState } from 'react';
import { db } from '../db';
import { DBJob } from '../db';
import JobCard from '../components/JobCard';
import seedSampleJobs from '../seed';

export default function Home() {
  const [jobs, setJobs] = useState<DBJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Seed sample jobs if DB empty
    (async () => {
      const count = await db.jobs.count();
      if (count === 0) {
        await seedSampleJobs();
      }
      const all = await db.jobs.orderBy('createdAt').reverse().toArray();
      setJobs(all);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    // live search (simple filter)
    let mounted = true;
    (async () => {
      if (!mounted) return;
      setLoading(true);
      let collection = db.jobs.orderBy('createdAt').reverse();
      if (search.trim()) {
        const q = search.toLowerCase();
        const filtered = await collection.filter((j: DBJob) => {
          return (
            j.title.toLowerCase().includes(q) ||
            j.company.toLowerCase().includes(q) ||
            j.location.toLowerCase().includes(q)
          );
        }).toArray();
        setJobs(filtered);
      } else {
        const all = await collection.toArray();
        setJobs(all);
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [search]);

  return (
    <div className="max-w-5xl mx-auto">
      <section className="mb-6">
        <div className="bg-slate-900 p-4 rounded-md flex items-center gap-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs, companies, location..."
            className="flex-1 bg-transparent border border-slate-800 focus:border-indigo-500 rounded-md px-3 py-2 outline-none text-slate-200"
          />
          <button
            onClick={async () => {
              // refresh from DB
              setLoading(true);
              const all = await db.jobs.orderBy('createdAt').reverse().toArray();
              setJobs(all);
              setLoading(false);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-md text-white"
          >
            Refresh
          </button>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Latest Jobs</h2>
        {loading ? (
          <div className="text-slate-400">Loading...</div>
        ) : jobs.length === 0 ? (
          <div className="text-slate-400">No jobs found.</div>
        ) : (
          <div className="grid gap-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
