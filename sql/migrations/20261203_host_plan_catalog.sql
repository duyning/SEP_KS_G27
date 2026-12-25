-- Module Gói chủ trọ và quản trị · MySQL. 20261203_host_plan_catalog.sql · F01303 · docs/modules/M07.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL cho chủ trọ · gói sử dụng.
-- Additive plan catalog, editable quotas and scheduled assignments.
SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_plans' AND column_name='code'), 'SELECT 1', 'ALTER TABLE host_plans ADD COLUMN code VARCHAR(30) UNIQUE');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;

SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_plans' AND column_name='max_properties'), 'SELECT 1', 'ALTER TABLE host_plans ADD COLUMN max_properties INT');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;

SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_plans' AND column_name='max_rooms'), 'SELECT 1', 'ALTER TABLE host_plans ADD COLUMN max_rooms INT');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;

SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_plans' AND column_name='max_images'), 'SELECT 1', 'ALTER TABLE host_plans ADD COLUMN max_images INT');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;

SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_subscriptions' AND column_name='max_properties'), 'SELECT 1', 'ALTER TABLE host_subscriptions ADD COLUMN max_properties INT');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;

SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_subscriptions' AND column_name='max_rooms'), 'SELECT 1', 'ALTER TABLE host_subscriptions ADD COLUMN max_rooms INT');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;

SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_subscriptions' AND column_name='max_images'), 'SELECT 1', 'ALTER TABLE host_subscriptions ADD COLUMN max_images INT');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;

SET @nh_plan_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='host_subscriptions' AND column_name='superseded_at'), 'SELECT 1', 'ALTER TABLE host_subscriptions ADD COLUMN superseded_at DATETIME(6)');
PREPARE nh_plan_stmt FROM @nh_plan_ddl;
EXECUTE nh_plan_stmt;
DEALLOCATE PREPARE nh_plan_stmt;
