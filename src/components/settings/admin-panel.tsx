'use client'

import { useState, useEffect, useMemo, type ReactNode } from 'react'
import {
  Users,
  Plus,
  Trash2,
  Shield,
  ShieldOff,
  Eye,
  Edit,
  Pencil,
  Loader2,
  AlertCircle,
  Search,
  FolderOpen,
  X,
  Check,
  Crown,
} from 'lucide-react'
import type { User, ProjectPermission } from '@/lib/types'
import * as api from '@/lib/pocketbase-api'
import type { ProjectWithOwner } from '@/lib/pocketbase-api'
import { useAuth } from '@/lib/auth-context'
import { useTranslation } from '@/lib/language-context'

type AdminTab = 'users' | 'projects'

const inputClass = `w-full px-3 py-2 rounded-lg border border-paper-lines bg-surface
  text-ink placeholder:text-ink-faded text-sm
  focus:outline-none focus:ring-2 focus:ring-ink-blue/20 focus:border-ink-blue`

export function AdminPanel() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<AdminTab>('users')

  const tabs = [
    { id: 'users' as const, label: t('admin', 'users'), icon: Users },
    { id: 'projects' as const, label: t('admin', 'projectsTab'), icon: FolderOpen },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-hand text-xl text-ink mb-2">{t('admin', 'title')}</h3>
        <p className="text-sm text-ink-light">
          {t('admin', 'subtitle')}
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 border-b border-paper-lines pb-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-all
              ${activeTab === tab.id
                ? 'bg-surface text-ink border border-paper-lines border-b-white -mb-[1px]'
                : 'text-ink-light hover:text-ink hover:bg-paper-warm/50'
              }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'users' && <UserManagement />}
      {activeTab === 'projects' && <ProjectAdministration />}
    </div>
  )
}

// ==================== Shared bits ====================

function ErrorBanner({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
      <AlertCircle size={16} className="text-red-500" />
      <span className="text-sm text-red-700 flex-1">{message}</span>
      <button onClick={onClose} className="text-red-400 hover:text-red-600">
        <X size={16} />
      </button>
    </div>
  )
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-surface rounded-lg shadow-xl w-full max-w-md p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-hand text-lg text-ink">{title}</h4>
          <button onClick={onClose} className="btn-icon">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function userLabel(user: User | undefined, fallback: string): string {
  if (!user) return fallback
  return user.name ? `${user.name} (${user.email})` : user.email
}

// ==================== User Management ====================

function UserManagement() {
  const { t, language } = useTranslation()
  const { user: currentUser, refreshUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [projects, setProjects] = useState<ProjectWithOwner[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [deleting, setDeleting] = useState<User | null>(null)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [usersData, projectsData] = await Promise.all([api.fetchUsers(), api.fetchAllProjects()])
      setUsers(usersData)
      setProjects(projectsData)
      setError(null)
    } catch (err) {
      console.error('Failed to load users:', err)
      setError(t('admin', 'loadingError'))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const projectCount = useMemo(() => {
    const counts = new Map<string, number>()
    projects.forEach(p => counts.set(p.user_id, (counts.get(p.user_id) ?? 0) + 1))
    return counts
  }, [projects])

  const handleToggleAdmin = async (user: User) => {
    if (user.id === currentUser?.id) {
      setError(t('admin', 'cannotChangeOwnAdmin'))
      return
    }

    try {
      setProcessingId(user.id)
      const updated = await api.updateUser(user.id, { isAdmin: !user.isAdmin })
      setUsers(prev => prev.map(u => u.id === user.id ? updated : u))
    } catch (err) {
      console.error('Failed to toggle admin:', err)
      setError(t('admin', 'adminToggleError'))
    } finally {
      setProcessingId(null)
    }
  }

  const query = searchQuery.toLowerCase()
  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(query) ||
    user.email?.toLowerCase().includes(query)
  )

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })

  return (
    <div className="space-y-4">
      {/* Header with Search and Add */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faded" />
          <input
            type="text"
            placeholder={t('admin', 'searchUsers')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`${inputClass} pl-9 pr-4`}
          />
        </div>
        <button
          onClick={() => setEditing('new')}
          className="btn-notebook btn-notebook-primary text-sm"
        >
          <Plus size={16} />
          {t('admin', 'addUser')}
        </button>
      </div>

      {error && <ErrorBanner message={error} onClose={() => setError(null)} />}

      {/* User List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-ink-faded" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-8 text-ink-faded">
          {searchQuery ? t('admin', 'noUsersFound') : t('admin', 'noUsersYet')}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredUsers.map(user => {
            const isSelf = user.id === currentUser?.id
            const count = projectCount.get(user.id) ?? 0
            const isBusy = processingId === user.id
            return (
              <div
                key={user.id}
                className={`paper-card p-4 flex items-center gap-4 transition-all ${isBusy ? 'opacity-50' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                  ${user.isAdmin
                    ? 'bg-gradient-to-br from-ink-blue to-blue-600'
                    : 'bg-gradient-to-br from-paper-lines to-paper-warm'
                  }`}
                >
                  {user.isAdmin ? (
                    <Shield size={18} className="text-white" />
                  ) : (
                    <Users size={18} className="text-ink-light" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-ink truncate">
                      {user.name || t('common', 'unnamed')}
                    </span>
                    {isSelf && (
                      <span className="text-xs bg-ink-blue/10 text-ink-blue px-2 py-0.5 rounded">
                        {t('common', 'you')}
                      </span>
                    )}
                    {user.isAdmin && (
                      <span className="text-xs bg-ink-blue/10 text-ink-blue px-2 py-0.5 rounded">
                        {t('profile', 'administrator')}
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-ink-light truncate block">
                    {user.email}
                  </span>
                  <span className="text-xs text-ink-faded block">
                    {count === 1
                      ? t('admin', 'projectCountOne')
                      : t('admin', 'projectCount').replace('{count}', String(count))}
                    {user.created && ` · ${t('admin', 'createdOn')} ${formatDate(user.created)}`}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleAdmin(user)}
                    disabled={isBusy || isSelf}
                    className={`btn-icon ${user.isAdmin ? 'text-ink-blue' : 'text-ink-faded'}
                      disabled:opacity-30 disabled:cursor-not-allowed`}
                    title={isSelf
                      ? t('admin', 'cannotChangeOwnAdmin')
                      : user.isAdmin ? t('admin', 'revokeAdmin') : t('admin', 'makeAdmin')}
                  >
                    {isBusy ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : user.isAdmin ? (
                      <ShieldOff size={16} />
                    ) : (
                      <Shield size={16} />
                    )}
                  </button>
                  <button
                    onClick={() => setEditing(user)}
                    disabled={isBusy}
                    className="btn-icon text-ink-faded hover:text-ink disabled:opacity-30"
                    title={t('admin', 'editUser')}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setDeleting(user)}
                    disabled={isBusy || isSelf}
                    className="btn-icon text-ink-faded hover:text-red-500 hover:bg-red-50
                      disabled:opacity-30 disabled:cursor-not-allowed"
                    title={isSelf ? t('admin', 'cannotDeleteSelf') : t('admin', 'deleteUser')}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {editing && (
        <UserFormModal
          user={editing === 'new' ? null : editing}
          isSelf={editing !== 'new' && editing.id === currentUser?.id}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setUsers(prev =>
              prev.some(u => u.id === saved.id)
                ? prev.map(u => u.id === saved.id ? saved : u)
                : [...prev, saved]
            )
            if (saved.id === currentUser?.id) refreshUser()
            setEditing(null)
          }}
        />
      )}

      {deleting && currentUser && (
        <DeleteUserModal
          user={deleting}
          users={users}
          currentUserId={currentUser.id}
          ownedProjects={projectCount.get(deleting.id) ?? 0}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setDeleting(null)
            loadData()
          }}
        />
      )}
    </div>
  )
}

// ==================== Create / Edit User ====================

interface UserFormModalProps {
  /** null creates a new user */
  user: User | null
  isSelf: boolean
  onClose: () => void
  onSaved: (user: User) => void
}

function UserFormModal({ user, isSelf, onClose, onSaved }: UserFormModalProps) {
  const { t } = useTranslation()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [isAdmin, setIsAdmin] = useState(user?.isAdmin ?? false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name || !email || (!user && !password)) {
      setError(t('setup', 'fillAllFields'))
      return
    }

    if (password && password.length < 8) {
      setError(t('setup', 'minPassword'))
      return
    }

    try {
      setIsLoading(true)
      const saved = user
        ? await api.updateUser(user.id, {
            name,
            ...(email !== user.email ? { email } : {}),
            ...(password ? { password, passwordConfirm: password } : {}),
            ...(isSelf ? {} : { isAdmin }),
          })
        : await api.createUser({ name, email, password, passwordConfirm: password, isAdmin })
      onSaved(saved)
    } catch (err) {
      console.error('Failed to save user:', err)
      setError(t('admin', user ? 'updateUserError' : 'createUserError'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Modal title={t('admin', user ? 'editUser' : 'addUserTitle')} onClose={onClose}>
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-ink-light mb-1">{t('admin', 'name')}</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={t('setup', 'namePlaceholder')}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-sm text-ink-light mb-1">{t('auth', 'email')}</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder={t('auth', 'emailPlaceholder')}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-sm text-ink-light mb-1">
            {user ? t('admin', 'newPassword') : t('auth', 'password')}
          </label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder={user ? t('admin', 'newPasswordHint') : t('setup', 'minChars')}
            autoComplete="new-password"
            className={inputClass}
          />
        </div>

        <label
          className={`flex items-center gap-3 py-2 ${isSelf ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          title={isSelf ? t('admin', 'cannotChangeOwnAdmin') : undefined}
        >
          <input
            type="checkbox"
            checked={isAdmin}
            disabled={isSelf}
            onChange={e => setIsAdmin(e.target.checked)}
            className="w-4 h-4 rounded border-paper-lines text-ink-blue focus:ring-ink-blue/20"
          />
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-ink-blue" />
            <span className="text-sm text-ink">{t('admin', user ? 'isAdministrator' : 'createAsAdmin')}</span>
          </div>
        </label>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 btn-notebook text-sm">
            {t('common', 'cancel')}
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 btn-notebook btn-notebook-primary text-sm"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin mx-auto" />
            ) : (
              t('common', user ? 'save' : 'create')
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ==================== Delete User ====================

interface DeleteUserModalProps {
  user: User
  users: User[]
  currentUserId: string
  ownedProjects: number
  onClose: () => void
  onDeleted: () => void
}

function DeleteUserModal({ user, users, currentUserId, ownedProjects, onClose, onDeleted }: DeleteUserModalProps) {
  const { t } = useTranslation()
  const [transferTo, setTransferTo] = useState(currentUserId)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const recipients = users.filter(u => u.id !== user.id)
  const displayName = user.name || user.email

  const handleDelete = async () => {
    setError(null)
    try {
      setIsLoading(true)
      await api.deleteUser(user.id, ownedProjects > 0 ? transferTo : undefined)
      onDeleted()
    } catch (err) {
      console.error('Failed to delete user:', err)
      setError(t('admin', 'deleteUserError'))
      setIsLoading(false)
    }
  }

  return (
    <Modal title={t('admin', 'deleteUserTitle')} onClose={onClose}>
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <p className="text-sm text-ink">
          {t('admin', 'deleteUserText').replace('{name}', displayName)}
        </p>

        {ownedProjects > 0 ? (
          <div>
            <label className="block text-sm text-ink-light mb-1">
              {(ownedProjects === 1
                ? t('admin', 'transferProjectsToOne')
                : t('admin', 'transferProjectsTo')
              ).replace('{count}', String(ownedProjects))}
            </label>
            <select value={transferTo} onChange={e => setTransferTo(e.target.value)} className={inputClass}>
              {recipients.map(u => (
                <option key={u.id} value={u.id}>
                  {userLabel(u, u.id)}{u.id === currentUserId ? ` – ${t('common', 'you')}` : ''}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="text-sm text-ink-faded">{t('admin', 'noProjectsToTransfer')}</p>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 btn-notebook text-sm">
            {t('common', 'cancel')}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isLoading}
            className="flex-1 min-h-[34px] px-4 rounded-[5px] text-sm font-medium
              text-red-600 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin mx-auto" />
            ) : (
              t('admin', 'deleteUser')
            )}
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ==================== Projects ====================

function ProjectAdministration() {
  const { t } = useTranslation()
  const [projects, setProjects] = useState<ProjectWithOwner[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [projectPermissions, setProjectPermissions] = useState<ProjectPermission[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showAddPermission, setShowAddPermission] = useState(false)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const selectedProject = projects.find(p => p.id === selectedId) ?? null

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        const [projectsData, usersData] = await Promise.all([
          api.fetchAllProjects(),
          api.fetchUsers(),
        ])
        setProjects(projectsData)
        setUsers(usersData)
        if (projectsData.length > 0) {
          setSelectedId(projectsData[0].id)
        }
      } catch (err) {
        console.error('Failed to load data:', err)
        setError(t('admin', 'loadingDataError'))
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [t])

  const loadPermissions = async (projectId: string) => {
    try {
      setIsLoadingPermissions(true)
      setProjectPermissions(await api.fetchProjectPermissions(projectId))
    } catch (err) {
      console.error('Failed to load permissions:', err)
      setError(t('admin', 'loadingPermissionsError'))
    } finally {
      setIsLoadingPermissions(false)
    }
  }

  useEffect(() => {
    if (selectedId) loadPermissions(selectedId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  const handleTransferOwner = async (userId: string) => {
    if (!selectedProject || userId === selectedProject.user_id) return
    const owner = users.find(u => u.id === userId)
    try {
      setProcessingId('owner')
      await api.transferProjectOwner(selectedProject.id, userId)
      setProjects(prev => prev.map(p =>
        p.id === selectedProject.id
          ? { ...p, user_id: userId, ownerName: owner?.name, ownerEmail: owner?.email }
          : p
      ))
      await loadPermissions(selectedProject.id)
    } catch (err) {
      console.error('Failed to transfer project:', err)
      setError(t('admin', 'transferOwnerError'))
    } finally {
      setProcessingId(null)
    }
  }

  const handleUpdatePermission = async (permId: string, level: 'view' | 'edit') => {
    try {
      setProcessingId(permId)
      await api.updatePermission(permId, { permission_level: level })
      setProjectPermissions(prev =>
        prev.map(p => p.id === permId ? { ...p, permission_level: level } : p)
      )
    } catch (err) {
      console.error('Failed to update permission:', err)
      setError(t('admin', 'updatePermissionError'))
    } finally {
      setProcessingId(null)
    }
  }

  const handleDeletePermission = async (permId: string) => {
    try {
      setProcessingId(permId)
      await api.deletePermission(permId)
      setProjectPermissions(prev => prev.filter(p => p.id !== permId))
    } catch (err) {
      console.error('Failed to delete permission:', err)
      setError(t('admin', 'deletePermissionError'))
    } finally {
      setProcessingId(null)
    }
  }

  const handleAddPermission = async (userId: string, level: 'view' | 'edit') => {
    if (!selectedProject) return

    try {
      await api.createPermission({
        user_id: userId,
        project_id: selectedProject.id,
        permission_level: level,
      })
      // Reload to get expanded user data
      await loadPermissions(selectedProject.id)
      setShowAddPermission(false)
    } catch (err) {
      console.error('Failed to add permission:', err)
      setError(t('admin', 'addPermissionError'))
    }
  }

  // Admins and the owner already have full access
  const usersWithoutAccess = users.filter(
    u => !projectPermissions.some(p => p.user_id === u.id) && !u.isAdmin && u.id !== selectedProject?.user_id
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 size={24} className="animate-spin text-ink-faded" />
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-8 text-ink-faded">
        {t('admin', 'noProjectsYet')}
      </div>
    )
  }

  const ownerKnown = !!selectedProject && users.some(u => u.id === selectedProject.user_id)

  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error} onClose={() => setError(null)} />}

      {/* Project Selector */}
      <div>
        <label className="block text-sm text-ink-light mb-2">{t('admin', 'selectProject')}</label>
        <select value={selectedId} onChange={e => setSelectedId(e.target.value)} className={inputClass}>
          {projects.map(project => (
            <option key={project.id} value={project.id}>
              {project.name} – {project.ownerName || project.ownerEmail || t('common', 'unknown')}
            </option>
          ))}
        </select>
      </div>

      {selectedProject && (
        <div className="space-y-3">
          {/* Owner */}
          <div className="paper-card p-3 flex items-center gap-3">
            <Crown size={16} className="text-ink-blue flex-shrink-0" />
            <span className="text-sm text-ink-light flex-shrink-0">{t('admin', 'owner')}</span>
            <select
              value={ownerKnown ? selectedProject.user_id : ''}
              onChange={e => handleTransferOwner(e.target.value)}
              disabled={processingId === 'owner'}
              className={`${inputClass} flex-1`}
              title={t('admin', 'transferOwner')}
            >
              {!ownerKnown && <option value="">{t('common', 'unknown')}</option>}
              {users.map(u => (
                <option key={u.id} value={u.id}>{userLabel(u, u.id)}</option>
              ))}
            </select>
            {processingId === 'owner' && <Loader2 size={16} className="animate-spin text-ink-faded" />}
          </div>

          <div className="flex items-center justify-between">
            <h4 className="font-medium text-ink">
              {t('admin', 'permissionsFor')} &quot;{selectedProject.name}&quot;
            </h4>
            <button
              onClick={() => setShowAddPermission(true)}
              disabled={usersWithoutAccess.length === 0}
              className="btn-notebook text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={14} />
              {t('admin', 'addPermission')}
            </button>
          </div>

          <p className="text-xs text-ink-faded">
            {t('admin', 'adminsHaveFullAccess')}
          </p>

          {isLoadingPermissions ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={20} className="animate-spin text-ink-faded" />
            </div>
          ) : projectPermissions.length === 0 ? (
            <div className="text-center py-6 text-ink-faded text-sm">
              {t('admin', 'noPermissionsYet')}
            </div>
          ) : (
            <div className="space-y-2">
              {projectPermissions.map(perm => {
                const permUser = perm.expand?.user_id
                return (
                  <div
                    key={perm.id}
                    className={`paper-card p-3 flex items-center gap-3 transition-all
                      ${processingId === perm.id ? 'opacity-50' : ''}`}
                  >
                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-ink text-sm truncate block">
                        {permUser?.name || t('common', 'unknown')}
                      </span>
                      <span className="text-xs text-ink-faded truncate block">
                        {permUser?.email || perm.user_id}
                      </span>
                    </div>

                    {/* Permission Level Toggle */}
                    <div className="flex items-center gap-1 bg-paper-warm rounded-lg p-1">
                      {(['view', 'edit'] as const).map(level => (
                        <button
                          key={level}
                          onClick={() => handleUpdatePermission(perm.id, level)}
                          disabled={processingId === perm.id}
                          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-all
                            ${perm.permission_level === level
                              ? 'bg-surface text-ink shadow-sm'
                              : 'text-ink-faded hover:text-ink'
                            }`}
                        >
                          {level === 'view' ? <Eye size={12} /> : <Edit size={12} />}
                          {t('admin', level)}
                        </button>
                      ))}
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => handleDeletePermission(perm.id)}
                      disabled={processingId === perm.id}
                      className="btn-icon text-ink-faded hover:text-red-500 hover:bg-red-50"
                      title={t('admin', 'removePermission')}
                    >
                      {processingId === perm.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {showAddPermission && selectedProject && (
        <AddPermissionModal
          users={usersWithoutAccess}
          onClose={() => setShowAddPermission(false)}
          onAdd={handleAddPermission}
        />
      )}
    </div>
  )
}

// ==================== Add Permission Modal ====================

interface AddPermissionModalProps {
  users: User[]
  onClose: () => void
  onAdd: (userId: string, level: 'view' | 'edit') => Promise<void>
}

function AddPermissionModal({ users, onClose, onAdd }: AddPermissionModalProps) {
  const { t } = useTranslation()
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [level, setLevel] = useState<'view' | 'edit'>('view')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUserId) return

    setIsLoading(true)
    try {
      await onAdd(selectedUserId, level)
    } finally {
      setIsLoading(false)
    }
  }

  const levels = [
    { id: 'view' as const, icon: Eye, label: t('admin', 'view'), hint: t('admin', 'viewOnly') },
    { id: 'edit' as const, icon: Edit, label: t('admin', 'edit'), hint: t('admin', 'fullAccess') },
  ]

  return (
    <Modal title={t('admin', 'addPermission')} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-ink-light mb-1">{t('admin', 'users')}</label>
          <select
            value={selectedUserId}
            onChange={e => setSelectedUserId(e.target.value)}
            className={inputClass}
          >
            <option value="">{t('admin', 'selectUser')}</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.name || user.email}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-ink-light mb-2">{t('admin', 'permission')}</label>
          <div className="flex gap-3">
            {levels.map(option => (
              <label
                key={option.id}
                className={`flex-1 flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all
                  ${level === option.id
                    ? 'border-ink-blue bg-ink-blue/5'
                    : 'border-paper-lines hover:border-ink-faded'
                  }`}
              >
                <input
                  type="radio"
                  name="level"
                  value={option.id}
                  checked={level === option.id}
                  onChange={() => setLevel(option.id)}
                  className="sr-only"
                />
                <option.icon size={16} className={level === option.id ? 'text-ink-blue' : 'text-ink-faded'} />
                <div>
                  <span className="text-sm font-medium text-ink block">{option.label}</span>
                  <span className="text-xs text-ink-faded">{option.hint}</span>
                </div>
                {level === option.id && <Check size={16} className="text-ink-blue ml-auto" />}
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 btn-notebook text-sm">
            {t('common', 'cancel')}
          </button>
          <button
            type="submit"
            disabled={isLoading || !selectedUserId}
            className="flex-1 btn-notebook btn-notebook-primary text-sm disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin mx-auto" />
            ) : (
              t('common', 'add')
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
