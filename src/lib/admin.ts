// Shapes returned by the backend's user-management endpoints

export type Audited = {
  id: string
  createdDate: string
  createdBy: string
  updatedDate: string
  updatedBy: string
}

export type Ref = { id: string; name: string }

export type Permission = Audited & {
  name: string
  position: number
  parentId: string | null
  icon: string | null
  path: string | null
}

export type Role = Audited & { name: string; description: string | null; permissionIds: string[] }

export type Group = Audited & {
  name: string
  description: string | null
  parentGroupId: string | null
  parentGroupName: string | null
}

export type UserStatus = 'ACTIVE' | 'INACTIVE'

export type User = Audited & {
  username: string
  name: string
  email: string | null
  position: string | null
  status: UserStatus
  roles: Ref[]
  groups: Ref[]
}

export type Session = Audited & {
  username: string
  name: string
  expiresDate: string
  ipAddress: string | null
  userAgent: string | null
}

export type TreeNode<T> = T & { children: TreeNode<T>[] }

/** Nests a flat list by `parentId`, keeping the list's order among siblings. */
export function buildTree<T extends { id: string }>(
  items: T[],
  parentOf: (item: T) => string | null,
): TreeNode<T>[] {
  const nodes = new Map(items.map((item) => [item.id, { ...item, children: [] as TreeNode<T>[] }]))
  const roots: TreeNode<T>[] = []
  for (const node of nodes.values()) {
    const parentId = parentOf(node)
    const parent = parentId ? nodes.get(parentId) : undefined
    if (parent) parent.children.push(node)
    else roots.push(node)
  }
  return roots
}

/** Each item labelled with its ancestors, e.g. "Administration › Users", in tree order. */
export function pathLabels<T extends { id: string; name: string }>(
  items: T[],
  parentOf: (item: T) => string | null,
) {
  const result: { item: T; label: string }[] = []
  const walk = (nodes: TreeNode<T>[], prefix: string) => {
    for (const node of nodes) {
      const label = prefix ? `${prefix} › ${node.name}` : node.name
      result.push({ item: node, label })
      walk(node.children, label)
    }
  }
  walk(buildTree(items, parentOf), '')
  return result
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
