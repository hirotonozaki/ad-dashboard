import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { signOut } from '../../features/auth/authService'
import { useAuth } from '../../features/auth/useAuth'
import styles from './Layout.module.scss'

export function Layout() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <p className={styles.logo}>Ad Dashboard</p>
        <nav className={styles.nav}>
          <NavLink to="/" end>
            ダッシュボード
          </NavLink>
          <NavLink to="/campaigns">キャンペーン</NavLink>
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.header}>
          <span className={styles.email}>{user?.email}</span>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            ログアウト
          </button>
        </header>
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
