<?php
require_once 'BaseModel.php';

class ServiceGroupModel extends BaseModel
{
    protected string $table = 'servicegroup';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
