export const LAW_COLLEGE_SQL = `-- ============================================================================
-- BHARAT INSTITUTE OF LAW - COMPLETE MYSQL 8+ DATABASE SCHEMA (law_college.sql)
-- Compatible with XAMPP / MariaDB / Shared Linux Hosting (cPanel / phpMyAdmin)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS \`law_college\`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE \`law_college\`;

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Admin Roles & Permissions
CREATE TABLE IF NOT EXISTS \`admin_roles\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`role_name\` VARCHAR(60) NOT NULL UNIQUE,
  \`description\` VARCHAR(255) DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`permissions\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`role_id\` INT UNSIGNED NOT NULL,
  \`permission_key\` VARCHAR(80) NOT NULL,
  UNIQUE KEY \`uq_role_perm\` (\`role_id\`, \`permission_key\`),
  CONSTRAINT \`fk_perm_role\` FOREIGN KEY (\`role_id\`) REFERENCES \`admin_roles\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Admins
CREATE TABLE IF NOT EXISTS \`admins\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`role_id\` INT UNSIGNED NOT NULL,
  \`full_name\` VARCHAR(120) NOT NULL,
  \`email\` VARCHAR(150) NOT NULL UNIQUE,
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`failed_attempts\` INT UNSIGNED NOT NULL DEFAULT 0,
  \`locked_until\` DATETIME DEFAULT NULL,
  \`last_login\` DATETIME DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_admin_role\` FOREIGN KEY (\`role_id\`) REFERENCES \`admin_roles\`(\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Website Settings
CREATE TABLE IF NOT EXISTS \`settings\` (
  \`id\` INT UNSIGNED PRIMARY KEY DEFAULT 1,
  \`college_name_en\` VARCHAR(255) NOT NULL,
  \`college_name_hi\` VARCHAR(255) NOT NULL,
  \`affiliation_en\` VARCHAR(255) DEFAULT NULL,
  \`affiliation_hi\` VARCHAR(255) DEFAULT NULL,
  \`college_code\` VARCHAR(40) DEFAULT NULL,
  \`logo_path\` VARCHAR(255) DEFAULT NULL,
  \`favicon_path\` VARCHAR(255) DEFAULT NULL,
  \`email\` VARCHAR(150) NOT NULL,
  \`phone\` VARCHAR(60) NOT NULL,
  \`whatsapp\` VARCHAR(30) DEFAULT NULL,
  \`address_en\` TEXT NOT NULL,
  \`address_hi\` TEXT DEFAULT NULL,
  \`website_title\` VARCHAR(255) NOT NULL,
  \`seo_description\` TEXT DEFAULT NULL,
  \`seo_keywords\` TEXT DEFAULT NULL,
  \`primary_color\` VARCHAR(20) DEFAULT '#7C1D24',
  \`accent_color\` VARCHAR(20) DEFAULT '#0F3A6D',
  \`map_embed_url\` TEXT DEFAULT NULL,
  \`maintenance_mode\` TINYINT(1) NOT NULL DEFAULT 0,
  \`facebook_url\` VARCHAR(255) DEFAULT NULL,
  \`twitter_url\` VARCHAR(255) DEFAULT NULL,
  \`youtube_url\` VARCHAR(255) DEFAULT NULL,
  \`visitor_count\` BIGINT UNSIGNED NOT NULL DEFAULT 37171652,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Dynamic Pages (CMS)
CREATE TABLE IF NOT EXISTS \`pages\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`title_en\` VARCHAR(200) NOT NULL,
  \`title_hi\` VARCHAR(200) DEFAULT NULL,
  \`slug\` VARCHAR(180) NOT NULL UNIQUE,
  \`banner_path\` VARCHAR(255) DEFAULT NULL,
  \`image_path\` VARCHAR(255) DEFAULT NULL,
  \`content_html\` LONGTEXT NOT NULL,
  \`seo_title\` VARCHAR(255) DEFAULT NULL,
  \`seo_description\` TEXT DEFAULT NULL,
  \`seo_keywords\` VARCHAR(255) DEFAULT NULL,
  \`layout_type\` ENUM('standard','sidebar','fullwidth') NOT NULL DEFAULT 'standard',
  \`status\` ENUM('published','draft') NOT NULL DEFAULT 'published',
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX \`idx_pages_slug_status\` (\`slug\`, \`status\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Dynamic Menus
CREATE TABLE IF NOT EXISTS \`menus\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`parent_id\` INT UNSIGNED DEFAULT NULL,
  \`page_id\` INT UNSIGNED DEFAULT NULL,
  \`title_en\` VARCHAR(120) NOT NULL,
  \`title_hi\` VARCHAR(120) DEFAULT NULL,
  \`url\` VARCHAR(255) NOT NULL,
  \`sort_order\` INT NOT NULL DEFAULT 0,
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`open_new_tab\` TINYINT(1) NOT NULL DEFAULT 0,
  INDEX \`idx_menus_order\` (\`parent_id\`, \`sort_order\`),
  CONSTRAINT \`fk_menu_parent\` FOREIGN KEY (\`parent_id\`) REFERENCES \`menus\`(\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_menu_page\` FOREIGN KEY (\`page_id\`) REFERENCES \`pages\`(\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Homepage Sliders
CREATE TABLE IF NOT EXISTS \`sliders\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`title_en\` VARCHAR(200) NOT NULL,
  \`title_hi\` VARCHAR(200) DEFAULT NULL,
  \`subtitle_en\` VARCHAR(255) DEFAULT NULL,
  \`subtitle_hi\` VARCHAR(255) DEFAULT NULL,
  \`button_text\` VARCHAR(80) DEFAULT NULL,
  \`button_url\` VARCHAR(255) DEFAULT NULL,
  \`image_path\` VARCHAR(255) NOT NULL,
  \`sort_order\` INT NOT NULL DEFAULT 0,
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Homepage Sections
CREATE TABLE IF NOT EXISTS \`homepage_sections\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`section_key\` VARCHAR(60) NOT NULL UNIQUE,
  \`title_en\` VARCHAR(150) NOT NULL,
  \`title_hi\` VARCHAR(150) DEFAULT NULL,
  \`is_visible\` TINYINT(1) NOT NULL DEFAULT 1,
  \`sort_order\` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Courses
CREATE TABLE IF NOT EXISTS \`courses\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`course_name\` VARCHAR(160) NOT NULL,
  \`course_name_hi\` VARCHAR(160) DEFAULT NULL,
  \`short_name\` VARCHAR(40) NOT NULL,
  \`duration\` VARCHAR(60) NOT NULL,
  \`description\` TEXT NOT NULL,
  \`eligibility\` VARCHAR(255) NOT NULL,
  \`seats\` INT UNSIGNED NOT NULL DEFAULT 60,
  \`fee\` VARCHAR(80) DEFAULT NULL,
  \`image_path\` VARCHAR(255) DEFAULT NULL,
  \`syllabus_pdf\` VARCHAR(255) DEFAULT NULL,
  \`is_featured\` TINYINT(1) NOT NULL DEFAULT 0,
  \`status\` ENUM('published','draft') NOT NULL DEFAULT 'published',
  \`sort_order\` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Faculty
CREATE TABLE IF NOT EXISTS \`faculty\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`name\` VARCHAR(140) NOT NULL,
  \`photo_path\` VARCHAR(255) DEFAULT NULL,
  \`designation\` VARCHAR(120) NOT NULL,
  \`qualification\` VARCHAR(180) NOT NULL,
  \`specialization\` VARCHAR(180) DEFAULT NULL,
  \`experience\` VARCHAR(60) DEFAULT NULL,
  \`email\` VARCHAR(150) DEFAULT NULL,
  \`department\` VARCHAR(120) NOT NULL,
  \`bio\` TEXT DEFAULT NULL,
  \`display_order\` INT NOT NULL DEFAULT 0,
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Notices
CREATE TABLE IF NOT EXISTS \`notices\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(255) NOT NULL,
  \`notice_date\` DATE NOT NULL,
  \`category\` ENUM('Notice','Circular','News','Exam') NOT NULL DEFAULT 'Notice',
  \`language\` ENUM('English','Hindi','Bilingual') NOT NULL DEFAULT 'English',
  \`description\` TEXT NOT NULL,
  \`pdf_path\` VARCHAR(255) DEFAULT NULL,
  \`image_path\` VARCHAR(255) DEFAULT NULL,
  \`file_size\` VARCHAR(40) DEFAULT NULL,
  \`is_important\` TINYINT(1) NOT NULL DEFAULT 0,
  \`is_published\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX \`idx_notices_date_cat\` (\`notice_date\`, \`category\`, \`is_published\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. News & Events
CREATE TABLE IF NOT EXISTS \`news\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(255) NOT NULL,
  \`summary\` TEXT NOT NULL,
  \`published_date\` DATE NOT NULL,
  \`image_path\` VARCHAR(255) DEFAULT NULL,
  \`is_published\` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`events\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(255) NOT NULL,
  \`event_date\` DATE NOT NULL,
  \`location\` VARCHAR(150) DEFAULT NULL,
  \`language\` VARCHAR(40) DEFAULT 'English',
  \`file_size\` VARCHAR(40) DEFAULT NULL,
  \`description\` TEXT NOT NULL,
  \`image_path\` VARCHAR(255) DEFAULT NULL,
  \`is_published\` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Admissions & Enquiries
CREATE TABLE IF NOT EXISTS \`admissions\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`overview\` LONGTEXT NOT NULL,
  \`procedure_text\` LONGTEXT NOT NULL,
  \`eligibility_text\` TEXT NOT NULL,
  \`important_dates_json\` JSON DEFAULT NULL,
  \`fee_structure_json\` JSON DEFAULT NULL,
  \`documents_required_json\` JSON DEFAULT NULL,
  \`form_link\` VARCHAR(255) DEFAULT NULL,
  \`brochure_pdf\` VARCHAR(255) DEFAULT NULL,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Galleries & Gallery Images
CREATE TABLE IF NOT EXISTS \`galleries\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(180) NOT NULL,
  \`category\` VARCHAR(80) NOT NULL,
  \`gallery_type\` ENUM('photo','video') NOT NULL DEFAULT 'photo',
  \`cover_path\` VARCHAR(255) DEFAULT NULL,
  \`description\` TEXT DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`gallery_images\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`gallery_id\` INT UNSIGNED NOT NULL,
  \`file_path\` VARCHAR(255) NOT NULL,
  \`video_url\` VARCHAR(255) DEFAULT NULL,
  \`caption\` VARCHAR(255) DEFAULT NULL,
  \`sort_order\` INT NOT NULL DEFAULT 0,
  CONSTRAINT \`fk_gallery_media\` FOREIGN KEY (\`gallery_id\`) REFERENCES \`galleries\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Documents
CREATE TABLE IF NOT EXISTS \`documents\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(200) NOT NULL,
  \`category\` ENUM('Prospectus','Academic Calendar','Syllabus','Policies','Reports','Important Documents') NOT NULL,
  \`file_path\` VARCHAR(255) NOT NULL,
  \`file_type\` VARCHAR(20) NOT NULL,
  \`file_size\` VARCHAR(40) DEFAULT NULL,
  \`downloads\` INT UNSIGNED NOT NULL DEFAULT 0,
  \`is_published\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Contact Messages
CREATE TABLE IF NOT EXISTS \`contact_messages\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`name\` VARCHAR(120) NOT NULL,
  \`email\` VARCHAR(150) NOT NULL,
  \`phone\` VARCHAR(30) DEFAULT NULL,
  \`subject\` VARCHAR(200) NOT NULL,
  \`message\` TEXT NOT NULL,
  \`status\` ENUM('New','Replied','Archived') NOT NULL DEFAULT 'New',
  \`admin_note\` TEXT DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Footer Sections & Links
CREATE TABLE IF NOT EXISTS \`footer_sections\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`section_key\` VARCHAR(60) NOT NULL UNIQUE,
  \`title\` VARCHAR(120) NOT NULL,
  \`about_text\` TEXT DEFAULT NULL,
  \`copyright_text\` VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`footer_links\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`section_id\` INT UNSIGNED NOT NULL,
  \`label\` VARCHAR(120) NOT NULL,
  \`url\` VARCHAR(255) NOT NULL,
  \`sort_order\` INT NOT NULL DEFAULT 0,
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT \`fk_footer_sec\` FOREIGN KEY (\`section_id\`) REFERENCES \`footer_sections\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Activity Logs
CREATE TABLE IF NOT EXISTS \`activity_logs\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`admin_id\` INT UNSIGNED DEFAULT NULL,
  \`admin_name\` VARCHAR(120) NOT NULL,
  \`action\` VARCHAR(80) NOT NULL,
  \`module\` VARCHAR(80) NOT NULL,
  \`details\` TEXT DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX \`idx_activity_created\` (\`created_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Base Roles & Permissions
INSERT INTO \`admin_roles\` (\`id\`, \`role_name\`, \`description\`) VALUES
  (1, 'Super Admin', 'Full access to all modules, settings, and admin user management'),
  (2, 'Content Editor', 'Manage pages, menus, sliders, courses, faculty, and gallery'),
  (3, 'Notice Manager', 'Manage notices, circulars, events, and documents')
ON DUPLICATE KEY UPDATE \`role_name\` = VALUES(\`role_name\`);

INSERT INTO \`permissions\` (\`role_id\`, \`permission_key\`) VALUES
  (1, '*'),
  (2, 'pages.manage'),
  (2, 'menus.manage'),
  (2, 'courses.manage'),
  (2, 'faculty.manage'),
  (2, 'gallery.manage'),
  (3, 'notices.manage'),
  (3, 'events.manage'),
  (3, 'documents.manage')
ON DUPLICATE KEY UPDATE \`permission_key\` = VALUES(\`permission_key\`);

SET FOREIGN_KEY_CHECKS = 1;
`;

export const README_INSTALL_GUIDE = `# Bharat Institute of Law — Dynamic Law College Website & Admin CMS

## Complete Installation & Hosting Guide (Localhost XAMPP & Shared Linux Hosting)

### 1. System Requirements
- **Node.js 20+ / Express Runtime** (for this full-stack web application) OR **PHP 8.1+ & MySQL 8.0+ / MariaDB 10.5+** (for exporting with \`law_college.sql\`)
- **Upload Limits**: \`upload_max_filesize = 16M\`, \`post_max_size = 20M\`
- **Extensions**: \`pdo_mysql\`, \`mbstring\`, \`fileinfo\`, \`gd\`

---

### 2. Localhost Installation on XAMPP (PHP / MySQL Reference Setup)
1. **Start Services**: Open XAMPP Control Panel and start **Apache** and **MySQL**.
2. **Create Database**:
   - Navigate to \`http://localhost/phpmyadmin\`.
   - Click **New**, create a database named \`law_college\` with collation \`utf8mb4_unicode_ci\`.
   - Open the **Import** tab and select \`law_college.sql\` (downloadable from **Admin Dashboard -> Installation Guide & SQL Export**).
3. **Configure Project Directory**:
   - Copy project files into \`C:\\xampp\\htdocs\\law-college\\\` (Windows) or \`/Applications/XAMPP/htdocs/law-college/\` (macOS).
   - Ensure \`uploads/\` subdirectories (\`logos\`, \`slider\`, \`pages\`, \`faculty\`, \`gallery\`, \`notices\`, \`documents\`) are writable.
4. **Configure Database Connection (\`includes/db.php\`)**:
   - Set \`DB_HOST = 'localhost'\`, \`DB_NAME = 'law_college'\`, \`DB_USER = 'root'\`, \`DB_PASS = ''\`.
5. **First-Run Admin Claim**:
   - Visit \`/admin/login\`. On first launch, claim your Super Admin account by setting your Admin Email and Password (hashed using \`scrypt\` / \`password_hash(..., PASSWORD_ARGON2ID)\`).

---

### 3. Production Deployment on Shared Linux Hosting (cPanel)
1. **Upload & Extract**: Compress the build or PHP files into a \`.zip\` archive and extract into \`public_html/\`.
2. **Create MySQL Database**:
   - Open **cPanel -> MySQL Databases**.
   - Create a database (e.g., \`cpaneluser_lawcollege\`) and a dedicated MySQL user with **ALL PRIVILEGES**.
   - Open **phpMyAdmin**, select the database, and import \`law_college.sql\`.
3. **Set Folder Permissions**:
   - Set \`uploads/\` folder permissions to \`755\` (or \`775\` if required by PHP-FPM).
   - Keep \`includes/db.php\` or \`.env\` permissions at \`640\` so credentials are never publicly readable.
4. **Enable HTTPS & Clean URLs**:
   - Enable AutoSSL / Let's Encrypt in cPanel.
   - Ensure \`.htaccess\` routes SEO-friendly slugs (\`/page/vision-mission\`, \`/courses\`, \`/notices\`) cleanly.

---

### 4. Security Hardening Checklist
- Never commit \`.env\` or database credentials to Git.
- Always enforce CSRF tokens on every \`POST\` / \`PUT\` / \`DELETE\` Admin action.
- Validate uploaded file extensions and MIME types (\`.jpg\`, \`.png\`, \`.webp\`, \`.pdf\`, \`.docx\`) and generate randomized filenames.
- Periodically review **Admin Panel -> Users & Activity Logs** for audit trails.
`;
