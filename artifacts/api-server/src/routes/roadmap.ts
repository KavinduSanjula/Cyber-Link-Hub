import { Router } from "express";
import { db } from "@workspace/db";
import {
  roadmapsTable, modulesTable, weeksTable, daysTable, tasksTable, resourcesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

// GET /roadmaps
router.get("/roadmaps", async (req, res): Promise<void> => {
  try {
    const roadmaps = await db.select().from(roadmapsTable);
    const result = await Promise.all(
      roadmaps.map(async (r) => {
        const allDays = await db
          .select({ id: daysTable.id })
          .from(daysTable)
          .innerJoin(weeksTable, eq(daysTable.weekId, weeksTable.id))
          .innerJoin(modulesTable, eq(weeksTable.moduleId, modulesTable.id))
          .where(eq(modulesTable.roadmapId, r.id));
        const allTasks = await db
          .select({ status: tasksTable.status })
          .from(tasksTable)
          .innerJoin(daysTable, eq(tasksTable.dayId, daysTable.id))
          .innerJoin(weeksTable, eq(daysTable.weekId, weeksTable.id))
          .innerJoin(modulesTable, eq(weeksTable.moduleId, modulesTable.id))
          .where(eq(modulesTable.roadmapId, r.id));
        const completed = allTasks.filter(t => t.status === "completed" || t.status === "validated" || t.status === "mastered").length;
        return {
          id: r.id,
          title: r.title,
          description: r.description,
          totalDays: allDays.length,
          completedDays: 0,
        };
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching roadmaps");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /roadmaps/:id
router.get("/roadmaps/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const roadmaps = await db.select().from(roadmapsTable).where(eq(roadmapsTable.id, id)).limit(1);
    if (roadmaps.length === 0) { res.status(404).json({ error: "Not found" }); return; }
    const roadmap = roadmaps[0];

    const modules = await db.select().from(modulesTable).where(eq(modulesTable.roadmapId, id));
    const modulesWithWeeks = await Promise.all(
      modules.map(async (mod) => {
        const weeks = await db.select().from(weeksTable).where(eq(weeksTable.moduleId, mod.id));
        const weeksWithDays = await Promise.all(
          weeks.map(async (week) => {
            const days = await db.select().from(daysTable).where(eq(daysTable.weekId, week.id));
            const daysWithCompletion = await Promise.all(
              days.map(async (day) => {
                const tasks = await db.select().from(tasksTable).where(eq(tasksTable.dayId, day.id));
                const completed = tasks.filter(t => t.status === "completed" || t.status === "validated" || t.status === "mastered").length;
                const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
                return {
                  id: day.id,
                  dayNumber: day.dayNumber,
                  title: day.title,
                  objective: day.objective,
                  estimatedHours: day.estimatedHours,
                  completionPercent: pct,
                };
              })
            );
            return { id: week.id, title: week.title, weekNumber: week.weekNumber, days: daysWithCompletion };
          })
        );
        return { id: mod.id, title: mod.title, order: mod.order, weeks: weeksWithDays };
      })
    );

    res.json({ id: roadmap.id, title: roadmap.title, description: roadmap.description, modules: modulesWithWeeks });
  } catch (err) {
    req.log.error({ err }, "Error fetching roadmap");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /modules
router.get("/modules", async (req, res): Promise<void> => {
  try {
    const roadmapId = req.query.roadmapId ? parseInt(req.query.roadmapId as string, 10) : undefined;
    const modules = roadmapId
      ? await db.select().from(modulesTable).where(eq(modulesTable.roadmapId, roadmapId))
      : await db.select().from(modulesTable);
    res.json(modules.map(m => ({ id: m.id, roadmapId: m.roadmapId, title: m.title, order: m.order })));
  } catch (err) {
    req.log.error({ err }, "Error fetching modules");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /days/today
router.get("/days/today", async (req, res): Promise<void> => {
  try {
    // Return day 1 as "today"
    const days = await db.select().from(daysTable).where(eq(daysTable.dayNumber, 1)).limit(1);
    if (days.length === 0) { res.status(404).json({ error: "No day found" }); return; }
    const day = days[0];
    const tasks = await db.select().from(tasksTable).where(eq(tasksTable.dayId, day.id));
    const tasksWithResources = await Promise.all(
      tasks.map(async (t) => {
        const resources = await db.select().from(resourcesTable).where(eq(resourcesTable.taskId, t.id));
        return { ...t, resources: resources.map(r => ({ ...r, taskId: r.taskId })) };
      })
    );
    res.json({
      id: day.id,
      dayNumber: day.dayNumber,
      title: day.title,
      objective: day.objective,
      estimatedHours: day.estimatedHours,
      tasks: tasksWithResources,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching today");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /days/:id
router.get("/days/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const days = await db.select().from(daysTable).where(eq(daysTable.id, id)).limit(1);
    if (days.length === 0) { res.status(404).json({ error: "Not found" }); return; }
    const day = days[0];
    const tasks = await db.select().from(tasksTable).where(eq(tasksTable.dayId, day.id));
    const tasksWithResources = await Promise.all(
      tasks.map(async (t) => {
        const resources = await db.select().from(resourcesTable).where(eq(resourcesTable.taskId, t.id));
        return { ...t, resources };
      })
    );
    res.json({ id: day.id, dayNumber: day.dayNumber, title: day.title, objective: day.objective, estimatedHours: day.estimatedHours, tasks: tasksWithResources });
  } catch (err) {
    req.log.error({ err }, "Error fetching day");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
