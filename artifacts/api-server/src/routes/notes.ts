import { Router } from "express";
import { db } from "@workspace/db";
import { notesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateNoteBody, UpdateNoteBody } from "@workspace/api-zod";

const router = Router();

// GET /notes
router.get("/notes", async (req, res): Promise<void> => {
  try {
    const dayId = req.query.dayId ? parseInt(req.query.dayId as string, 10) : undefined;
    const notes = dayId
      ? await db.select().from(notesTable).where(and(eq(notesTable.userId, 1), eq(notesTable.dayId, dayId)))
      : await db.select().from(notesTable).where(eq(notesTable.userId, 1));
    res.json(notes.map(n => ({
      id: n.id,
      userId: n.userId,
      dayId: n.dayId,
      content: n.content,
      updatedAt: n.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching notes");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /notes
router.post("/notes", async (req, res): Promise<void> => {
  try {
    const parsed = CreateNoteBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
    const created = await db.insert(notesTable).values({ userId: 1, ...parsed.data }).returning();
    const n = created[0];
    res.status(201).json({ id: n.id, userId: n.userId, dayId: n.dayId, content: n.content, updatedAt: n.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Error creating note");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /notes/:id
router.patch("/notes/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const parsed = UpdateNoteBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
    const updated = await db.update(notesTable).set({ content: parsed.data.content, updatedAt: new Date() }).where(eq(notesTable.id, id)).returning();
    if (updated.length === 0) { res.status(404).json({ error: "Not found" }); return; }
    const n = updated[0];
    res.json({ id: n.id, userId: n.userId, dayId: n.dayId, content: n.content, updatedAt: n.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Error updating note");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
