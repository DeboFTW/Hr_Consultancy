import { useState } from 'react'
import { roleNames, type Role } from '../../../../shared/admin'
import { FormMessage } from '../../components/form/Fields'
import { api } from '../../services/api'
import { useAction, useLoad } from '../data'
import { FieldForm, type FieldDef } from '../FieldForm'
import { Badge, ErrorBox, Heading, Loading, Panel, Table } from '../ui'

interface User {
  id: string
  full_name: string
  email: string
  active: boolean
  roles: Role[]
}

const rolesField: FieldDef = { key: 'roles', label: 'Roles', type: 'checks', choices: Object.entries(roleNames) }

export default function Users() {
  const { data, error, reload } = useLoad<{ items: User[] }>('/admin/users')
  const [editing, setEditing] = useState<Partial<User>>()
  const [secret, setSecret] = useState<{ email: string; password: string }>()
  const action = useAction()

  async function save(values: any) {
    if (editing!.id) await api(`/admin/users/${editing!.id}`, values, 'PUT')
    else {
      const { password } = await api<{ password: string }>('/admin/users', values)
      setSecret({ email: values.email, password })
    }
    setEditing(undefined)
    reload()
  }
  const resetPassword = (user: User) =>
    window.confirm(`Set a new temporary password for ${user.full_name}?`) &&
    void action.run(async () => {
      const { password } = await api<{ password: string }>(`/admin/users/${user.id}/password`, {})
      setSecret({ email: user.email, password })
    })

  return (
    <>
      <Heading title="Users">
        <button type="button" className="btn btn-primary" onClick={() => (setEditing({ roles: ['recruiter'] }), setSecret(undefined))}>New user</button>
      </Heading>
      <div className="space-y-5">
        <FormMessage kind="error">{action.error}</FormMessage>
        {secret && (
          <div role="status" className="card bg-mint p-4">
            <p className="font-bold">Temporary password for {secret.email}</p>
            <p className="my-2 font-mono text-lg break-all select-all">{secret.password}</p>
            <p>It is shown only now. Send it privately; they can change it with "Forgot password".</p>
            <button type="button" className="btn btn-light mt-3" onClick={() => setSecret(undefined)}>I have copied it</button>
          </div>
        )}
        {editing && (
          <Panel title={editing.id ? `Edit ${editing.full_name}` : 'New user'}>
            <FieldForm
              key={editing.id ?? 'new'}
              label="User"
              submit={editing.id ? 'Save' : 'Create account'}
              fields={[
                { key: 'full_name', label: 'Full name' },
                ...(editing.id ? [{ key: 'active', label: 'Account is active', type: 'checkbox' } as FieldDef] : [{ key: 'email', label: 'Email', type: 'email' } as FieldDef]),
                rolesField,
              ]}
              values={editing}
              onSubmit={save}
              onCancel={() => setEditing(undefined)}
            />
          </Panel>
        )}
        <ErrorBox message={error} onRetry={reload} />
        {!data && !error && <Loading />}
        {data && (
          <Panel>
            <Table<User>
              label="Staff accounts"
              empty="No users."
              rows={data.items}
              rowKey={(u) => u.id}
              columns={[
                { label: 'Name', cell: (u) => <><span className="font-bold">{u.full_name}</span><div className="text-sm text-muted">{u.email}</div></> },
                { label: 'Roles', cell: (u) => u.roles.map((r) => roleNames[r]).join(', ') },
                { label: 'State', cell: (u) => <Badge tone={u.active ? 'bg-mint' : 'bg-coral'}>{u.active ? 'Active' : 'Deactivated'}</Badge> },
                {
                  label: 'Actions',
                  cell: (u) => (
                    <span className="flex flex-wrap justify-end gap-4 md:justify-start">
                      <button type="button" className="py-1 font-semibold underline" onClick={() => (setEditing(u), setSecret(undefined))}>Edit<span className="sr-only"> {u.full_name}</span></button>
                      <button type="button" className="py-1 font-semibold underline" onClick={() => resetPassword(u)}>New password<span className="sr-only"> for {u.full_name}</span></button>
                    </span>
                  ),
                },
              ]}
            />
          </Panel>
        )}
      </div>
    </>
  )
}
