-- Procedural SQL Objects for AI Interview Coach (MySQL 8.0)
USE ai_interview_coach;

DROP PROCEDURE IF EXISTS sp_record_coding_submission;
DROP PROCEDURE IF EXISTS sp_complete_interview_session;
DROP FUNCTION IF EXISTS fn_get_user_avg_interview_score;
DROP TRIGGER IF EXISTS trg_validate_interview_insert;

DELIMITER //

CREATE PROCEDURE sp_record_coding_submission(
  IN p_submission_id VARCHAR(64),
  IN p_user_id VARCHAR(64),
  IN p_problem_id VARCHAR(64),
  IN p_language VARCHAR(32),
  IN p_code MEDIUMTEXT,
  IN p_status VARCHAR(32),
  IN p_test_results JSON,
  IN p_evaluation JSON
)
BEGIN
  DECLARE v_user_exists INT DEFAULT 0;
  DECLARE v_problem_title VARCHAR(200);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT COUNT(*) INTO v_user_exists FROM users WHERE id = p_user_id;
  IF v_user_exists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid user_id: candidate not found';
  END IF;

  SELECT title INTO v_problem_title FROM coding_problems WHERE id = p_problem_id LIMIT 1;
  IF v_problem_title IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid problem_id: coding problem not found';
  END IF;

  INSERT INTO coding_submissions (
    id, user_id, problem_id, problem_title, language, code, status, test_results, evaluation, submitted_at
  ) VALUES (
    p_submission_id, p_user_id, p_problem_id, v_problem_title, p_language, p_code, p_status, p_test_results, p_evaluation, NOW()
  );

  UPDATE users SET xp = xp + 30, updated_at = NOW() WHERE id = p_user_id;

  COMMIT;
END //

CREATE PROCEDURE sp_complete_interview_session(
  IN p_interview_id VARCHAR(64),
  IN p_overall_evaluation JSON
)
BEGIN
  DECLARE v_user_id VARCHAR(64);
  DECLARE v_status VARCHAR(32);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT user_id, status INTO v_user_id, v_status
  FROM interviews
  WHERE id = p_interview_id
  LIMIT 1;

  IF v_user_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Interview session not found';
  END IF;

  IF v_status = 'completed' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Interview session is already completed';
  END IF;

  UPDATE interviews
  SET status = 'completed',
      overall_evaluation = p_overall_evaluation,
      completed_at = NOW()
  WHERE id = p_interview_id;

  UPDATE users
  SET xp = xp + 100, updated_at = NOW()
  WHERE id = v_user_id;

  COMMIT;
END //

CREATE FUNCTION fn_get_user_avg_interview_score(p_user_id VARCHAR(64))
RETURNS DECIMAL(5,2)
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v_avg DECIMAL(5,2);

  SELECT COALESCE(
    ROUND(AVG(CAST(JSON_UNQUOTE(JSON_EXTRACT(overall_evaluation, '$.overallScore')) AS DECIMAL(5,2))), 2),
    0.00
  ) INTO v_avg
  FROM interviews
  WHERE user_id = p_user_id
    AND status = 'completed'
    AND overall_evaluation IS NOT NULL;

  RETURN v_avg;
END //

CREATE TRIGGER trg_validate_interview_insert
BEFORE INSERT ON interviews
FOR EACH ROW
BEGIN
  IF NEW.current_difficulty_score < 1 OR NEW.current_difficulty_score > 3 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Difficulty score must be between 1 and 3';
  END IF;
  IF NEW.total_questions <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Total questions must be greater than zero';
  END IF;
END //

DELIMITER ;
