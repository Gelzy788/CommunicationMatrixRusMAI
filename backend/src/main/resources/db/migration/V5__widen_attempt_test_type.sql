-- Existing databases can retain the original width of 10 characters after V2.
ALTER TABLE tests_results ALTER COLUMN test_type TYPE VARCHAR(30);
