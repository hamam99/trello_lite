CREATE TABLE `board_lists` (
	`id` text PRIMARY KEY,
	`board_id` text NOT NULL,
	`title` text NOT NULL,
	CONSTRAINT `fk_board_lists_board_id_boards_id_fk` FOREIGN KEY (`board_id`) REFERENCES `boards`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `boards` (
	`id` text PRIMARY KEY,
	`title` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cards` (
	`id` text PRIMARY KEY,
	`list_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	CONSTRAINT `fk_cards_list_id_board_lists_id_fk` FOREIGN KEY (`list_id`) REFERENCES `board_lists`(`id`) ON DELETE CASCADE
);
