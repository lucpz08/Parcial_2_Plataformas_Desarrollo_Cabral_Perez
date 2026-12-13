import { useState } from 'react'
import { AtSign, ImageIcon, Mail, Save } from 'lucide-react'
import { Alert, Avatar, Button, Field, Input, Select, Textarea } from '@/components/ui'
import { PROFILE_BIO_MAX_LENGTH, PROVINCES } from '@/data/constants'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { useUsernameAvailability } from '@/hooks/useUsernameAvailability'
import { profilesApi } from '@/services/api/profiles'
import { isBlank, isEmail, isValidUsername } from '@/utils/validation'
import styles from './EditProfilePage.module.css'

function toForm(user) {
  return {
    displayName: user.displayName,
    username: user.username,
    email: user.email,
    bio: user.bio ?? '',
    province: user.province ?? '',
    city: user.city ?? '',
    avatarUrl: user.avatarUrl ?? '',
  }
}

function isValidUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function validateProfileForm(form, usernameTaken) {
  const errors = {}
  if (isBlank(form.displayName) || form.displayName.trim().length < 3) errors.displayName = 'Ingresá un nombre de al menos 3 caracteres.'
  if (!isValidUsername(form.username.trim().toLowerCase())) {
    errors.username = 'Usá de 3 a 20 caracteres: minúsculas, números, punto o guion bajo.'
  } else if (usernameTaken) {
    errors.username = 'Ese nombre de usuario ya está en uso.'
  }
  if (!isEmail(form.email.trim().toLowerCase())) errors.email = 'Ingresá un email válido.'
  if (form.bio.trim().length > PROFILE_BIO_MAX_LENGTH) errors.bio = `La bio admite hasta ${PROFILE_BIO_MAX_LENGTH} caracteres.`
  if (form.avatarUrl.trim() && !isValidUrl(form.avatarUrl.trim())) errors.avatarUrl = 'Ingresá una URL que empiece con http:// o https://'
  return errors
}

export function ProfileForm({ user, onChange }) {
  const toast = useToast()
  const { refreshUser } = useAuth()
  const [initial, setInitial] = useState(() => toForm(user))
  const [form, setForm] = useState(initial)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')
  const [serverErrors, setServerErrors] = useState({})

  const usernameChanged = form.username.trim().toLowerCase() !== user.username
  const availability = useUsernameAvailability(usernameChanged ? form.username : '')
  const validation = validateProfileForm(form, usernameChanged && availability.status === 'taken')
  const errors = attempted ? { ...serverErrors, ...validation } : {}
  const dirty = Object.keys(form).some((key) => form[key] !== initial[key])
  const usernameError = validation.username
  const usernameHint =
    usernameChanged && !usernameError && availability.status === 'available'
      ? `✓ @${form.username.trim().toLowerCase()} está disponible`
      : usernameChanged && availability.status === 'checking'
      ? 'Revisando si está disponible...'
      : `Tu perfil: riolup.com/@${user.username}`

  function update(field, value) {
    const next = { ...form, [field]: value }
    setForm(next)
    onChange(next)
    setServerErrors((current) => ({ ...current, [field]: undefined }))
  }

  function reset() {
    setForm(initial)
    onChange(initial)
    setAttempted(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setAttempted(true)
    setServerError('')
    if (Object.keys(validation).length > 0) return

    setSaving(true)
    try {
      const updated = await profilesApi.update(form)
      const saved = toForm(updated)
      setInitial(saved)
      setForm(saved)
      onChange(saved)
      setAttempted(false)
      toast.success('Perfil actualizado')
      await refreshUser()
    } catch (error) {
      if (error.field) setServerErrors({ [error.field]: error.message })
      else setServerError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className={styles.section} onSubmit={handleSubmit} noValidate>
      <header className={styles.sectionHeader}>
        <h2>Datos del perfil</h2>
        <p>Lo que ven los demás coleccionistas en tu perfil público y en tus publicaciones.</p>
      </header>

      {serverError && <Alert tone="danger">{serverError}</Alert>}

      <div className={styles.avatarRow}>
        <Avatar name={form.displayName || user.displayName} src={form.avatarUrl.trim() || null} size={72} />
        <Field label="Foto de perfil (URL)" hint="Opcional. Si la dejás vacía usamos tus iniciales." error={errors.avatarUrl}>
          <Input
            icon={ImageIcon}
            type="url"
            placeholder="https://..."
            value={form.avatarUrl}
            onChange={(event) => update('avatarUrl', event.target.value)}
          />
        </Field>
      </div>

      <div className={styles.grid}>
        <Field label="Nombre visible" error={errors.displayName} required>
          <Input value={form.displayName} onChange={(event) => update('displayName', event.target.value)} maxLength={40} />
        </Field>
        <Field label="Nombre de usuario" hint={usernameHint} error={errors.username ?? (usernameChanged ? usernameError : undefined)} required>
          <Input
            icon={AtSign}
            value={form.username}
            onChange={(event) => update('username', event.target.value)}
            autoComplete="username"
            maxLength={20}
          />
        </Field>
      </div>

      <Field label="Email" hint="Lo usás para ingresar. No se muestra en tu perfil." error={errors.email} required>
        <Input icon={Mail} type="email" value={form.email} onChange={(event) => update('email', event.target.value)} autoComplete="email" />
      </Field>

      <Field label="Bio" hint={`${form.bio.length}/${PROFILE_BIO_MAX_LENGTH} · Qué coleccionás, qué buscás, cómo preferís entregar.`} error={errors.bio}>
        <Textarea rows={3} value={form.bio} onChange={(event) => update('bio', event.target.value)} />
      </Field>

      <div className={styles.grid}>
        <Field label="Provincia">
          <Select
            options={PROVINCES}
            placeholder="Sin especificar"
            value={form.province}
            onChange={(event) => update('province', event.target.value)}
          />
        </Field>
        <Field label="Ciudad">
          <Input value={form.city} onChange={(event) => update('city', event.target.value)} maxLength={40} />
        </Field>
      </div>

      <footer className={styles.footer}>
        {dirty && <span className={styles.unsaved}>Tenés cambios sin guardar</span>}
        <Button type="button" variant="ghost" onClick={reset} disabled={!dirty || saving}>
          Descartar
        </Button>
        <Button type="submit" icon={Save} loading={saving} disabled={!dirty}>
          Guardar cambios
        </Button>
      </footer>
    </form>
  )
}
