
CREATE TABLE `__new_card_tag` (
	`card_id` integer NOT NULL,
	`tag_id` integer NOT NULL,
	PRIMARY KEY(`card_id`, `tag_id`),
	FOREIGN KEY (`card_id`) REFERENCES `card`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tag_id`) REFERENCES `tag`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_card_tag` (card_id, tag_id)
SELECT DISTINCT ct.card_id, ct.tag_id
FROM card_tag AS ct
JOIN card AS c ON c.id = ct.card_id
JOIN tag AS t ON t.id = ct.tag_id;
--> statement-breakpoint
DROP TABLE `card_tag`;--> statement-breakpoint
ALTER TABLE `__new_card_tag` RENAME TO `card_tag`;--> statement-breakpoint

CREATE INDEX `card_tag_tag_id_idx` ON `card_tag` (`tag_id`);