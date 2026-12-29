import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export const donations=sqliteTable("donations",{
 id:text().primaryKey(), owner:text().notNull(), collector:text(),
 food:text().notNull(), qty:integer().notNull(), city:text().notNull(),
 area:text().notNull(), instructions:text().notNull(), deadline:integer().notNull(),
 posted:integer().notNull(), state:text().notNull(), collected:integer()
}, t=>[index("owner_posts").on(t.owner,t.posted),index("open_posts").on(t.state,t.deadline),index("reservations").on(t.collector)]);
