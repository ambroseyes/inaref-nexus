-- AlterTable
ALTER TABLE `users` ADD COLUMN `mfa_enabled_at` DATETIME(3) NULL,
    ADD COLUMN `mfa_failed_attempts` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `mfa_last_step` INTEGER NULL,
    ADD COLUMN `mfa_locked_until` DATETIME(3) NULL,
    ADD COLUMN `mfa_secret_enc` TEXT NULL;

-- CreateTable
CREATE TABLE `mfa_recovery_codes` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `code_hash` VARCHAR(191) NOT NULL,
    `used_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `mfa_recovery_codes_code_hash_key`(`code_hash`),
    INDEX `mfa_recovery_codes_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `mfa_recovery_codes` ADD CONSTRAINT `mfa_recovery_codes_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
