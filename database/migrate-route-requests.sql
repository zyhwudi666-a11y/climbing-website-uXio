-- Run once only when the existing route_requests table has no mountain_name column.
ALTER TABLE route_requests
  ADD COLUMN mountain_name VARCHAR(120) NULL AFTER id,
  ADD COLUMN contact VARCHAR(255) NULL AFTER description,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

UPDATE route_requests
SET mountain_name = LEFT(COALESCE(NULLIF(TRIM(description), ''), '未命名目的地'), 120),
    status = IF(status = 'planned', 'reviewed', status)
WHERE mountain_name IS NULL OR status = 'planned';

ALTER TABLE route_requests
  MODIFY mountain_name VARCHAR(120) NOT NULL,
  MODIFY description TEXT NULL,
  MODIFY status ENUM('pending', 'reviewed', 'added', 'rejected') NOT NULL DEFAULT 'pending',
  ADD INDEX idx_route_requests_status (status);
