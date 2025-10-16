<?php
require_once 'BaseModel.php';

class ServiceModel extends BaseModel
{
    protected string $table = 'service';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
