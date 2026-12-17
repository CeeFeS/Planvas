import { z } from 'zod'

/** Input schemas shared by the REST routes and the MCP tools. */

export const Id = z
  .string()
  .regex(/^[a-z0-9]{15}$/, 'Expected a 15-character record id')
  .meta({ examples: ['k3x9p2m7q1w8e5r'] })

export const IsoDate = z.iso.date({ error: 'Expected a date as YYYY-MM-DD' }).meta({ examples: ['2027-03-01'] })

export const HexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Expected a color as #RRGGBB')
  .meta({ examples: ['#216E39'] })

const Name = z.string().trim().min(1).max(500)

export const ResolutionSchema = z.enum(['day', 'week', 'month', 'year'])
export const PrioritySchema = z.enum(['immediate', 'high', 'medium', 'low', 'on_hold'])
export const PermissionSchema = z.enum(['view', 'edit'])
export const RowTypeSchema = z.enum(['task', 'resource'])
export const LanguageSchema = z.enum(['en', 'de'])

export const LoginInput = z.object({
  email: z.string().trim().min(1),
  password: z.string().min(1),
})

export const CreateProjectInput = z.object({
  name: Name.max(200),
  resolution: ResolutionSchema.describe('Size of one grid column; fixed after creation'),
  start_date: IsoDate,
  end_date: IsoDate,
  priority: PrioritySchema.optional(),
})

export const UpdateProjectInput = z.object({
  name: Name.max(200).optional(),
  start_date: IsoDate.optional(),
  end_date: IsoDate.optional(),
  priority: PrioritySchema.optional(),
})

export const CreateTaskInput = z.object({
  name: Name,
  parent_id: Id.optional().describe('Root task to nest under (one subtask level)'),
  display_id: z.string().trim().min(1).max(50).optional().describe('Defaults to the next number, or "<parent>.<n>"'),
})

export const UpdateTaskInput = z.object({
  name: Name.optional(),
  display_id: z.string().trim().min(1).max(50).optional(),
  parent_id: Id.nullable().optional().describe('Move under this root task, or null to make it a root task'),
})

export const CreateResourceInput = z.object({
  name: Name.max(200).describe('Person, room, vehicle, … - rows with the same name roll up together'),
  color_hex: HexColor.optional(),
})

export const UpdateResourceInput = z.object({
  name: Name.max(200).optional(),
  sort_order: z.number().int().min(0).optional(),
})

export const ResourceColorInput = z.object({
  color_hex: HexColor.nullable().describe('Color for every resource with this name; null removes it'),
  recolor_existing: z.boolean().default(false).describe('Also repaint cells painted earlier'),
})

const SlotSelection = {
  dates: z.array(IsoDate).min(1).max(1000).optional().describe('Any date inside each slot'),
  from: IsoDate.optional().describe('Range start (inclusive)'),
  to: IsoDate.meta({ examples: ['2027-03-31'] }).optional().describe('Range end (inclusive)'),
}

export const SetAllocationsInput = z.object({
  ...SlotSelection,
  percentage: z.number().gt(0).max(100),
  color_hex: HexColor.optional().describe('Defaults to the resource color, then your brush color'),
})

export const ClearAllocationsInput = z.object({
  ...SlotSelection,
  all: z.boolean().optional().describe('Clear every allocation of the resource'),
})

export const UtilizationQuery = z.object({
  from: IsoDate.optional(),
  to: IsoDate.optional(),
})

export const CreateColumnInput = z.object({
  name: Name.max(100),
})

export const UpdateColumnInput = z.object({
  name: Name.max(100).optional(),
  width: z.number().int().min(0).max(2000).optional().describe('Pixels; 0 = automatic'),
})

export const SetCustomValueInput = z.object({
  row_type: RowTypeSchema,
  row_id: Id.describe('Task or resource id'),
  value: z.string().max(100000).describe('Markdown; an empty string clears the cell'),
})

export const ShareLinkAction = z.enum(['enable', 'disable', 'regenerate'])

export const SetMemberInput = z.object({
  email: z.string().trim().email().optional(),
  user_id: Id.optional(),
  permission: PermissionSchema,
})

export type CreateProjectInput = z.infer<typeof CreateProjectInput>
export type UpdateProjectInput = z.infer<typeof UpdateProjectInput>
export type CreateTaskInput = z.infer<typeof CreateTaskInput>
export type UpdateTaskInput = z.infer<typeof UpdateTaskInput>
export type CreateResourceInput = z.infer<typeof CreateResourceInput>
export type UpdateResourceInput = z.infer<typeof UpdateResourceInput>
export type ResourceColorInput = z.infer<typeof ResourceColorInput>
export type SetAllocationsInput = z.infer<typeof SetAllocationsInput>
export type ClearAllocationsInput = z.infer<typeof ClearAllocationsInput>
export type UtilizationQuery = z.infer<typeof UtilizationQuery>
export type CreateColumnInput = z.infer<typeof CreateColumnInput>
export type UpdateColumnInput = z.infer<typeof UpdateColumnInput>
export type SetCustomValueInput = z.infer<typeof SetCustomValueInput>
export type ShareLinkAction = z.infer<typeof ShareLinkAction>
export type SetMemberInput = z.infer<typeof SetMemberInput>
