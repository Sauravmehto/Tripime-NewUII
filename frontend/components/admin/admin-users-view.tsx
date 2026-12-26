"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createAdminUser, listAdminUsers } from "@/lib/api/admin";
import { getErrorMessage } from "@/lib/api/client";
import { ADMIN_PAGE_PERMISSIONS } from "@/lib/admin/permissions";
import { useAdminAuthError } from "./use-admin-auth-error";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { AdminManagedUser } from "@/types";

function groupedPermissions() {
  const map = new Map<string, typeof ADMIN_PAGE_PERMISSIONS>();
  for (const item of ADMIN_PAGE_PERMISSIONS) {
    const list = map.get(item.group) ?? [];
    list.push(item);
    map.set(item.group, list);
  }
  return [...map.entries()];
}

export function AdminUsersView() {
  const handleAuthError = useAdminAuthError();
  const [users, setUsers] = useState<AdminManagedUser[]>([]);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [position, setPosition] = useState("Employee");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const permissionGroups = useMemo(() => groupedPermissions(), []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listAdminUsers();
      setUsers(data);
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin users load
    void load();
  }, [load]);

  function togglePermission(key: string) {
    setPermissions((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
  }

  async function handleCreate() {
    setSaving(true);
    setError("");
    try {
      await createAdminUser({
        username: username.trim(),
        displayName: displayName.trim(),
        position: position.trim(),
        password,
        permissions,
        active: true,
      });
      setUsername("");
      setDisplayName("");
      setPosition("Employee");
      setPassword("");
      setPermissions([]);
      await load();
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-ink">Add users</h1>
        <p className="mt-1 text-sm text-ink-muted">Primary admin can create employee/developer users and set page access.</p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">
          {error}
        </p>
      )}

      <Card className="space-y-3">
        <h2 className="text-sm font-bold text-ink">Create new admin user</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Login ID">
            <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="employee1" />
          </Field>
          <Field label="Display name">
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Amit Kumar" />
          </Field>
          <Field label="Position">
            <Input value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Developer" />
          </Field>
          <Field label="Password">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </Field>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">Page permissions</p>
          <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            {permissionGroups.map(([group, items]) => (
              <div key={group}>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">{group}</p>
                <div className="grid gap-1 sm:grid-cols-2">
                  {items.map((item) => (
                    <label key={item.key} className="inline-flex items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        checked={permissions.includes(item.key)}
                        onChange={() => togglePermission(item.key)}
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Button
            type="button"
            variant="admin"
            size="sm"
            disabled={saving || !username.trim() || !displayName.trim() || !position.trim() || password.length < 8}
            onClick={() => void handleCreate()}
          >
            {saving ? "Creating user…" : "Create user"}
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-sm font-bold text-ink">Existing users</h2>
        {loading ? (
          <p className="text-sm text-ink-muted">Loading users…</p>
        ) : (
          <div className="space-y-2">
            {users.map((user) => (
              <div key={user.userId} className="rounded-lg border border-neutral-200 bg-white px-3 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {user.displayName} <span className="font-normal text-ink-muted">({user.username})</span>
                  </p>
                  {user.isSuperAdmin ? <Badge tone="primary">Primary admin</Badge> : null}
                  {!user.active ? <Badge tone="warning">Inactive</Badge> : null}
                </div>
                <p className="mt-0.5 text-xs text-ink-subtle">
                  {user.position} · {user.permissions.length} page permissions
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
