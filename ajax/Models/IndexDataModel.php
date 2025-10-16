<?php
require_once 'BaseModel.php';
require_once '/usr/share/centreon/www/class/centreonDB.class.php';

class IndexDataModel extends BaseModel
{
    protected string $table = 'index_data';

    public function __construct()
    {
        parent::__construct('centstorage');
    }

    public function getMetrics($service_id)
    {
        $q = "SELECT metrics.*
        FROM index_data
        JOIN metrics ON index_data.id = metrics.index_id
        WHERE index_data.service_id = '$service_id'";

        $query = self::$db->query($q);
        return $query->fetchAll();
    }

}