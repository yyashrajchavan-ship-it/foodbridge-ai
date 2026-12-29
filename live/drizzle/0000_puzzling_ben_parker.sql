CREATE TABLE `donations` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`collector` text,
	`food` text NOT NULL,
	`qty` integer NOT NULL,
	`city` text NOT NULL,
	`area` text NOT NULL,
	`instructions` text NOT NULL,
	`deadline` integer NOT NULL,
	`posted` integer NOT NULL,
	`state` text NOT NULL,
	`collected` integer
);
--> statement-breakpoint
CREATE INDEX `owner_posts` ON `donations` (`owner`,`posted`);--> statement-breakpoint
CREATE INDEX `open_posts` ON `donations` (`state`,`deadline`);--> statement-breakpoint
CREATE INDEX `reservations` ON `donations` (`collector`);