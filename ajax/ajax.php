<?php
// ini_set('display_errors', 1);
// ini_set('display_startup_errors', 1);
// error_reporting(E_ALL);

header('Access-Control-Allow-Credentials: true');

include_once "./Includes/Router.php";

// Only works for post method for now
Router::boot(); 
 