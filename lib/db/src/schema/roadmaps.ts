import { pgTable, text, serial, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roadmapsTable = pgTable("roadmaps", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
});

export const modulesTable = pgTable("modules", {
  id: serial("id").primaryKey(),
  roadmapId: integer("roadmap_id").notNull().references(() => roadmapsTable.id),
  title: text("title").notNull(),
  order: integer("order").notNull(),
});

export const weeksTable = pgTable("weeks", {
  id: serial("id").primaryKey(),
  moduleId: integer("module_id").notNull().references(() => modulesTable.id),
  title: text("title").notNull(),
  weekNumber: integer("week_number").notNull(),
});

export const daysTable = pgTable("days", {
  id: serial("id").primaryKey(),
  weekId: integer("week_id").notNull().references(() => weeksTable.id),
  dayNumber: integer("day_number").notNull(),
  title: text("title").notNull(),
  objective: text("objective").notNull(),
  estimatedHours: real("estimated_hours").notNull().default(2),
});

export const tasksTable = pgTable("tasks", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull().references(() => daysTable.id),
  title: text("title").notNull(),
  type: text("type").notNull().default("theory"),
  status: text("status").notNull().default("not_started"),
  durationMinutes: integer("duration_minutes").notNull().default(30),
});

export const resourcesTable = pgTable("resources", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasksTable.id),
  title: text("title").notNull(),
  type: text("type").notNull().default("article"),
  url: text("url").notNull(),
  platform: text("platform").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"),
});

export const insertRoadmapSchema = createInsertSchema(roadmapsTable).omit({ id: true });
export const insertModuleSchema = createInsertSchema(modulesTable).omit({ id: true });
export const insertWeekSchema = createInsertSchema(weeksTable).omit({ id: true });
export const insertDaySchema = createInsertSchema(daysTable).omit({ id: true });
export const insertTaskSchema = createInsertSchema(tasksTable).omit({ id: true });
export const insertResourceSchema = createInsertSchema(resourcesTable).omit({ id: true });

export type Roadmap = typeof roadmapsTable.$inferSelect;
export type Module = typeof modulesTable.$inferSelect;
export type Week = typeof weeksTable.$inferSelect;
export type Day = typeof daysTable.$inferSelect;
export type Task = typeof tasksTable.$inferSelect;
export type Resource = typeof resourcesTable.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
