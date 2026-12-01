-- MySQL dump 10.13  Distrib 8.0.36, for Linux (x86_64)
--
-- Host: localhost    Database: hadithdb
-- ------------------------------------------------------
-- Server version	8.0.36

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Table structure for table `HadithTable`
--

DROP TABLE IF EXISTS `HadithTable`;
CREATE TABLE `HadithTable` (
  `collection` varchar(50) NOT NULL,
  `bookNumber` varchar(20) NOT NULL,
  `babID` decimal(6,2) NOT NULL,
  `englishBabNumber` varchar(20) DEFAULT NULL,
  `arabicBabNumber` varchar(20) DEFAULT NULL,
  `hadithNumber` varchar(50) NOT NULL,
  `ourHadithNumber` int NOT NULL,
  `arabicURN` int NOT NULL,
  `arabicBabName` text,
  `arabicText` text,
  `arabicgrade1` text NOT NULL,
  `englishURN` int NOT NULL,
  `englishBabName` text,
  `englishText` text,
  `englishgrade1` text NOT NULL,
  `last_updated` datetime DEFAULT NULL,
  `xrefs` text NOT NULL,
  PRIMARY KEY (`arabicURN`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `HadithTable`
--

LOCK TABLES `HadithTable` WRITE;
INSERT INTO `HadithTable` VALUES
('bukhari','1',1.00,'1','1','1',1,100010,'كيف كان بدء الوحى','[prematn]حَدَّثَنَا [narrator id=\"20005\" role=\"first\" tooltip=\"t\"]الْحُمَيْدِيُّ[/narrator] قَالَ[/prematn][matn]إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ[/matn]','صحيح',10,'How the Divine Revelation started','Narrated \'Umar bin Al-Khattab:\n<p>\n\n     I heard Allah\'s Messenger (ﷺ) saying, \"The reward of deeds depends upon the intentions.\"\n<p>\n\n\n','Sahih','2021-03-04 23:36:31',''),
('muslim','1',2.00,'2','2','8 b',2,200020,'باب','[matn]نص[/matn]','',20,'Chapter (two)','It\'s \"x\"), ok\nsecond line, with commas (and parens) and a backslash \\ here','','2022-01-10 08:00:00',''),
('riyadussalihin','1',3.00,NULL,'3','3',3,1700030,NULL,'[matn]نص ثالث[/matn]','',1700031,NULL,'Eat with your right hand and eat from what is nearest to you.','Sahih',NULL,''),
('tirmidhi','1',4.00,'4','4','8 a',4,600040,'باب','[matn]نص رابع[/matn]','ضعيف',600041,'Chapter four','A weak report.','Da’if','2023-05-06 07:08:09',''),
('adab','1',5.00,'5','5','5',5,2100050,'باب','[matn]نص خامس[/matn]','',2100051,'Chapter five','Be kind to your parents.','Sahih','2026-06-19 12:00:00','');
UNLOCK TABLES;
