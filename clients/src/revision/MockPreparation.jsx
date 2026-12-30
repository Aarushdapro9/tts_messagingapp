import React from 'react';
import { prepareMockOverview } from './mockExams.mjs';
import './mockPreparation.css';

export default function MockPreparation({ exams, subjects, tasks, currentDate, onOpenSubject, onOpenPlanner }) {
  const papers = prepareMockOverview(exams, subjects, tasks, currentDate);
  const upcoming = papers.filter((paper) => paper.days >= 0);
  const subjectSet = new Set(subjects);
  const nextTask = tasks.filter((task) => !task.completed && subjectSet.has(task.subject) && task.date >= currentDate)
    .slice().sort((a, b) => `${a.date}${a.start || ''}`.localeCompare(`${b.date}${b.start || ''}`))[0];
  return <section className="mock-preparation" aria-labelledby="mock-preparation-title">
    <header><h2 id="mock-preparation-title">Your mock preparation</h2><p>19 January – 4 February 2027 · Check your own papers with school</p></header>
    <div className="mock-next">
      <span>Next scheduled activity</span>
      {nextTask ? <><h3>{nextTask.title}</h3><p>{nextTask.subject} · {nextTask.date}{nextTask.start ? ` · ${nextTask.start}` : ''}</p><button type="button" onClick={onOpenPlanner}>Open planner</button></> :
        <><h3>No upcoming revision session</h3><p>Add your exams and plan your revision in the timetable.</p><button type="button" onClick={onOpenPlanner}>Open planner</button></>}
    </div>
    <div className="mock-section-heading"><h3>Your subjects</h3><span>{subjects.length} selected</span></div>
    <div className="mock-subject-grid">{subjects.map((subject, index) => {
      const exam = upcoming.find((item) => item.subject === subject);
      const pending = tasks.filter((task) => task.subject === subject && !task.completed).length;
      return <button type="button" className="mock-subject" key={subject} onClick={() => onOpenSubject(subject)}>
        <span className={`mock-subject-icon shade-${index % 4}`} aria-hidden="true">▣</span>
        <span className="mock-subject-body"><strong>{subject}</strong><small>{exam ? `${exam.paper || 'Exam'} · ${exam.days === 0 ? 'today' : `${exam.days} days`}` : 'No upcoming paper added'}</small><small>{pending} unfinished revision {pending === 1 ? 'task' : 'tasks'}</small></span>
      </button>;
    })}</div>
    <div className="mock-section-heading"><h3>Your upcoming papers</h3><span>{upcoming.length} added</span></div>
    {upcoming.length ? <div className="mock-paper-list">{upcoming.map((paper) => <article key={paper.id}><div><strong>{paper.subject} · {paper.paper || 'Assessment'}</strong><small>{paper.date} · {paper.time} · {paper.duration} min</small></div><span>{paper.days === 0 ? 'Today' : `${paper.days} days`}</span></article>)}</div> : <p>Add the papers you are taking below to see your personal countdowns.</p>}
    <p className="mock-disclaimer">Countdowns use the date on this device. Unfinished tasks are planning information, not an exam-readiness grade.</p>
  </section>;
}
