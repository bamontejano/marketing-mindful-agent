CREATE TABLE `generation_exports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`generationId` int NOT NULL,
	`exportFormat` enum('txt','json','pdf') NOT NULL,
	`exportedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `generation_exports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `generations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`segmentId` int NOT NULL,
	`agentType` enum('strategy','content_social','email','prospecting','image') NOT NULL,
	`generationType` varchar(64) NOT NULL,
	`title` varchar(256) NOT NULL,
	`content` longtext,
	`metadata` json,
	`imageUrl` varchar(512),
	`status` enum('draft','completed','exported') NOT NULL DEFAULT 'completed',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `generations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(256) NOT NULL,
	`content` text,
	`type` enum('strategy_complete','email_sequence_complete','content_batch_complete','prospecting_list_complete') NOT NULL,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	`readAt` timestamp,
	CONSTRAINT `notifications_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `segments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(64) NOT NULL,
	`name` varchar(128) NOT NULL,
	`description` text,
	`painPoints` json,
	`valueProposition` text,
	`keyMessages` json,
	`targetChannels` json,
	`psychologyBasis` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `segments_id` PRIMARY KEY(`id`),
	CONSTRAINT `segments_slug_unique` UNIQUE(`slug`)
);
