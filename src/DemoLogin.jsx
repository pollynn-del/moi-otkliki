import { useState } from 'react';
import { Button } from '@heroui/react';
import { demoAccounts } from './demoAccounts.js';

const credentialsError = 'Неверный email или пароль';

export default function DemoLogin({ onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const invalidCredentials = error === credentialsError;
  const errorDescription = invalidCredentials ? 'login-error' : undefined;
  const canSubmit = email.trim() !== '' && password !== '' && !checking;

  async function submit(event) {
    event.preventDefault();
    if (!canSubmit) return;

    setError('');
    setChecking(true);
    // Give the local simulation a visible checking state.
    await new Promise((resolve) => setTimeout(resolve, 350));

    try {
      const account = demoAccounts.find((candidate) =>
        candidate.email === email.trim().toLowerCase() && candidate.password === password);
      setError(account ? onSignIn(account) : credentialsError);
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="page login-page">
      <section className="login-card" aria-labelledby="login-title">
        <header className="page-header">
          <h1 id="login-title">Мои отклики</h1>
        </header>
        <form className="login-form" onSubmit={submit} noValidate>
          <label className="application-field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="off" value={email}
              onChange={(event) => { setEmail(event.target.value); setError(''); }}
              required disabled={checking} aria-invalid={invalidCredentials}
              aria-describedby={errorDescription} />
          </label>
          <label className="application-field">
            <span>Пароль</span>
            <input name="password" type="password" autoComplete="off" value={password}
              onChange={(event) => { setPassword(event.target.value); setError(''); }}
              required disabled={checking} aria-invalid={invalidCredentials}
              aria-describedby={errorDescription} />
          </label>
          {error && <p id="login-error" className="field-error" role="alert" data-visible="true">{error}</p>}
          <Button className="login-button" type="submit" isDisabled={!canSubmit}>
            {checking ? 'Проверяем данные…' : 'Войти'}
          </Button>
          {checking && <span className="sr-only" role="status">Проверяем данные</span>}
        </form>
        <div className="demo-help">
          <p>Демонстрационный вход</p>
          <details>
            <summary>Данные для входа</summary>
            <div className="demo-credentials">
              {demoAccounts.map((account, index) => (
                <div key={account.id} className="demo-credentials-account">
                  <p><strong>Демоаккаунт {index + 1}</strong></p>
                  <p>Email <code>{account.email}</code></p>
                  <p>Пароль <code>{account.password}</code></p>
                </div>
              ))}
              <p className="secondary-text">Локальная имитация входа без проверки личности и защиты данных.</p>
            </div>
          </details>
        </div>
      </section>
    </main>
  );
}
