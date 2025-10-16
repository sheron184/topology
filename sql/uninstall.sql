-- Write raw SQL queries here.

--
-- insert page route
--

DELETE FROM `topology` WHERE `topology_page` = '298';
DROP TABLE IF EXISTS `mod_sipmontopology_dashboard`;
DROP TABLE IF EXISTS `mod_sipmontopology_contact`;

--
-- create tables
--
