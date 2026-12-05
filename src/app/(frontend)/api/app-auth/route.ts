import { appAuth } from '@/lib/app-auth'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { employeeId?: unknown; password?: unknown } | null
  if (!body || typeof body.employeeId !== 'string' || typeof body.password !== 'string') {
    return Response.json({ error: 'Employee ID and password are required.' }, { status: 400 })
  }
  const employeeId = body.employeeId.trim().toLowerCase()
  if (!/^[a-z0-9-]{3,30}$/.test(employeeId) || body.password.length < 8) {
    return Response.json({ error: 'Invalid employee credentials.' }, { status: 400 })
  }
  try {
    const result = await appAuth.login(`${employeeId}@employees.superdaddy.local`, body.password)
    if (!result.token || !result.user || result.user.role !== 'employee') {
      return Response.json({ error: 'Employee access required.' }, { status: 403 })
    }
    await appAuth.setSession(result.token)
    return Response.json({ ok: true, name: result.user.name })
  } catch {
    return Response.json({ error: 'Incorrect employee ID or password.' }, { status: 401 })
  }
}

export async function DELETE() {
  await appAuth.clearSession()
  return Response.json({ ok: true })
}
