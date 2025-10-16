<?php
require_once 'BaseModel.php';

class HostGroupModel extends BaseModel
{
    protected string $table = 'hostgroup';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
