<?php
require_once 'BaseModel.php';

class HostModel extends BaseModel
{
    protected string $table = 'host';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
