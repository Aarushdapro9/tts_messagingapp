import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser, validUser } from '../apis/auth';
import StudyAuthShell from '../components/StudyAuthShell';
import './studyLogin.css';

export default function StudyLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { validUser().then((result) => { if (result?.user) navigate('/study', { replace: true }); }); }, [navigate]);
  const submit = async (event) => { event.preventDefault(); setError(''); setSaving(true); try { const { data } = await loginUser({ email, password }); if (!data?.token) throw new Error(data?.message || 'Unable to sign in.'); localStorage.setItem('userToken', data.token); navigate('/study', { replace: true }); } catch (issue) { setError(issue.response?.data?.message || issue.message || 'Unable to sign in.'); setPassword(''); } finally { setSaving(false); } };
  return <StudyAuthShell><form className="study-auth-form" onSubmit={submit}><div className="study-auth-heading"><h1>Welcome back</h1><p>Sign in to your study workspace.</p></div><label htmlFor="study-email">Email</label><input id="study-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /><label htmlFor="study-password">Password</label><div className="study-password-field"><input id="study-password" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? 'Hide' : 'Show'}</button></div>{error && <p className="study-auth-error" role="alert">{error}</p>}<button className="study-auth-submit" disabled={saving}>{saving ? 'Signing in…' : 'Sign in'}</button><p className="study-auth-request">New to Quest 9? <Link to="/study/register">Request access</Link></p><Link className="study-auth-message-link" to="/login">Messaging app sign-in</Link></form></StudyAuthShell>;
}
