import { Router } from "express";
import { db } from "@workspace/db";
import { tasksTable, resourcesTable, timeLogsTable, activityLogTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateTaskStatusBody } from "@workspace/api-zod";

const router = Router();

// GET /tasks/:id
router.get("/tasks/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const tasks = await db.select().from(tasksTable).where(eq(tasksTable.id, id)).limit(1);
    if (tasks.length === 0) { res.status(404).json({ error: "Not found" }); return; }
    const t = tasks[0];
    res.json({ id: t.id, dayId: t.dayId, title: t.title, type: t.type, status: t.status, durationMinutes: t.durationMinutes });
  } catch (err) {
    req.log.error({ err }, "Error fetching task");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /tasks/:id/status
router.patch("/tasks/:id/status", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const parsed = UpdateTaskStatusBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
    const updated = await db.update(tasksTable).set({ status: parsed.data.status }).where(eq(tasksTable.id, id)).returning();
    if (updated.length === 0) { res.status(404).json({ error: "Not found" }); return; }

    // Log activity
    await db.insert(activityLogTable).values({
      userId: 1,
      type: "task_status",
      description: `Task "${updated[0].title}" marked as ${parsed.data.status}`,
    });

    const t = updated[0];
    res.json({ id: t.id, dayId: t.dayId, title: t.title, type: t.type, status: t.status, durationMinutes: t.durationMinutes });
  } catch (err) {
    req.log.error({ err }, "Error updating task status");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /tasks/:id/resources
router.get("/tasks/:id/resources", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const resources = await db.select().from(resourcesTable).where(eq(resourcesTable.taskId, id));
    res.json(resources.map(r => ({
      id: r.id,
      taskId: r.taskId,
      title: r.title,
      type: r.type,
      url: r.url,
      platform: r.platform,
      difficulty: r.difficulty,
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching resources");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /time/start
router.post("/time/start", async (req, res): Promise<void> => {
  try {
    const { taskId } = req.body;
    if (!taskId) { res.status(400).json({ error: "taskId required" }); return; }
    const logs = await db.insert(timeLogsTable).values({ userId: 1, taskId }).returning();
    const l = logs[0];
    res.status(201).json({ id: l.id, userId: l.userId, taskId: l.taskId, startedAt: l.startedAt.toISOString(), endedAt: null, totalMinutes: null });
  } catch (err) {
    req.log.error({ err }, "Error starting timer");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /time/stop
router.post("/time/stop", async (req, res): Promise<void> => {
  try {
    const { logId } = req.body;
    if (!logId) { res.status(400).json({ error: "logId required" }); return; }
    const existing = await db.select().from(timeLogsTable).where(eq(timeLogsTable.id, logId)).limit(1);
    if (existing.length === 0) { res.status(404).json({ error: "Not found" }); return; }
    const start = existing[0].startedAt;
    const end = new Date();
    const totalMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
    const updated = await db.update(timeLogsTable).set({ endedAt: end, totalMinutes }).where(eq(timeLogsTable.id, logId)).returning();
    const l = updated[0];
    res.json({ id: l.id, userId: l.userId, taskId: l.taskId, startedAt: l.startedAt.toISOString(), endedAt: l.endedAt?.toISOString() ?? null, totalMinutes: l.totalMinutes ?? null });
  } catch (err) {
    req.log.error({ err }, "Error stopping timer");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
