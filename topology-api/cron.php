<?php
function getIPv4()
{
    // Get all IPv4 addresses from all interfaces
    $output = shell_exec("/sbin/ip -4 addr show | grep inet | grep -v 127.0.0.1 | awk '{print $2}' | cut -d/ -f1");

    // Filter out any possible invalid or internal IPs
    $ips = array_filter(explode("\n", trim($output)));
    return $ips ? reset($ips) : null;  // Return first valid IPv4
}

$hostname = getIPv4();

function loadEnv($filePath)
{
    if (!file_exists($filePath)) {
        return false; // Return false if the file does not exist
    }

    $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES); // Read the file
    foreach ($lines as $line) {
        // Ignore comments and empty lines
        if (strpos($line, '#') === 0) {
            continue; // Skip comments
        }

        // Parse the key-value pairs
        list($key, $value) = explode('=', $line, 2);
        $key = trim($key); // Remove whitespace
        $value = trim($value); // Remove whitespace

        // Set the environment variable
        putenv("$key=$value");
    }

    return true; // Return true if the file is loaded successfully
}

$envFilePath = __DIR__ . '/.env'; // Path to your .env file
loadEnv($envFilePath);

function getAuthToken($hostname, $username, $password)
{

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'https://' . $hostname . '/sipmon/api/index.php?action=authenticate');
    curl_setopt($ch, CURLOPT_POST, true);
    $postData = array(
        'username' => $username,
        'password' => $password
    );
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postData));
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/x-www-form-urlencoded'));
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // <--- Add this for testing
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $response = curl_exec($ch);
    curl_close($ch);

    if ($response === false) {
        die('Error fetching auth token: ' . curl_error($ch));
    }

    $responseArray = json_decode($response, true);
    return $responseArray["authToken"] ?? die('Error decoding auth token response');
}

function makeApiRequest($url, $token, $postData = null)
{
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    if ($postData !== null) {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postData));
    }
    curl_setopt($ch, CURLOPT_HTTPHEADER, array(
        'Content-Type: application/json',
        'centreon-auth-token: ' . $token,
        'Accept: application/json'
    ));
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // <--- Add this for testing
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $response = curl_exec($ch);
    curl_close($ch);

    if ($response === false) {
        die('Error fetching API data: ' . curl_error($ch));
    }

    return json_decode($response, true);
}

$authToken = getenv('BROKER_AUTH_TOKEN');

function getServices($hostname, $token)
{
    return makeApiRequest('https://' . $hostname . '/sipmon/api/index.php?object=centreon_realtime_services&action=list&limit=100000&viewType=all', $token);
}

$services = getServices($hostname, $authToken);
function getHosts($hostname, $token, $services)
{
    $hosts = makeApiRequest('https://' . $hostname . '/sipmon/api/index.php?object=centreon_realtime_hosts&action=list&limit=30000&viewType=all', $token);
    return array_map(function ($host) use ($services) {
        $host["services"] = array_values(array_filter($services, function ($service) use ($host) {
            return $service["host_id"] == $host["id"];
        }));
        return $host;
    }, $hosts);
}

$hosts = getHosts($hostname, $authToken, $services);

function getHostGroups($hostname, $token, $hosts)
{
    $hostGroups = makeApiRequest('https://' . $hostname . '/sipmon/api/index.php?action=action&object=centreon_clapi', $token, array('action' => 'show', 'object' => 'HG'));

    return array_map(function ($group) use ($hostname, $token, $hosts) {
        $groupMembers = makeApiRequest('https://' . $hostname . '/sipmon/api/index.php?action=action&object=centreon_clapi', $token, array(
            'action' => 'getmember',
            'object' => 'HG',
            'values' => $group["name"]
        ));

        $group["hosts"] = array_values(array_filter(array_map(function ($h) use ($hosts) {
            foreach ($hosts as $host) {
                if ($host["name"] == $h["name"]) {
                    // unset($host["services"]);
                    return $host;
                }
            }
            return null;
        }, $groupMembers["result"])));

        return $group;
    }, $hostGroups["result"]);
}

function getServiceGroups($hostname, $token, $services)
{
    $serviceGroups = makeApiRequest('https://' . $hostname . '/sipmon/api/index.php?action=action&object=centreon_clapi', $token, array('action' => 'show', 'object' => 'SG'));

    return array_map(function ($group) use ($hostname, $token, $services) {
        $groupServices = makeApiRequest('https://' . $hostname . '/sipmon/api/index.php?action=action&object=centreon_clapi', $token, array(
            'action' => 'getservice',
            'object' => 'SG',
            'values' => $group["name"]
        ));

        $group["services"] = array_values(array_filter(array_map(function ($s) use ($services) {
            foreach ($services as $service) {
                if ($service["service_id"] == intval($s["service id"])) {
                    return $service;
                }
            }
            return null;
        }, $groupServices["result"])));

        return $group;
    }, $serviceGroups["result"]);
}

$data = json_encode([
    "hosts" => $hosts,
    "services" => $services,
    "hostgroups" => getHostGroups($hostname, $authToken, $hosts),
    "servicegroups" => getServiceGroups($hostname, $authToken, $services)
]);

file_put_contents('/opt/sipmontopology/cron_data.json', $data);
