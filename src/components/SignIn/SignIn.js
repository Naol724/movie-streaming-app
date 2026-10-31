import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import NetflixLogo from '../../assets/images/Netflix logo.png';
import './SignIn.css';

const SignIn = () => {
  const { account, signIn, updateAccount, toast } = useApp();
  const [email, setEmail] = useState(account.email);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.includes('@') || password.length < 4) {
      setError('Enter a valid email and a password of at least 4 characters.');
      return;
    }
    const ok = signIn(email, password);
    if (!ok) {
      setError('That email or password does not match the account saved on this device.');
      return;
    }
    setError('');
    toast(`Welcome back, ${account.name.split(' ')[0]}`);
  };

  const restoreDemo = () => {
    updateAccount({
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      password: 'demo1234',
    });
    setEmail('sarah.johnson@email.com');
    setPassword('demo1234');
    setError('');
    toast('Demo login restored');
  };

  return (
    <main className="signin">
      <img src={NetflixLogo} alt="Netflix" className="signin-logo" />
      <form className="signin-card" onSubmit={handleSubmit}>
        <h1>Sign In</h1>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <p className="signin-error">{error}</p>}
        <button type="submit">Sign In</button>
        <p className="signin-hint">
          Saved email: {account.email}
          {account.password === 'demo1234' ? ' · Demo password: demo1234' : ''}
        </p>
        <button type="button" className="signin-reset" onClick={restoreDemo}>
          Reset demo login
        </button>
      </form>
    </main>
  );
};

export default SignIn;
