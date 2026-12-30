import { Link } from 'react-router-dom';

export default function StudyAuthShell({ children, mode = 'signin' }) {
  return <main className="study-auth-page">
    <section className="study-auth-panel">
      <Link className="study-auth-brand" to="/study" aria-label="Quest 9 Study Platform home"><span>Q9</span><strong>Quest 9</strong></Link>
      <div className="study-auth-content">{children}</div>
      <p className="study-auth-notice">Private beta · Access depends on available places and the current registration settings.</p>
    </section>
    <aside className="study-auth-preview" aria-hidden="true">
      <div className="study-auth-preview-top"><span>{mode === 'request' ? 'Your workspace' : 'Private beta'}</span><i></i><i></i></div>
      <div className="study-auth-preview-copy"><small>QUEST 9</small><h2>Make every study session count.</h2><p>Plan your time. Master your subjects. Track your progress.</p></div>
      <div className="study-auth-preview-dashboard"><div className="study-preview-greeting"><span>Today</span><b>Focused study, organised.</b></div><div className="study-preview-stats"><span><b>04</b>Tasks</span><span><b>2h 15m</b>Focus</span><span><b>78%</b>Progress</span></div><div className="study-preview-list"><i></i><i></i><i></i></div></div>
    </aside>
  </main>;
}
