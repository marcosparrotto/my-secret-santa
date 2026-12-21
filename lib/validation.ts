import { z } from "zod";
const field = z.string().max(300);
const money = z.string().regex(/^(?:\d{1,9}(?:\.\d{1,2})?)?$/);
const timestamp = z.union([
  z.literal(""),
  z.iso.datetime({ local: true, precision: -1 }),
]);
const info = z.strictObject({
  name: field,
  date: timestamp,
  place: field,
  min: money,
  max: money,
  notes: z.string().max(2000),
  message: z.string().max(2000),
  until: timestamp,
  text: z.string().max(4000),
});
export const actionSchema = z
  .strictObject({
    type: z.enum([
      "load",
      "new",
      "duplicate",
      "archive",
      "delete",
      "save",
      "person",
      "remove",
      "draw",
      "cancel",
      "close",
      "extend",
      "sent",
      "reveal",
    ]),
    id: field,
    key: field.optional(),
    round: z.number().int().nonnegative().optional(),
    info: info.optional(),
    person: z
      .strictObject({
        id: field,
        name: field,
        phone: z.string().regex(/^\d{10,15}$/),
        partner: field,
        me: z.boolean(),
      })
      .optional(),
  })
  .refine(
    (a) => a.type !== "extend" || (a.key && timestamp.safeParse(a.key).success),
  );
