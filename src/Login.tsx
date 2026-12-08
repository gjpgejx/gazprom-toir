import { useState } from 'react'
import type { FormEvent } from 'react'
import { Activity, Eye, EyeOff, Factory, LockKeyhole, UserRound, ArrowRight, ShieldCheck } from 'lucide-react'
import './login.css'

type DemoRole = 'Администратор' | 'Руководитель' | 'Инженер' | 'Техник'

type LoginSession = {
  name: string
  role: DemoRole
  username: string
}

type LoginProps = {
  onLogin: (session: LoginSession) => void
}

const demoAccounts: Record<string, { password: string; name: string; role: DemoRole }> = {
  admin: { password: 'admin123', name: 'Алексей Иванов', role: 'Администратор' },
  manager: { password: 'manager123', name: 'Анна Смирнова', role: 'Руководитель' },
  engineer: { password: 'engineer123', name: 'Иван Петров', role: 'Инженер' },
  technician: { password: 'tech123', name: 'Дмитрий Волков', role: 'Техник' },
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const account = demoAccounts[username.trim().toLowerCase()]
    if (!account || account.password !== password) {
      setError('Неверный логин или пароль. Проверьте данные и попробуйте ещё раз.')
      return
    }
    setError('')
    onLogin({ username: username.trim().toLowerCase(), name: account.name, role: account.role })
  }

  return (
    <main className="login-page">
      <div className="login-background-shape login-shape-one" />
      <div className="login-background-shape login-shape-two" />
      <header className="login-topbar">
        <div className="login-brand">
          <div className="login-brand-mark"><Activity size={23} /></div>
          <div>
            <b>ГазПром ТОиР</b>
            <span>УПРАВЛЕНИЕ ОБОРУДОВАНИЕМ</span>
          </div>
        </div>
        <span className="login-demo-tag"><i /> Учебный демонстрационный прототип</span>
      </header>

      <section className="login-layout">
        <div className="login-intro">
          <span className="login-eyebrow"><span /> ЦИФРОВАЯ СРЕДА ТОИР</span>
          <h1>Надёжность оборудования<br />начинается с контроля.</h1>
          <p>Единое пространство для управления техническим обслуживанием, ремонтом и состоянием промышленного оборудования.</p>
          <div className="login-feature-list">
            <div><span><Factory size={18} /></span><div><b>Реестр оборудования</b><small>Сведения о состоянии и местоположении активов</small></div></div>
            <div><span><ShieldCheck size={18} /></span><div><b>Контроль процессов</b><small>Заявки, плановое ТО и ремонтные наряды</small></div></div>
            <div><span><Activity size={18} /></span><div><b>Аналитика и мониторинг</b><small>Сводные показатели технической готовности</small></div></div>
          </div>
          <div className="login-intro-footer">ГАЗПРОМ ТОИР <span>·</span> СИСТЕМА УПРАВЛЕНИЯ ТОИР</div>
        </div>

        <div className="login-card">
          <div className="login-card-icon"><LockKeyhole size={21} /></div>
          <p className="login-card-kicker">ДОБРО ПОЖАЛОВАТЬ</p>
          <h2>Вход в систему</h2>
          <p className="login-card-description">Введите учётные данные для продолжения работы</p>

          <form onSubmit={handleSubmit}>
            <label className="login-field">
              <span>Логин</span>
              <div className="login-input-wrap">
                <UserRound size={17} />
                <input value={username} onChange={event => setUsername(event.target.value)} placeholder="Введите логин" autoComplete="username" />
              </div>
            </label>
            <label className="login-field">
              <span>Пароль</span>
              <div className="login-input-wrap">
                <LockKeyhole size={17} />
                <input value={password} onChange={event => setPassword(event.target.value)} placeholder="Введите пароль" type={showPassword ? 'text' : 'password'} autoComplete="current-password" />
                <button className="login-password-toggle" type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {error && <div className="login-error" role="alert">{error}</div>}
            <button className="login-submit" type="submit">Войти в систему <ArrowRight size={17} /></button>
          </form>

          <div className="login-demo-hint">
            <div><ShieldCheck size={16} /><b>Демонстрационный доступ</b></div>
            <p>Для входа используйте одну из тестовых учётных записей:</p>
            <code>admin / admin123</code>
            <code>manager / manager123</code>
            <code>engineer / engineer123</code>
            <code>technician / tech123</code>
          </div>
          <div className="login-card-foot">Продолжая, вы переходите в учебный контур приложения</div>
        </div>
      </section>

      <footer className="login-footer">
        <span>© 2026 ГазПром ТОиР · Учебный проект</span>
        <span>Данные хранятся локально в браузере</span>
      </footer>
    </main>
  )
}
