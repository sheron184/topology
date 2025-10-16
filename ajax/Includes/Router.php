<?php
// ini_set('display_errors', 1);
// ini_set('display_startup_errors', 1);
// error_reporting(E_ALL);

require_once "/usr/share/centreon/www/modules/sipmontopology/ajax/Includes/Func.php";

class Router
{
    private static array $input;

    public static function boot(): void
    {

        // Get Action
        // For now it's only the POST method allowed
        self::$input = json_decode(file_get_contents("php://input"), true);

        // Get session_id from post data
        // Without session_id request will not exec
        $session_id = self::$input['session_id'] ?? throw new \Exception('Session not found');

        // Middleware func to validate session
        self::middleware($session_id);

        try {
            $action = self::$input['action'] ?? throw new \Exception('Action is Required');
            if (!method_exists(new Func(), $action)) {
                echo "Invalid Action";
            }
            call_user_func([new Func(), $action], self::$input);
        } catch (\Exception $e) {
            echo $e->getMessage();
        }
    }

    public static function middleware($session_id)
    {
        $isLoggedIn = (new Func())->isLoggedIn([
            "session_id" => $session_id
        ]);

        if (!$isLoggedIn) {
            echo "ACCESS_DENIED";
            exit;
        }

        return true;
    }
}
