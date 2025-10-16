<?php

require_once '/usr/share/centreon/www/class/centreonDB.class.php';
require_once '/usr/share/centreon/www/class/centreonSession.class.php';
require_once '/usr/share/centreon/www/class/centreonUser.class.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/Dashboard.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/User.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/MapUser.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/MetricModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/HostModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/ServiceModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/ServiceGroupModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/HostGroupModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/IndexDataModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/SipmonModulesModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/ContactGroupContactRelationModel.php';
require_once '/usr/share/centreon/www/modules/sipmontopology/ajax/Models/ContactGroupModel.php';

class Func
{
    protected $db;
    protected $session;
    protected $sessionId;

    public function __construct()
    {
        $this->db = new CentreonDB();
        $this->session = new CentreonSession();
    }

    public function isLoggedIn($params)
    {
        $session_id = $params["session_id"];

        $user = $this->session->getUser($session_id, $this->db);
        $resp = ($user) ? true : false;

        return $resp;
    }

    public function checkSession()
    {
        session_start();
        echo session_id();
    }

    public function isAdmin($params)
    {
        $session_id = $params["session_id"];

        $user = $this->session->getUser($session_id, $this->db);

        if ($user) {
            $fetchUser = $this->getUser($user);
            $isAdmin = ($fetchUser["contact_admin"] == "1") ? true : false;
            echo $isAdmin;
        } else {
            echo "Unauthenticated";
        }
    }

    public function fetchUser($params)
    {
        $session_id = $params["session_id"];
        $user = $this->session->getUser($session_id, $this->db);
        if ($user) {
            $fetchUser = $this->getUser($user);
            echo json_encode([
                "id" => $fetchUser["contact_id"],
                "admin" => $fetchUser["contact_admin"]
            ]);
        } else {
            echo false;
        }
    }

    public function getAllUsers($params)
    {
        $contacts = (new User())->getAll()->map(fn($c) => $c->toArray());
        echo json_encode(array_map(fn($u) => [
            "id" => $u["contact_id"],
            "alias" => $u["contact_alias"],
            "name" => $u["contact_name"],
            "admin" => $u["contact_admin"],
            "email" => $u["contact_email"]
        ], $contacts));
    }

    public function getMapUsers($params)
    {
        $users = (new MapUser())->find(['map_id', $params["map_id"]])->map(fn($u) => $u->toArray());

        $contactGroups = array_map(function ($u) {
            $cg = (new ContactGroupModel())->find(['cg_id', $u["cg_id"]])->map(fn($cg) => $cg->toArray());
            return $cg[0];
        }, $users);

        // Remove duplicates by 'cg_id'
        $contactGroups = array_reduce($contactGroups, function ($carry, $item) {
            if (!isset($carry[$item['cg_id']])) {
                $carry[$item['cg_id']] = $item;
            }
            return $carry;
        }, []);

        $contactGroups = array_values(array_filter($contactGroups));

        echo json_encode(["users" => $users, "contact_groups" => $contactGroups], JSON_THROW_ON_ERROR);

    }


    public function saveMapUsers($params)
    {
        // Delete existing map users
        $model = new MapUser();
        $model->delete(["map_id", $params["map_id"]]);

        // Insert updated users
        foreach ($params["data"] as $user) {
            $mapUserModel = new MapUser();
            $mapUserModel->id($user["id"]);

            $update = $mapUserModel
                ->alias($user["alias"])
                ->name($user["name"])
                ->is_admin($user["is_admin"])
                ->map_id($user["map_id"])
                ->edit($user["edit"])->update();
        }

        echo "saved";
    }

    public function deleteMapUser($params)
    {
        $user = $params["user"];

        $model = new MapUser();
        $model->delete(["id", $user]);

        echo "deleted";
    }

    public function deleteMapCg($params): void
    {
        $cg_id = $params["cg_id"];
        $model = new MapUser();
        $model->delete(["cg_id", $cg_id]);
        echo "deleted";
    }

    public function addUser($params)
    {
        $isAlreadyAdded = (new MapUser())->find(['contact', $params["data"]["contact"]])->map(fn($u) => $u->toArray());
        $isAlreadyAdded = array_filter($isAlreadyAdded, fn($u) => $u["map_id"] == $params["data"]["map_id"]);
        //echo json_encode($isAlreadyAdded);
        if (count($isAlreadyAdded) == 0) {
            $this->createContact($params);
        }
        $this->getMapUsers($params["data"]);
    }

    public function addMultiUsers($params)
    {
        $contacts = $params["data"]["contacts"];
        foreach ($contacts as $contact) {
            if ($contact["is_admin"] == 0) {
                $isAlreadyAdded = (new MapUser())->find(['contact', $contact["contact"]])->map(fn($u) => $u->toArray());
                $isAlreadyAdded = array_filter($isAlreadyAdded, fn($u) => $u["map_id"] == $params["data"]["map_id"]);
                if (count($isAlreadyAdded) == 0) {
                    $this->createContact([
                        "data" => $contact
                    ]);
                }
            }
        }
        $this->getMapUsers($params["data"]);
    }

    public function createContact($params)
    {
        $data = $params["data"];
        $mapUserModel = new MapUser();
        $insert = $mapUserModel
            ->alias($data["alias"])
            ->name($data["name"])
            ->contact($data["contact"])
            ->is_admin($data["is_admin"])
            ->map_id($data["map_id"])
            ->map_name($data["map_name"])
            ->cg_id($data["cg_id"])
            ->edit($data["edit"])->create();
        return true;
    }

    public function editContact($params)
    {
        $contactModel = new MapUser();
        $contact = $params["data"];
        $contactModel->id = $contact["id"];
        $contactModel->edit = $contact["edit"];
        $contactModel->update();
        echo "Updated";
    }

    public function createDashboard($params)
    {
        $session_id = $params["data"]["session_id"];

        $user = $this->session->getUser($session_id, $this->db);
        $user = $this->getUser($user);

        $model = new Dashboard();
        $data = $params["data"]["map"];
        $model->name($params["data"]["title"])
            ->contact($data["contact"])
            ->map_id($data["id"])
            ->state(0)
            ->create();

        // If the user is not an admin, need to add user to dashboard contacts
        if ($user["contact_admin"] != "1") {
            $this->createContact([
                "data" => [
                    "alias" => $user["contact_alias"],
                    "name" => $user["contact_name"],
                    "contact" => $user["contact_id"],
                    "is_admin" => 0,
                    "map_id" => $data["id"],
                    "map_name" => $data["title"],
                    "edit" => 1
                ]
            ]);
        }
        echo "created";
    }

    public function deleteDashboard($params)
    {
        $model = new Dashboard();
        $contactModel = new MapUser();

        $map_id = $params["data"]["map_id"];

        $model->delete(["map_id", $map_id]);
        $contactModel->delete(["map_id", $map_id]);

        echo "deleted";
    }

    public function renameDashboard($params)
    {
        $model = new Dashboard();
        $contactModel = new MapUser();

        $map_id = $params["data"]["map_id"];
        $title = $params["data"]["title"];
        $new_map_id = $params["data"]["new_map_id"];

        $map = $model->find(["map_id", $map_id])->map(fn($u) => $u->toArray())[0];
        $mapContacts = $contactModel->find(["map_id", $map_id])->map(fn($u) => $u->toArray());
        // Update contacts details
        foreach ($mapContacts as $c) {
            $m = new MapUser();
            $m->id = $c["id"];
            $m->map_id = $new_map_id;
            $m->map_name = $title;

            $m->update();
        }

        if (isset($map)) {
            $model->id = $map["id"];

            $model->name = $title;
            $model->map_id = $new_map_id;

            $update = $model->update();
        }

        echo "updated";
    }

    protected function getUser($user)
    {
        if ($user) {
            $query = "select * from contact where contact_id= " . $user . "";
            $res = $this->db->query($query);
            while ($row = $res->fetch()) {
                return $row;
            }
        } else {
            return null;
        }
    }

    public function getAclMaps($params)
    {
        $session_id = $params["session_id"];

        $model = new Dashboard();

        $user = $this->session->getUser($session_id, $this->db);
        $user = $this->getUser($user);

        // Admins are allowed to access all maps for now
        if ($user["contact_admin"] == "1") {
            $maps = $model->getAll()->map(fn($m) => $m->toArray());

            echo json_encode(array_map(fn($u) => [
                "map_name" => $u["name"],
                "map_id" => $u["map_id"],
                "edit" => 1,
                "is_admin" => "1"
            ], $maps), JSON_THROW_ON_ERROR);
            return;
        }

        // Get user assigned maps
        $assigned = (new MapUser())->find(['contact', $user["contact_id"]])->map(fn($u) => $u->toArray());
        // Get user created maps
        $userCreated = $model->find(['contact', $user["contact_id"]])->map(fn($u) => $u->toArray());

        // Remove if duplicates
        $allMaps = array_merge($assigned, $userCreated);
        $mapIds = [];
        $payload = [];
        foreach ($allMaps as $map) {
            if (!in_array($map["map_id"], $mapIds)) {
                $mapIds[] = $map["map_id"];
                $payload[] = $map;
            }
        }

        echo json_encode(array_values($payload), JSON_THROW_ON_ERROR);
    }

    public function isMapAllowed($params)
    {
        // Check if the user is an admin
        // If an admin he will have permision
        $session_id = $params["session_id"];

        $user = $this->session->getUser($session_id, $this->db);
        if ($user) {
            $fetch_user = $this->getUser($user);

            $is_admin = ($fetch_user["contact_admin"] == "1") ? true : false;
            if ($is_admin) {
                echo json_encode([
                    "allowed" => true,
                    "edit" => 1
                ]);
                exit;
            }

            // Otherwise need to check if the user has been added to the map as a contact
            $map_allowed = false;
            $map_edit = 0;
            $map_id = $params["data"]["map_id"];
            $model = new MapUser();
            $map_contacts = $model->find(['map_id', $map_id])->map(fn($u) => $u->toArray());

            foreach ($map_contacts as $c) {
                if ($c["contact"] == $fetch_user["contact_id"]) {
                    $map_allowed = true;
                    $map_edit = $c["edit"];
                    break;
                }
            }

            echo json_encode([
                "allowed" => $map_allowed,
                "edit" => $map_edit
            ]);
        }
    }

    public function getContactGroups($params)
    {
        $model = new ContactGroupModel();
        $groups = $model->getAll()->map(fn($c) => $c->toArray());
        echo json_encode($groups);
    }

    public function findMetricsOfService($params)
    {
        $service_id = $params["data"]["service_id"];

        $model = new IndexDataModel();

        $result = $model->getMetrics($service_id);
        $payload = array_map(function ($metric) {
            $state = 0;
            // Determine the state of the metric
            if ($metric["crit"] <= $metric["current_value"]) {
                $state = 2; // Critical
            } elseif ($metric["warn"] <= $metric["current_value"]) {
                $state = 1; // Warning
            } else {
                $state = 0; // OK
            }
            $metric["state"] = $state;
            $metric["last_state_check"] = time();

            return $metric;
        }, $result);

        echo json_encode($payload);
    }

    public function findMetric($params)
    {
        $metric_id = $params["data"]["metric_id"];

        $indexModel = new IndexDataModel();
        $model = new MetricModel();

        $metric = $model->find(['metric_id', $metric_id])->map(fn($m) => $m->toArray())[0];
        $index_data = $indexModel->find(['id', $metric['index_id']])->map(fn($m) => $m->toArray())[0];

        $state = 0;

        // Determine the state of the metric
        if ($metric["crit"] <= $metric["current_value"]) {
            $state = 2; // Critical
        } elseif ($metric["warn"] <= $metric["current_value"]) {
            $state = 1; // Warning
        } else {
            $state = 0; // OK
        }

        $metric["state"] = $state;
        $metric["last_state_check"] = time();
        $metric["service_id"] = $index_data["service_id"];

        echo json_encode($metric);
    }

    public function getMultipleMetrics($params)
    {
        $metrics = $params["data"]["metrics"];
        $indexModel = new IndexDataModel();
        $model = new MetricModel();

        $result = array_map(function ($metric) use ($model, $indexModel) {
            $metric_id = $metric["metric_id"] ?? $metric["data"]["general"]["metric_id"];
            $m = $model->find(['metric_id', $metric_id])->map(fn($m) => $m->toArray())[0];
            $index_data = $indexModel->find(['id', $m['index_id']])->map(fn($m) => $m->toArray())[0];
            $state = 0;
            // Determine the state of the metric
            if ($metric["crit"] <= $metric["current_value"]) {
                $state = 2; // Critical
            } elseif ($metric["warn"] <= $metric["current_value"]) {
                $state = 1; // Warning
            } else {
                $state = 0; // OK
            }
            $m["state"] = $state;
            $m["last_state_check"] = time();

            $metric["be_data"] = $m;
            $metric["service_id"] = $index_data["service_id"];

            return $metric;
        }, $metrics);

        echo json_encode($result);
    }

    public function findHost($params)
    {
        $host_id = $params["data"]["host_id"];

        if (is_array($host_id)) {
            $payload = array_map(function ($host) {
                $model = new HostModel();
                $item = $model->find(['host_id', $host["host_id"]])->map(fn($m) => $m->toArray())[0];
                return $item;
            }, $host_id);

            echo json_encode($payload);
            return;
        }

        $model = new HostModel();
        $item = $model->find(['host_id', $host_id])->map(fn($m) => $m->toArray())[0];
        echo json_encode($item);
    }

    public function findService($params)
    {
        $service_id = $params["data"]["service_id"];

        if (is_array($service_id)) {
            $payload = array_map(function ($service) {
                $model = new ServiceModel();
                $item = $model->find(['service_id', $service["service_id"]])->map(fn($m) => $m->toArray())[0];
                return $item;
            }, $service_id);

            echo json_encode($payload);
            return;
        }

        $model = new ServiceModel();
        $item = $model->find(['service_id', $service_id])->map(fn($m) => $m->toArray())[0];
        echo json_encode($item);
    }

    public function findHostGroup($params)
    {
        $hg_id = $params["data"]["hg_id"];

        if (is_array($hg_id)) {
            $payload = array_map(function ($hg) {
                $model = new HostGroupModel();
                $item = $model->find(['hg_id', $hg["group_id"]])->map(fn($m) => $m->toArray())[0];
                return $item;
            }, $hg_id);

            echo json_encode($payload);
            return;
        }

        $model = new HostGroupModel();
        $item = $model->find(['hg_id', $hg_id])->map(fn($m) => $m->toArray())[0];
        echo json_encode($item);
    }

    public function findServiceGroup($params)
    {
        $sg_id = $params["data"]["sg_id"];

        if (is_array($sg_id)) {
            $payload = array_map(function ($sg) {
                $model = new ServiceGroupModel();
                $item = $model->find(['sg_id', $sg["group_id"]])->map(fn($m) => $m->toArray())[0];
                return $item;
            }, $sg_id);

            echo json_encode($payload);
            return;
        }

        $model = new ServiceGroupModel();
        $item = $model->find(['sg_id', $sg_id])->map(fn($m) => $m->toArray())[0];
        echo json_encode($item);
    }

    public function checkModule($params)
    {
        $module_name = $params["data"]["module_name"];
        $model = new SipmonModulesModel();

        $module = $model->find(['name', $module_name])->map(fn($m) => $m->toArray())[0];

        $resp = ($module) ? true : false;

        echo json_encode([
            "module_installed" => $resp
        ]);
    }

    public function getAllMaps($params)
    {
        $model = new Dashboard();
        $maps = $model->getAll()->map(fn($m) => $m->toArray());
        echo json_encode($maps);
    }
}