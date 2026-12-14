import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import officeImage from '../../assets/login-office.jpg'
import { EyeIcon, EyeOffIcon, TrianglePattern, Wordmark } from '../../components/icons'
import { useAuth } from '../../hooks/useAuth'
import { describeLoginError } from './authApi'

interface LocationState {
  from?: string
}

/** Outlined input whose label sits on the border once the field is focused or filled. */
function FloatingInput({
  id,
  label,
  children,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; children?: ReactNode }) {
  return (
    <div className="relative">
      <input
        id={id}
        placeholder=" "
        {...props}
        className={`peer h-[54px] w-full rounded border border-neutral-300 bg-white px-3.5 text-base text-ink focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-60 aria-invalid:border-red-500 ${children ? 'pr-14' : ''}`}
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-0 left-2.5 -translate-y-1/2 bg-white px-1 text-sm text-muted transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-primary peer-autofill:top-0 peer-autofill:text-sm"
      >
        {label}
      </label>
      {children}
    </div>
  )
}

export default function LoginPage() {
  const { isAuthenticated, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Only return to in-app paths; never to /login itself.
  const requested = (location.state as LocationState | null)?.from ?? '/'
  const destination = requested.startsWith('/login') ? '/' : requested

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={destination} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      navigate(destination, { replace: true })
    } catch (err) {
      setError(describeLoginError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-10 bg-cover bg-center px-6 py-10 lg:flex-row lg:justify-between lg:px-[7%] 2xl:px-[13.5%]"
      style={{
        // Dark overlay over a greyscale-ish office photo, with a flat dark fallback colour.
        backgroundColor: '#2b2e2f',
        backgroundImage: `linear-gradient(rgba(20,24,25,0.6), rgba(20,24,25,0.6)), url(${officeImage})`,
        backgroundBlendMode: 'normal, luminosity',
      }}
    >
      <h1 className="text-center text-3xl leading-tight font-bold text-white sm:text-[40px] sm:leading-[50px] lg:text-left lg:text-[clamp(28px,2.4vw,40px)] lg:leading-tight lg:whitespace-nowrap">
        Welcome to the
        <br />
        Crowd Management System
      </h1>

      <div className="w-full max-w-[450px] shrink-0 overflow-hidden rounded-lg bg-white shadow-2xl">
        <div
          className="relative flex h-[136px] items-center justify-center overflow-hidden"
          style={{
            background:
              'linear-gradient(120deg, var(--color-brand-slate), var(--color-brand-deep) 55%, var(--color-side-upper))',
          }}
        >
          <TrianglePattern className="pointer-events-none absolute -right-6 bottom-0 h-full w-2/3" />
          <div className="relative">
            <Wordmark />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7 px-[30px] py-8">
          <FloatingInput
            id="login-id"
            label="Log In *"
            name="email"
            type="text"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-error' : undefined}
          />

          <FloatingInput
            id="login-password"
            label="Password *"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-error' : undefined}
          >
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-ink hover:text-primary"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </FloatingInput>

          {error && (
            <p
              id="login-error"
              role="alert"
              className="!mt-3 border-l-4 border-down bg-red-50 px-3 py-2 text-sm text-down"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="h-[52px] w-full rounded-md bg-primary text-lg text-white hover:bg-primary-dark focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Login'}
          </button>
        </form>
      </div>
    </main>
  )
}
