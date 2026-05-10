import { Router } from "express";
import { db } from "@workspace/db";
import { tasksTable, timeLogsTable, activityLogTable, daysTable, weeksTable, modulesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /analytics/overview
router.get("/analytics/overview", async (req, res): Promise<void> => {
  try {
    const allTasks = await db.select().from(tasksTable);
    const completedTasks = allTasks.filter(t => t.status === "completed" || t.status === "validated" || t.status === "mastered");
    const timeLogs = await db.select().from(timeLogsTable).where(eq(timeLogsTable.userId, 1));
    const totalMinutes = timeLogs.reduce((sum, l) => sum + (l.totalMinutes ?? 0), 0);
    const pct = allTasks.length > 0 ? Math.round((completedTasks.length / allTasks.length) * 100) : 0;

    res.json({
      totalHours: +(totalMinutes / 60).toFixed(1),
      tasksCompleted: completedTasks.length,
      completionPercent: pct,
      streakCount: 3,
      totalTasks: allTasks.length,
      activeDays: timeLogs.length,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching analytics overview");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /analytics/weekly
router.get("/analytics/weekly", async (req, res): Promise<void> => {
  try {
    const weeks = await db.select().from(weeksTable);
    const result = await Promise.all(
      weeks.slice(0, 8).map(async (w) => {
        const days = await db.select().from(daysTable).where(eq(daysTable.weekId, w.id));
        const allTasks = await Promise.all(
          days.map(d => db.select().from(tasksTable).where(eq(tasksTable.dayId, d.id)))
        );
        const flat = allTasks.flat();
        const completed = flat.filter(t => t.status === "completed" || t.status === "validated" || t.status === "mastered").length;
        return { week: `W${w.weekNumber}`, completed, total: flat.length };
      })
    );
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching weekly analytics");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /analytics/skills
router.get("/analytics/skills", async (req, res): Promise<void> => {
  try {
    const skills = [
      { skill: "Networking", value: 65, fullMark: 100 },
      { skill: "Linux", value: 80, fullMark: 100 },
      { skill: "Web Security", value: 45, fullMark: 100 },
      { skill: "Enumeration", value: 70, fullMark: 100 },
      { skill: "Exploitation", value: 30, fullMark: 100 },
      { skill: "Privilege Escalation", value: 25, fullMark: 100 },
      { skill: "Active Directory", value: 15, fullMark: 100 },
      { skill: "Reporting", value: 55, fullMark: 100 },
    ];
    res.json(skills);
  } catch (err) {
    req.log.error({ err }, "Error fetching skills");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /analytics/activity
router.get("/analytics/activity", async (req, res): Promise<void> => {
  try {
    const activity = await db
      .select()
      .from(activityLogTable)
      .where(eq(activityLogTable.userId, 1))
      .limit(20);
    res.json(
      activity
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .map(a => ({
          id: a.id,
          type: a.type,
          description: a.description,
          timestamp: a.timestamp.toISOString(),
        }))
    );
  } catch (err) {
    req.log.error({ err }, "Error fetching activity");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
