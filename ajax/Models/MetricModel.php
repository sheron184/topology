<?php
require_once 'BaseModel.php';
require_once '/usr/share/centreon/www/class/centreonDB.class.php';

class MetricModel extends BaseModel
{
    protected string $table = 'metrics';

    public function __construct()
    {
        parent::__construct('centstorage');
    }

}