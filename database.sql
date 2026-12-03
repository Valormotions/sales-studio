-- =====================================================================
-- Castiel — full database (schema + demo content)
-- Import this file in phpMyAdmin: select your database → Import → choose file → Go.
-- Works on MySQL 5.7+, MySQL 8 and MariaDB 10.3+ (Hostinger).
-- WARNING: re-importing DROPS and recreates every Castiel table (all content resets).
--
-- Default admin login (change it after first login at /remote → Account):
--   Email:    admin@castiel.agency
--   Password: Castiel@Admin2026
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';
SET time_zone = '+00:00';

DROP TABLE IF EXISTS `admins`;
DROP TABLE IF EXISTS `settings`;
DROP TABLE IF EXISTS `links`;
DROP TABLE IF EXISTS `client_logos`;
DROP TABLE IF EXISTS `features`;
DROP TABLE IF EXISTS `stats`;
DROP TABLE IF EXISTS `blog_posts`;
DROP TABLE IF EXISTS `leads`;
DROP TABLE IF EXISTS `media`;

CREATE TABLE `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `settings` (
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` TEXT NULL,
  `label` VARCHAR(190) NOT NULL DEFAULT '',
  `field_type` VARCHAR(20) NOT NULL DEFAULT 'text',
  `group_key` VARCHAR(40) NOT NULL DEFAULT 'general',
  `help_text` VARCHAR(255) NULL DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`setting_key`),
  KEY `idx_settings_group` (`group_key`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `links` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `label` VARCHAR(120) NOT NULL,
  `url` VARCHAR(500) NOT NULL DEFAULT '#',
  `location` VARCHAR(40) NOT NULL DEFAULT 'header',
  `open_new_tab` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_links_location` (`location`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `client_logos` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `logo_url` VARCHAR(500) NOT NULL DEFAULT '',
  `website_url` VARCHAR(500) NULL DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `features` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `step_label` VARCHAR(60) NOT NULL DEFAULT '',
  `title` VARCHAR(255) NOT NULL DEFAULT '',
  `body` TEXT NULL,
  `anchor_id` VARCHAR(60) NULL DEFAULT NULL,
  `visual_type` VARCHAR(20) NOT NULL DEFAULT 'pipeline',
  `layout` VARCHAR(20) NOT NULL DEFAULT 'visual_left',
  `accent_fill` VARCHAR(20) NOT NULL DEFAULT '#BFF3DF',
  `accent_stroke` VARCHAR(20) NOT NULL DEFAULT '#8EE3C3',
  `image_url` VARCHAR(500) NULL DEFAULT NULL,
  `avatar_urls` TEXT NULL,
  `avatar_more` VARCHAR(20) NULL DEFAULT NULL,
  `card_badge` VARCHAR(120) NULL DEFAULT NULL,
  `card_title` VARCHAR(160) NULL DEFAULT NULL,
  `card_subtitle` VARCHAR(190) NULL DEFAULT NULL,
  `card_meta` VARCHAR(190) NULL DEFAULT NULL,
  `chat_text` TEXT NULL,
  `chip_text` VARCHAR(60) NULL DEFAULT NULL,
  `pill_text` VARCHAR(80) NULL DEFAULT NULL,
  `button_text` VARCHAR(60) NULL DEFAULT NULL,
  `platforms` VARCHAR(190) NULL DEFAULT NULL,
  `stat1_value` VARCHAR(40) NULL DEFAULT NULL,
  `stat1_label` VARCHAR(80) NULL DEFAULT NULL,
  `stat2_value` VARCHAR(40) NULL DEFAULT NULL,
  `stat2_label` VARCHAR(80) NULL DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stats` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `value` VARCHAR(40) NOT NULL,
  `label` VARCHAR(190) NOT NULL DEFAULT '',
  `icon` VARCHAR(20) NOT NULL DEFAULT 'chart',
  `tint_fill` VARCHAR(20) NOT NULL DEFAULT '#E3F7EE',
  `tint_stroke` VARCHAR(20) NOT NULL DEFAULT '#2BB673',
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `blog_posts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(190) NOT NULL,
  `excerpt` TEXT NULL,
  `content` MEDIUMTEXT NULL,
  `image_url` VARCHAR(500) NULL DEFAULT NULL,
  `category` VARCHAR(80) NULL DEFAULT NULL,
  `author` VARCHAR(120) NULL DEFAULT NULL,
  `published_at` DATE NULL DEFAULT NULL,
  `read_time` VARCHAR(40) NULL DEFAULT NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_post_slug` (`slug`),
  KEY `idx_posts_published` (`is_published`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `leads` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NULL DEFAULT NULL,
  `email` VARCHAR(190) NOT NULL,
  `company` VARCHAR(160) NULL DEFAULT NULL,
  `website` VARCHAR(190) NULL DEFAULT NULL,
  `funding_stage` VARCHAR(60) NULL DEFAULT NULL,
  `budget` VARCHAR(60) NULL DEFAULT NULL,
  `message` TEXT NULL,
  `source` VARCHAR(40) NOT NULL DEFAULT 'website',
  `status` VARCHAR(20) NOT NULL DEFAULT 'new',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_leads_status` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `media` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `filename` VARCHAR(190) NOT NULL,
  `mime_type` VARCHAR(80) NOT NULL,
  `size_bytes` INT UNSIGNED NOT NULL DEFAULT 0,
  `data` LONGBLOB NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Demo content
-- ---------------------------------------------------------------------
INSERT INTO `admins` (`name`, `email`, `password_hash`) VALUES ('Castiel Admin', 'admin@castiel.agency', '$2a$10$5BDS1dllX/NHF/82VFDni.wbYfF9QfXvR74f1XCFX/E36WXp1uFVy');
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('site_name', 'Castiel', 'Agency name', 'text', 'brand', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('logo_url', '/brand/castiel-logo.svg', 'Logo (header)', 'image', 'brand', 'SVG or PNG, about 140×32.', 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('logo_light_url', '/brand/castiel-logo-light.svg', 'Logo (white version, footer/dark areas)', 'image', 'brand', NULL, 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('favicon_url', '/favicon.svg', 'Favicon', 'image', 'brand', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('meta_title', 'Castiel — Sales partner for funded founders', 'Browser tab / Google title', 'text', 'brand', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('meta_description', 'Castiel helps newly funded startups turn capital into revenue: qualified leads, outbound that books meetings, Meta & TikTok ads, and closers who finish the deal.', 'Google description', 'textarea', 'brand', NULL, 6);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('og_image', 'https://images.unsplash.com/photo-1615096962356-cedd2fa35074?auto=format&fit=crop&w=1200&q=80', 'Social share image', 'image', 'brand', NULL, 7);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('color_text', '#0B0B0C', 'Text & primary buttons', 'color', 'theme', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('color_bg', '#FFFFFF', 'Page background', 'color', 'theme', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('color_surface', '#F7F7F5', 'Off-white panels', 'color', 'theme', NULL, 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('color_muted', '#6E6E73', 'Body text (grey)', 'color', 'theme', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('color_border', '#E8E8E5', 'Lines & borders', 'color', 'theme', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('font_family', 'Inter Tight', 'Font (Google Fonts name)', 'text', 'theme', 'Any Google Fonts family, e.g. Inter Tight, Geist, Manrope, DM Sans.', 6);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('nav_secondary_label', 'Talk to sales', 'Text link (right side)', 'text', 'nav', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('nav_secondary_url', '#book', 'Text link URL', 'text', 'nav', 'Use #book to open the Book-a-call form.', 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('nav_cta_label', 'Book a Call', 'Black button label', 'text', 'nav', NULL, 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('nav_cta_url', '#book', 'Black button URL', 'text', 'nav', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_badge_icon', '★', 'Badge icon (1 character)', 'text', 'hero', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_badge_text', '4.9 rating from 180+ funded founders', 'Badge text', 'text', 'hero', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_title', 'You raised the round.\nWe close the deals.', 'Headline', 'textarea', 'hero', 'Press Enter for a line break.', 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_subtitle', 'Leads found. Ads launched. Deals closed.', 'Subheadline', 'textarea', 'hero', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_primary_label', 'Book a Strategy Call', 'Primary button', 'text', 'hero', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_primary_url', '#book', 'Primary button URL', 'text', 'hero', NULL, 6);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_secondary_label', 'See How It Works', 'Secondary button', 'text', 'hero', NULL, 7);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_secondary_url', '#how-it-works', 'Secondary button URL', 'text', 'hero', NULL, 8);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_image_url', 'https://images.unsplash.com/photo-1615096962356-cedd2fa35074?auto=format&fit=crop&w=2000&q=80', 'Big canvas image', 'image', 'hero', NULL, 9);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_panel_label', 'Talk to Sales', 'Canvas label (top left)', 'text', 'hero', NULL, 10);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_avatar_1', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&q=80', 'Chat avatar 1', 'image', 'hero', NULL, 11);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_avatar_2', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80', 'Chat avatar 2', 'image', 'hero', NULL, 12);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_chat_placeholder', 'We just closed our seed round. Help us land our first 50 customers…', 'Chat placeholder', 'text', 'hero', NULL, 13);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_chat_button', 'Talk', 'Chat button label', 'text', 'hero', NULL, 14);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_chat_email_prompt', 'Where should our strategist reply?', 'Chat: email step text', 'text', 'hero', NULL, 15);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_chat_success', 'Got it — a Castiel strategist will reply within one business day.', 'Chat: success message', 'text', 'hero', NULL, 16);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_caption_text', 'Prefer a real conversation?', 'Caption under chat', 'text', 'hero', NULL, 17);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_caption_link_label', 'Book a 15-min call', 'Caption link label', 'text', 'hero', NULL, 18);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('hero_caption_link_url', '#book', 'Caption link URL', 'text', 'hero', NULL, 19);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('features_eyebrow', 'From funding to revenue', 'Small label', 'text', 'features', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('features_title', 'Turn fresh capital into\na pipeline that closes', 'Section title', 'textarea', 'features', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('results_title', 'Results founders bring\nto the next board meeting', 'Title', 'textarea', 'results', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('results_badge_text', 'Average results across 140+ funded startups', 'Black badge text', 'text', 'results', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('results_image_url', 'https://images.unsplash.com/photo-1758876202714-567dad9c5b41?auto=format&fit=crop&w=1000&q=80', 'Portrait image', 'image', 'results', NULL, 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('results_card_label', 'Up to', 'Image card: small label', 'text', 'results', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('results_card_value', '3.2x', 'Image card: number', 'text', 'results', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('results_card_text', 'More pipeline in 90 days', 'Image card: caption', 'text', 'results', NULL, 6);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('blog_eyebrow', 'Our playbooks', 'Small label', 'text', 'blog', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('blog_title', 'The latest from our blog', 'Title', 'text', 'blog', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('blog_count', '3', 'Posts shown on home page', 'number', 'blog', NULL, 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('blog_button_label', 'See All Posts', 'Button label', 'text', 'blog', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('blog_read_label', 'Read Story', 'Card link label', 'text', 'blog', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('cta_title', 'Ready to turn your\nraise into revenue?', 'Title', 'textarea', 'cta', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('cta_image_url', 'https://images.unsplash.com/photo-1638376776402-9a4b75fe21bb?auto=format&fit=crop&w=1800&q=80', 'Background texture image', 'image', 'cta', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('cta_primary_label', 'Book a Call', 'White button', 'text', 'cta', NULL, 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('cta_primary_url', '#book', 'White button URL', 'text', 'cta', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('cta_secondary_label', 'Get a Free Pipeline Audit', 'Dark button', 'text', 'cta', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('cta_secondary_url', '#book', 'Dark button URL', 'text', 'cta', NULL, 6);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('book_title', 'Book a strategy call', 'Form title', 'text', 'booking', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('book_subtitle', 'Tell us where you are. We will come back within one business day with a plan for your first 90 days.', 'Form intro', 'textarea', 'booking', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('book_stage_options', 'Pre-seed\nSeed\nSeries A\nSeries B+\nAngel / accelerator', 'Funding stage options', 'textarea', 'booking', 'One per line.', 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('book_budget_options', 'Under $5k / month\n$5k – $15k / month\n$15k – $40k / month\n$40k+ / month', 'Budget options', 'textarea', 'booking', 'One per line.', 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('book_button_label', 'Request my call', 'Submit button', 'text', 'booking', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('book_success', 'Thanks! Check your inbox — we will reply within one business day.', 'Success message', 'text', 'booking', NULL, 6);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('footer_text', 'Castiel is the sales team venture-backed founders hire after the round closes. Pipeline, paid acquisition and closing — under one roof.', 'About text', 'textarea', 'footer', NULL, 1);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('footer_email', 'hello@castiel.agency', 'Contact email', 'text', 'footer', NULL, 2);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('footer_phone', '+1 (415) 555-0142', 'Phone', 'text', 'footer', NULL, 3);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('footer_heading_services', 'Services', 'Column 1 heading', 'text', 'footer', NULL, 4);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('footer_heading_company', 'Company', 'Column 2 heading', 'text', 'footer', NULL, 5);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('footer_heading_resources', 'Resources', 'Column 3 heading', 'text', 'footer', NULL, 6);
INSERT INTO `settings` (`setting_key`, `setting_value`, `label`, `field_type`, `group_key`, `help_text`, `sort_order`) VALUES ('footer_copyright', '© 2026 Castiel. All rights reserved.', 'Copyright line', 'text', 'footer', NULL, 7);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('How it works', '#how-it-works', 'header', 0, 1);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Results', '#results', 'header', 0, 2);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Playbooks', '/blog', 'header', 0, 3);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Contact', '#book', 'header', 0, 4);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Lead generation', '#pipeline', 'footer_services', 0, 1);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Outbound & meetings', '#outreach', 'footer_services', 0, 2);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Meta & TikTok ads', '#ads', 'footer_services', 0, 3);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Closing & deal desk', '#book', 'footer_services', 0, 4);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('About', '#results', 'footer_company', 0, 1);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Book a call', '#book', 'footer_company', 0, 2);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Careers', '#book', 'footer_company', 0, 3);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Blog', '/blog', 'footer_resources', 0, 1);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Pipeline audit', '#book', 'footer_resources', 0, 2);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('LinkedIn', 'https://www.linkedin.com/', 'social', 1, 1);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('X', 'https://x.com/', 'social', 1, 2);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Instagram', 'https://www.instagram.com/', 'social', 1, 3);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Privacy', '#', 'legal', 0, 1);
INSERT INTO `links` (`label`, `url`, `location`, `open_new_tab`, `sort_order`) VALUES ('Terms', '#', 'legal', 0, 2);
INSERT INTO `client_logos` (`name`, `logo_url`, `sort_order`) VALUES ('Ledgerly', '/brand/clients/ledgerly.svg', 1);
INSERT INTO `client_logos` (`name`, `logo_url`, `sort_order`) VALUES ('Orbitline', '/brand/clients/orbitline.svg', 2);
INSERT INTO `client_logos` (`name`, `logo_url`, `sort_order`) VALUES ('Kubo Health', '/brand/clients/kubo-health.svg', 3);
INSERT INTO `client_logos` (`name`, `logo_url`, `sort_order`) VALUES ('Fernwood', '/brand/clients/fernwood.svg', 4);
INSERT INTO `client_logos` (`name`, `logo_url`, `sort_order`) VALUES ('Quantapay', '/brand/clients/quantapay.svg', 5);
INSERT INTO `features` SET `step_label` = 'Step 1', `anchor_id` = 'pipeline', `title` = 'Build a pipeline of\nqualified buyers', `body` = 'We map your ideal customer, then source and verify the decision-makers who can actually sign — so your calendar fills with buyers, not browsers.', `visual_type` = 'pipeline', `layout` = 'visual_left', `accent_fill` = '#BFF3DF', `accent_stroke` = '#8EE3C3', `image_url` = 'https://images.unsplash.com/photo-1758873268136-83e3e1be9315?auto=format&fit=crop&w=400&q=80', `avatar_urls` = 'https://images.unsplash.com/photo-1601412436009-d964bd02edbc?auto=format&fit=crop&w=120&q=80\nhttps://images.unsplash.com/photo-1587397845856-e6cf49176c70?auto=format&fit=crop&w=120&q=80\nhttps://images.unsplash.com/photo-1604072366595-e75dc92d6bdc?auto=format&fit=crop&w=120&q=80\nhttps://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80', `avatar_more` = '+4', `card_badge` = '★ 94% ICP match', `card_title` = 'Daniel Okafor', `card_subtitle` = 'VP Operations, Ledgerly', `card_meta` = 'Series A · 120 employees', `button_text` = 'Add lead', `stat1_value` = '12,400', `stat1_label` = 'Leads sourced', `stat2_value` = '38%', `stat2_label` = 'Reply rate', `sort_order` = 1;
INSERT INTO `features` SET `step_label` = 'Step 2', `anchor_id` = 'outreach', `title` = 'Outreach that books\nreal meetings', `body` = 'Personal email, LinkedIn and calling sequences run by our SDRs. Every reply is qualified before it reaches you, so you only take calls worth taking.', `visual_type` = 'outreach', `layout` = 'visual_right', `accent_fill` = '#FFE97A', `accent_stroke` = '#F5D63D', `avatar_urls` = 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80\nhttps://images.unsplash.com/photo-1604072366595-e75dc92d6bdc?auto=format&fit=crop&w=120&q=80', `chat_text` = 'We need a payroll tool for our 40-person team before Q1. Can we see a demo this week?', `chip_text` = 'Inbound', `pill_text` = 'Qualifying lead', `button_text` = 'Talk', `sort_order` = 2;
INSERT INTO `features` SET `step_label` = 'Step 3', `anchor_id` = 'ads', `title` = 'Run ads everywhere\nat once', `body` = 'Creative, targeting and budget management across Meta, TikTok and Instagram — tied to pipeline, not vanity clicks.', `visual_type` = 'ads', `layout` = 'visual_left', `accent_fill` = '#FF7A45', `accent_stroke` = '#F0612A', `image_url` = 'https://images.unsplash.com/photo-1759393852314-59dc00faeed3?auto=format&fit=crop&w=700&q=80', `avatar_urls` = 'https://images.unsplash.com/photo-1604072366595-e75dc92d6bdc?auto=format&fit=crop&w=120&q=80', `card_badge` = 'LIVE', `card_title` = 'Amara Cole', `card_subtitle` = 'Ledgerly — Q1 launch', `card_meta` = '$12.4k spend | 4.1x ROAS', `chip_text` = 'Castiel Ads', `pill_text` = 'Running on', `button_text` = 'Start campaign', `platforms` = 'Meta, TikTok, Instagram', `sort_order` = 3;
INSERT INTO `stats` (`value`, `label`, `icon`, `tint_fill`, `tint_stroke`, `sort_order`) VALUES ('$48M', 'Pipeline generated for clients in the last 12 months', 'chart', '#E3F7EE', '#2BB673', 1);
INSERT INTO `stats` (`value`, `label`, `icon`, `tint_fill`, `tint_stroke`, `sort_order`) VALUES ('31%', 'Average meeting-to-close rate on qualified calls', 'play', '#EEE9FF', '#7B61FF', 2);
INSERT INTO `stats` (`value`, `label`, `icon`, `tint_fill`, `tint_stroke`, `sort_order`) VALUES ('21 days', 'Average time from kickoff to first booked meeting', 'trend', '#FFEDE6', '#FF6A3D', 3);
INSERT INTO `blog_posts` SET `title` = 'You just raised. Here is your first 90 days of sales', `slug` = 'first-90-days-of-sales-after-raising', `excerpt` = 'The money is in the bank and the board wants growth. A week-by-week plan to go from zero process to a repeatable pipeline.', `image_url` = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1000&q=80', `category` = 'Playbook', `author` = 'Castiel Team', `published_at` = '2026-11-24', `read_time` = '6 min read', `content` = 'Closing a round feels like the finish line. It is the starting gun. Investors funded a plan, and the plan almost always says \"revenue\".\n\n## Weeks 1–2: define who buys\n- Write down your ideal customer in one sentence: industry, size, role, trigger.\n- Pull your last 20 conversations and mark which ones turned into money.\n- Pick one segment. Not three.\n\n## Weeks 3–6: build the machine\nSet up a clean CRM, a sequence for each persona and a weekly pipeline review. **Measure meetings booked, not emails sent.**\n\n## Weeks 7–12: scale what works\nDouble down on the channel that produced qualified meetings, add paid acquisition behind it, and hand closing to someone whose only job is closing.\n\nIf you want a team that has done this dozens of times, book a call with Castiel.';
INSERT INTO `blog_posts` SET `title` = 'Meta vs TikTok ads for B2B startups in 2026', `slug` = 'meta-vs-tiktok-ads-b2b-startups', `excerpt` = 'Both platforms can fill a B2B pipeline — if you treat them differently. What we have learned running both for funded founders.', `image_url` = 'https://images.unsplash.com/photo-1726066012749-f81bf4422d4e?auto=format&fit=crop&w=1000&q=80', `category` = 'Paid ads', `author` = 'Castiel Team', `published_at` = '2026-11-12', `read_time` = '5 min read', `content` = 'B2B founders often skip social ads because \"our buyers are not on TikTok\". They are — they just are not buying there yet.\n\n## Meta: precise and predictable\nLookalikes from your best customers still work. Pair them with a strong lead form and a fast follow-up.\n\n## TikTok: attention at a discount\nFounder-led video and customer stories outperform polished ads. Keep it native, keep it short.\n\n## The rule that matters\n- Track every ad to a booked meeting.\n- Kill anything that does not produce pipeline in 21 days.\n- Feed winning messages back into outbound.';
INSERT INTO `blog_posts` SET `title` = '5 habits of founders who close their first big deals', `slug` = '5-habits-founders-close-big-deals', `excerpt` = 'Big first contracts are rarely luck. These are the habits we see again and again in founders who land them.', `image_url` = 'https://images.pexels.com/photos/8112186/pexels-photo-8112186.jpeg?auto=compress&cs=tinysrgb&w=1000', `category` = 'Closing', `author` = 'Castiel Team', `published_at` = '2026-10-30', `read_time` = '4 min read', `content` = 'Your first large contract changes the company. Here is what the founders who get there have in common.\n\n## 1. They qualify hard\nBudget, authority, need and timing — asked early, without apology.\n\n## 2. They write the next step down\nEvery call ends with a date in the calendar.\n\n## 3. They sell the outcome\nBuyers sign for results, not features.\n\n## 4. They bring in a closer\nFounders open doors; specialists finish negotiations.\n\n## 5. They follow up relentlessly\nMost deals are won on the fourth touch, not the first.';
INSERT INTO `blog_posts` SET `title` = 'How to brief a sales agency (and get results fast)', `slug` = 'how-to-brief-a-sales-agency', `excerpt` = 'A good brief cuts ramp-up time in half. Here is the one-page template we ask every new client to fill in.', `image_url` = 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1000&q=80', `category` = 'Playbook', `author` = 'Castiel Team', `published_at` = '2026-10-15', `read_time` = '3 min read', `content` = 'The fastest client launches all start with the same thing: a clear, honest brief.\n\n## What to include\n- Who has bought so far, and why.\n- Deal size and sales cycle today.\n- What has been tried and failed.\n- The number you promised your investors.\n\nSend that, and we can be booking meetings in three weeks.';
INSERT INTO `leads` (`name`, `email`, `company`, `funding_stage`, `budget`, `message`, `source`, `status`) VALUES ('Sofia Martins', 'sofia@example.com', 'Ledgerly', 'Seed', '$5k – $15k / month', 'We just closed a $3M seed and need outbound running before January.', 'book_call', 'new');
INSERT INTO `leads` (`name`, `email`, `company`, `funding_stage`, `budget`, `message`, `source`, `status`) VALUES ('James Whitfield', 'james@example.com', 'Orbitline', 'Series A', '$15k – $40k / month', 'Looking for help with TikTok + Meta for a B2B logistics product.', 'hero_chat', 'contacted');

SET FOREIGN_KEY_CHECKS = 1;
