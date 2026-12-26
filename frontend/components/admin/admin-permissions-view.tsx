"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { listAdminPermissions, listAdminUsers, updateAdminUserPermissions } from "@/lib/api/admin";
import { getErrorMessage } from "@/lib/api/client";
import { useAdminAuthError } from "./use-admin-auth-error";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AdminManagedUser, AdminPermissionDefinition } from "@/types";

function groupPermissions(items: AdminPermissionDefinition[]) {
  const map = new Map<string, AdminPermissionDefinition[]>();
  for (const item of items) {
    const list = map.get(item.group) ?? [];
    list.push(item);
    map.set(item.group, list);
  }
  return [...map.entries()];
}

export function AdminPermissionsView() {
  const handleAuthError = useAdminAuthError();
  const [users, setUsers] = useState<AdminManagedUser[]>([]);
  const [permissions, setPermissions] = useState<AdminPermissionDefinition[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const grouped = useMemo(() => groupPermissions(permissions), [permissions]);
  const selectedUser = useMemo(
    () => users.find((user) => user.userId === selectedUserId) ?? null,
    [users, selectedUserId],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [userRows, permissionRows] = await Promise.all([listAdminUsers(), listAdminPermissions()]);
      const manageableUsers = userRows.filter((user) => !user.isSuperAdmin);
      setUsers(manageableUsers);
      setPermissions(permissionRows);
      const firstUser = manageableUsers[0];
      if (firstUser) {
        setSelectedUserId(firstUser.userId);
        setSelectedPermissions(firstUser.permissions);
      }
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial users + permissions load
    void load();
  }, [load]);

  function toggle(key: string) {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  }

  async function handleSave() {
    if (!selectedUser) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await updateAdminUserPermissions(selectedUser.userId, selectedPermissions);
      setUsers((prev) => prev.map((user) => (user.userId === updated.userId ? updated : user)));
      setSuccess("Permissions updated.");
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
        <h1 className="text-xl font-bold text-ink">Permissions</h1>
        <p className="mt-1 text-sm text-ink-muted">Choose a user and decide which admin pages they can access.</p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">
          {error}
        </p>
      )}
      {success && <p className="rounded-lg bg-success-50 px-3 py-2 text-sm text-success-700">{success}</p>}

      <Card className="space-y-3">
        {loading ? (
          <p className="text-sm text-ink-muted">Loading users and permissions…</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-ink-muted">No managed users yet. Create one first in Add users.</p>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                Select user
              </label>
              <select
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm"
                value={selectedUserId}
                onChange={(e) => {
                  const userId = e.target.value;
                  setSelectedUserId(userId);
                  const user = users.find((item) => item.userId === userId);
                  setSelectedPermissions(user?.permissions ?? []);
                }}
              >
                {users.map((user) => (
                  <option key={user.userId} value={user.userId}>
                    {user.displayName} ({user.username}) · {user.position}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
              {grouped.map(([group, items]) => (
                <div key={group}>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">{group}</p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {items.map((item) => (
                      <label key={item.key} className="inline-flex items-center gap-2 text-sm text-ink">
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(item.key)}
                          onChange={() => toggle(item.key)}
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Button type="button" variant="admin" size="sm" onClick={() => void handleSave()} disabled={saving}>
                {saving ? "Saving…" : "Save permissions"}
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
