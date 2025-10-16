-- Write raw SQL queries here.
--
-- insert page route
--
INSERT INTO
    `topology` (
        `topology_name`,
        `topology_parent`,
        `topology_page`,
        `topology_order`,
        `topology_group`,
        `topology_url`,
        `topology_url_opt`,
        `is_react`
    )
VALUES
    (
        'Topology Dashboard',
        '2',
        '298',
        '2',
        '1',
        '/home/sipmontopology',
        NULL,
        '1'
    );

-- dashboards table
DROP TABLE IF EXISTS `mod_sipmontopology_dashboard`;
DROP TABLE IF EXISTS `mod_sipmontopology_contact`;

CREATE TABLE IF NOT EXISTS `mod_sipmontopology_dashboard` (
    `id` int(11) AUTO_INCREMENT,
    `name` varchar(30) COLLATE utf8_bin  NOT NULL,
    `contact` int(11) NOT NULL,
    `map_id` varchar(50) COLLATE utf8_bin  NOT NULL,
    `state` int(5) DEFAULT 0,
    PRIMARY KEY (`id`)
) ENGINE = MyISAM DEFAULT CHARSET = utf8 COLLATE = utf8_bin AUTO_INCREMENT = 0;


CREATE TABLE IF NOT EXISTS `mod_sipmontopology_contact` (
    `id` int(11) AUTO_INCREMENT,
    `contact` int(11) NOT NULL,
    `alias` varchar(15) COLLATE utf8_bin  NOT NULL,
    `name` varchar(15) COLLATE utf8_bin  NOT NULL,
    `map_name` varchar(50) COLLATE utf8_bin  NOT NULL,
    `is_admin` boolean DEFAULT 0 COLLATE utf8_bin  NOT NULL,
    `map_id` varchar(50) COLLATE utf8_bin  NOT NULL,
    `cg_id` int(11) COLLATE utf8_bin  DEFAULT NULL,
    `edit` boolean DEFAULT 0 COLLATE utf8_bin  NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE = MyISAM DEFAULT CHARSET = utf8 COLLATE = utf8_bin AUTO_INCREMENT = 0;