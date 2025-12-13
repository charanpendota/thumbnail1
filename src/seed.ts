import { db } from './db';
import type { DBJob } from './db';

function nowISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export default async function seedSampleJobs() {
  const samples: Omit<DBJob, 'createdAt'>[] = [
    {
      id: crypto.randomUUID(),
      title: 'TSPSC Group 2 — Staff Officer (Multiple Posts)',
      company: 'Telangana State Public Service Commission',
      location: 'Hyderabad, Telangana',
      category: (await import('./types')).Category.GOVT_STATE_TS,
      type: (await import('./types')).JobType.EXAM,
      description: 'Notification released for Group 2 posts. Apply online through TSPSC portal. Salary as per state pay scales.',
      postedDate: nowISO(-1),
      lastDate: nowISO(14),
      qualification: 'Degree',
      salary: 'As per state pay scales',
      isPremium: true,
      source: 'TSPSC',
      sourceUrl: 'https://tspsc.gov.in',
      applyLink: 'https://tspsc.gov.in/apply',
      notificationPdfLink: '',
      isShared: false,
      isProcessed: false,
      status: 'NEW',
      contentHash: 'sample-hash-1',
    },
    {
      id: crypto.randomUUID(),
      title: 'Frontend Developer (Remote) — Startup',
      company: 'Hyderabad Tech Startup',
      location: 'Remote / Hyderabad',
      category: (await import('./types')).Category.SOFTWARE,
      type: (await import('./types')).JobType.FULL_TIME,
      description: 'Looking for a React developer with 2+ years experience. Work remotely with occasional on-site sprints.',
      postedDate: nowISO(-2),
      lastDate: nowISO(30),
      qualification: 'B.Tech',
      salary: '₹6 - 10 LPA',
      isPremium: false,
      source: 'Company Website',
      sourceUrl: 'https://example.com/jobs/frontend',
      applyLink: 'https://example.com/apply/frontend',
      notificationPdfLink: '',
      isShared: false,
      isProcessed: false,
      status: 'NEW',
      contentHash: 'sample-hash-2',
    },
    {
      id: crypto.randomUUID(),
      title: 'Bank Clerk — State Bank (Multiple Vacancies)',
      company: 'State Bank',
      location: 'Multiple Cities',
      category: (await import('./types')).Category.BANKING,
      type: (await import('./types')).JobType.EXAM,
      description: 'Bank Clerk vacancies across branches. Check official notification and apply online.',
      postedDate: nowISO(-3),
      lastDate: nowISO(20),
      qualification: 'SSC/Inter',
      salary: '₹20,000 - 30,000 (approx)',
      isPremium: true,
      source: 'Bank Official',
      sourceUrl: 'https://bank.example/notify',
      applyLink: 'https://bank.example/apply',
      notificationPdfLink: '',
      isShared: false,
      isProcessed: false,
      status: 'NEW',
      contentHash: 'sample-hash-3',
    }
  ];

  const now = Date.now();
  const toAdd: DBJob[] = samples.map((s, i) => ({ ...s, createdAt: now - i * 1000 }));
  await db.jobs.bulkAdd(toAdd);
  return toAdd;
}
