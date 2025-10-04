import { useState } from 'react';
import { Link } from 'react-router-dom';
import './AuthPage.css';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const initialFormState = {
  username: '',
  age: '',
  password: '',
};

function AuthPage() {
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState(initialFormState);
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const username = formData.username.trim();
    const password = formData.password.trim();
    const normalizedUsername = username.toLowerCase();

    if (!username) {
      return { ok: false, message: 'Informe um nome de usuário.' };
    }

    if (!password) {
      return { ok: false, message: 'Informe uma senha.' };
    }

    if (mode === 'register') {
      if (!formData.age) {
        return { ok: false, message: 'Informe a idade.' };
      }

      const ageValue = Number(formData.age);

      if (Number.isNaN(ageValue) || ageValue <= 0) {
        return { ok: false, message: 'Idade deve ser maior que zero.' };
      }

      return {
        ok: true,
        payload: { username, normalizedUsername, password, age: ageValue },
      };
    }

    return { ok: true, payload: { username, normalizedUsername, password } };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: 'idle', message: '' });

    const validation = validate();

    if (!validation.ok) {
      setStatus({ type: 'error', message: validation.message });
      return;
    }

    const { username, normalizedUsername, password, age } = validation.payload;

    setSubmitting(true);

    try {
      const userRef = doc(db, 'users', normalizedUsername);
      const userSnapshot = await getDoc(userRef);

      if (mode === 'register') {
        if (userSnapshot.exists()) {
          setStatus({ type: 'error', message: 'Nome de usuário já cadastrado.' });
          return;
        }

        await setDoc(userRef, {
          username,
          age,
          password,
          createdAt: new Date().toISOString(),
        });

        setStatus({ type: 'success', message: 'Cadastro realizado! Faça login.' });
        setMode('login');
        setFormData({ username, age: '', password: '' });
        return;
      }

      if (!userSnapshot.exists()) {
        setStatus({ type: 'error', message: 'Usuário não encontrado.' });
        return;
      }

      const storedUser = userSnapshot.data();

      if (storedUser.password !== password) {
        setStatus({ type: 'error', message: 'Senha incorreta.' });
        return;
      }

      setStatus({
        type: 'success',
        message: `Login efetuado! Bem-vindo, ${storedUser.username}.`,
      });
      setFormData(initialFormState);
    } catch (error) {
      console.error('Firebase operation failed', error);

      if (error?.code === 'permission-denied') {
        setStatus({
          type: 'error',
          message:
            'Permissão negada. Ajuste as regras do Firestore ou autentique o usuário para continuar.',
        });
        return;
      }

      if (error?.code === 'unavailable') {
        setStatus({
          type: 'error',
          message: 'Serviço indisponível no momento. Verifique sua conexão e tente novamente.',
        });
        return;
      }

      setStatus({
        type: 'error',
        message: 'Falha ao comunicar com o Firebase. Consulte o console para detalhes.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleModeSwitch = () => {
    setStatus({ type: 'idle', message: '' });
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setFormData(initialFormState);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-back">
          ← Voltar para a home
        </Link>
        <header className="auth-header">
          <h1>{mode === 'login' ? 'Entrar' : 'Cadastrar'}</h1>
          <p className="auth-subtitle">
            Utilize nome de usuário, idade e senha para acessar ou criar a sua conta.
          </p>
        </header>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="auth-field">
            <span>Username</span>
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={formData.username}
              onChange={handleChange}
              maxLength={32}
              required
              placeholder="Ex: maria_dev"
            />
          </label>

          <label className="auth-field">
            <span>Age</span>
            <input
              type="number"
              name="age"
              min={1}
              value={formData.age}
              onChange={handleChange}
              placeholder="Ex: 27"
              required={mode === 'register'}
              disabled={mode === 'login'}
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={formData.password}
              onChange={handleChange}
              minLength={6}
              required
              placeholder="No mínimo 6 caracteres"
            />
          </label>

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Enviando...' : mode === 'login' ? 'Entrar' : 'Cadastrar'}
          </button>
        </form>

        {status.message && (
          <p className={`auth-status auth-status--${status.type}`} role="alert">
            {status.message}
          </p>
        )}

        <footer className="auth-footer">
          <span>{mode === 'login' ? 'Não possui conta?' : 'Já possui conta?'}</span>
          <button type="button" className="auth-toggle" onClick={handleModeSwitch}>
            {mode === 'login' ? 'Cadastrar' : 'Entrar'}
          </button>
        </footer>
      </div>
    </div>
  );
}

export default AuthPage;
