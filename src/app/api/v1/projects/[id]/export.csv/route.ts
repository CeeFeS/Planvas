import { exportCsv } from '@/server/planvas-service'
import { readQuery, withAuth } from '@/server/rest'
import { LanguageSchema } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withAuth<{ id: string }>(async (ctx, request, { id }) => {
  const lang = LanguageSchema.default('en').parse(readQuery(request).lang)
  const { file_name, content } = await exportCsv(ctx, id, lang)
  return new Response(content, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${file_name}"`,
    },
  })
})
